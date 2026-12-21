import { Resend } from "resend";
import { hasBackendEnv, normalizeEmail } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import { getSupabase } from "../_lib/supabase.js";

type WebhookEventPayload = {
  type?: string;
  data?: {
    email_id?: string;
    to?: string[] | string;
    recipient?: string;
    [key: string]: unknown;
  };
};

function headerValue(request: Request, names: string[]): string {
  for (const name of names) {
    const val = request.headers.get(name)?.trim();
    if (val) return val;
  }
  return "";
}

function recipientsFromEvent(event: WebhookEventPayload): string[] {
  const raw = event.data?.to;
  const list: string[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === "string") list.push(normalizeEmail(item));
    }
  } else if (typeof raw === "string") {
    list.push(normalizeEmail(raw));
  }
  if (typeof event.data?.recipient === "string") {
    list.push(normalizeEmail(event.data.recipient));
  }
  return [...new Set(list.filter(Boolean))];
}

export async function POST(request: Request): Promise<Response> {
  // Fail closed if RESEND_WEBHOOK_SECRET is missing
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return json({ error: "Webhook verification is not configured." }, 503);
  }

  const payload = await request.text();
  if (payload.length > 65536) {
    return json({ error: "Payload too large." }, 413);
  }

  let event: WebhookEventPayload;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY?.trim() || "re_webhook_verify");
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: headerValue(request, ["svix-id", "webhook-id"]),
        timestamp: headerValue(request, ["svix-timestamp", "webhook-timestamp"]),
        signature: headerValue(request, ["svix-signature", "webhook-signature"]),
      },
      webhookSecret: secret,
    }) as unknown as WebhookEventPayload;
  } catch {
    return json({ error: "Invalid webhook signature." }, 400);
  }

  if (event.type !== "email.bounced" && event.type !== "email.complained") {
    return json({ ok: true, ignored: true });
  }

  if (!hasBackendEnv()) return missingBackend();

  const emails = recipientsFromEvent(event);
  if (emails.length === 0) {
    return json({ ok: true, ignored: true });
  }

  const supabase = getSupabase();
  const reason = event.type === "email.complained" ? "spam complaint" : "hard bounce";

  for (const email of emails) {
    const { error } = await supabase.from("bfmc_suppressed").upsert(
      {
        email,
        reason,
        event_type: event.type,
        resend_id: typeof event.data?.email_id === "string" ? event.data.email_id : null,
        raw: event.data ?? {},
        suppressed_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
    if (error) {
      return json({ error: "Could not suppress recipient." }, 500);
    }
  }

  return json({ ok: true, suppressed: emails.length });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
