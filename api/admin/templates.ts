import {
  EMAIL_TEMPLATE_META,
  VALID_TEMPLATE_KEYS,
  renderEmailFromTemplate,
  type EmailTemplateKey,
  type EmailTemplateOverride,
} from "../../emails/templates.js";
import { Resend } from "resend";
import { getAdminEmail, readAdminSession } from "../_lib/admin-auth.js";
import { getFromEmail, getSiteUrl, hasBackendEnv } from "../_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "../_lib/http.js";
import { getSupabase } from "../_lib/supabase.js";

export async function GET(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend();
  const session = readAdminSession(request);
  if (!session) return json({ error: "Unauthorized" }, 401);

  const { data } = await getSupabase().from("bfmc_email_templates").select("*");
  const overrides = new Map<string, EmailTemplateOverride>();
  for (const row of (data ?? []) as EmailTemplateOverride[]) {
    overrides.set(row.template_key, row);
  }

  const templates = EMAIL_TEMPLATE_META.map((meta) => {
    const override = overrides.get(meta.key);
    return {
      ...meta,
      subject: override?.subject ?? meta.defaultSubject,
      bodyText: override?.body_text ?? meta.defaultBody,
      isCustomized: Boolean(override),
      updatedAt: override?.updated_at ?? null,
    };
  });

  return json({ templates });
}

export async function POST(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend();
  const session = readAdminSession(request);
  if (!session) return json({ error: "Unauthorized" }, 401);

  let body: { action?: unknown; key?: unknown; subject?: unknown; bodyText?: unknown };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Invalid request." }, 400);
  }

  const action = typeof body.action === "string" ? body.action : "save";
  const key = typeof body.key === "string" ? body.key.trim() : "";
  if (!VALID_TEMPLATE_KEYS.has(key)) {
    return json({ error: "Unknown template key." }, 400);
  }

  const supabase = getSupabase();

  if (action === "reset") {
    const { error } = await supabase.from("bfmc_email_templates").delete().eq("template_key", key);
    if (error) return json({ error: "Could not reset template." }, 500);
    return json({ ok: true });
  }

  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 200) : "";
  const bodyText = typeof body.bodyText === "string" ? body.bodyText.trim().slice(0, 8000) : "";

  if (action === "test") {
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (!resendKey) return json({ error: "RESEND_API_KEY is not configured." }, 503);
    const resend = new Resend(resendKey);
    const siteUrl = getSiteUrl();
    const rendered = renderEmailFromTemplate({
      key: key as EmailTemplateKey,
      firstName: "Tony",
      actionUrl: `${siteUrl}/course`,
      ctaLabel: "Open BeFulfilled Master Class",
      unsubscribeUrl: `${siteUrl}/unsubscribe`,
      override: subject && bodyText ? { template_key: key, subject, body_text: bodyText } : null,
    });
    const { error } = await resend.emails.send({
      from: getFromEmail(),
      to: getAdminEmail(),
      subject: `[TEST] ${rendered.subject}`,
      html: rendered.html,
      text: rendered.text,
    });
    if (error) return json({ error: error.message }, 502);
    return json({ ok: true, sentTo: getAdminEmail() });
  }

  if (!subject || !bodyText) {
    return json({ error: "Subject and body text are required." }, 400);
  }

  const { error } = await supabase.from("bfmc_email_templates").upsert(
    {
      template_key: key,
      subject,
      body_text: bodyText,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "template_key" },
  );
  if (error) return json({ error: "Could not save template." }, 500);
  return json({ ok: true });
}

export function DELETE(): Response {
  return methodNotAllowed(["GET", "POST"]);
}
