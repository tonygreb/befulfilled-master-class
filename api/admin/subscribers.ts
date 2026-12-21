import { readAdminSession } from "../_lib/admin-auth.js";
import { getSiteUrl, hasBackendEnv, isUuid, isValidEmail, normalizeEmail } from "../_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "../_lib/http.js";
import { issueConfirmToken } from "../_lib/issue-token.js";
import { sendTemplateEmail } from "../_lib/send.js";
import { getSupabase, type EnrollmentRow } from "../_lib/supabase.js";

export async function POST(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend();
  const session = readAdminSession(request);
  if (!session) return json({ error: "Unauthorized" }, 401);

  let body: { action?: unknown; id?: unknown; email?: unknown };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Invalid request." }, 400);
  }

  const supabase = getSupabase();
  const action = typeof body.action === "string" ? body.action : "";

  if (action === "resend_signin" && typeof body.id === "string" && isUuid(body.id)) {
    const { data } = await supabase
      .from("bfmc_enrollments")
      .select("*")
      .eq("id", body.id)
      .maybeSingle();
    if (!data) return json({ error: "Enrollment not found." }, 404);
    const enrollment = data as EnrollmentRow;
    const purpose = enrollment.email_confirmed_at ? "signin" : "confirm";
    const issued = await issueConfirmToken(enrollment.id, purpose, enrollment.metadata);
    if (!issued.token) return json({ error: "Could not issue token." }, 500);
    const actionUrl = `${getSiteUrl()}/api/confirm?token=${encodeURIComponent(issued.token)}`;
    const sent = await sendTemplateEmail({
      enrollment,
      key: purpose,
      actionUrl,
      ctaLabel: purpose === "signin" ? "Sign In to Your Class" : "Confirm Email & Unlock Class",
      skipSendableCheck: true,
    });
    if (!sent.ok) return json({ error: sent.error || "Send failed." }, 502);
    return json({ ok: true });
  }

  if (action === "unsubscribe" && typeof body.email === "string") {
    const email = normalizeEmail(body.email);
    if (!isValidEmail(email)) return json({ error: "Invalid email." }, 400);
    const { error } = await supabase.from("bfmc_unsubscribed").upsert(
      { email, source: "admin", reason: "Added by admin", unsubscribed_at: new Date().toISOString() },
      { onConflict: "email" },
    );
    if (error) return json({ error: "Could not unsubscribe email." }, 500);
    return json({ ok: true });
  }

  if (action === "resubscribe" && typeof body.email === "string") {
    const email = normalizeEmail(body.email);
    const { error } = await supabase.from("bfmc_unsubscribed").delete().eq("email", email);
    if (error) return json({ error: "Could not remove unsubscribe." }, 500);
    return json({ ok: true });
  }

  if (action === "delete" && typeof body.id === "string" && isUuid(body.id)) {
    const { error } = await supabase.from("bfmc_enrollments").delete().eq("id", body.id);
    if (error) return json({ error: "Could not delete enrollment." }, 500);
    return json({ ok: true });
  }

  return json({ error: "Invalid action." }, 400);
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
