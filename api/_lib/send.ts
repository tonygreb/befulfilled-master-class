import { Resend } from "resend";
import {
  renderEmailFromTemplate,
  type EmailTemplateKey,
  type EmailTemplateOverride,
} from "../../emails/templates.js";
import { getFromEmail, getSiteUrl } from "./env.js";
import { getSupabase, type EnrollmentRow } from "./supabase.js";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  return new Resend(key);
}

export async function isEmailSendable(email: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("bfmc_is_email_sendable", {
    p_email: email.trim().toLowerCase(),
  });
  if (error) {
    // Fail closed if sendability check errors
    return false;
  }
  return Boolean(data);
}

async function getTemplateOverride(key: EmailTemplateKey): Promise<EmailTemplateOverride | null> {
  const { data } = await getSupabase()
    .from("bfmc_email_templates")
    .select("template_key, subject, body_text, updated_at")
    .eq("template_key", key)
    .maybeSingle();
  return (data as EmailTemplateOverride | null) ?? null;
}

export async function sendTemplateEmail(input: {
  enrollment: EnrollmentRow;
  key: EmailTemplateKey;
  actionUrl: string;
  ctaLabel: string;
  skipSendableCheck?: boolean;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string; resendId?: string }> {
  const { enrollment, key, actionUrl, ctaLabel, skipSendableCheck } = input;
  const email = enrollment.email.trim().toLowerCase();

  // Always check suppression; check unsubscribe unless this is an explicit owner confirmation/re-opt-in
  if (!skipSendableCheck) {
    const sendable = await isEmailSendable(email);
    if (!sendable) {
      return { ok: false, skipped: true, error: "Recipient is unsubscribed or suppressed." };
    }
  } else {
    const { data: suppressed } = await getSupabase()
      .from("bfmc_suppressed")
      .select("email")
      .eq("email", email)
      .maybeSingle();
    if (suppressed) {
      return { ok: false, skipped: true, error: "Recipient is suppressed." };
    }
  }

  const resend = getResend();
  if (!resend) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const siteUrl = getSiteUrl();
  const unsubscribeUrl = `${siteUrl}/unsubscribe?token=${encodeURIComponent(enrollment.access_token)}`;
  const oneClickApiUrl = `${siteUrl}/api/unsubscribe?token=${encodeURIComponent(enrollment.access_token)}`;

  const override = await getTemplateOverride(key);
  const rendered = renderEmailFromTemplate({
    key,
    firstName: enrollment.first_name,
    actionUrl,
    ctaLabel,
    unsubscribeUrl,
    override,
  });

  const { data, error } = await resend.emails.send({
    from: getFromEmail(),
    to: email,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    headers: {
      "List-Unsubscribe": `<${oneClickApiUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });

  await getSupabase().from("bfmc_email_log").insert({
    enrollment_id: enrollment.id,
    email,
    template_key: key,
    subject: rendered.subject,
    resend_id: data?.id ?? null,
    status: error ? "failed" : "sent",
    error: error?.message ?? null,
    sent_at: new Date().toISOString(),
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, resendId: data?.id };
}

export async function sendAdminLoginEmail(input: {
  to: string;
  loginUrl: string;
}): Promise<{ ok: boolean; error?: string }> {
  const resend = getResend();
  if (!resend) return { ok: false, error: "RESEND_API_KEY is not configured." };

  const { error } = await resend.emails.send({
    from: getFromEmail(),
    to: input.to,
    subject: "Your one-time BeFulfilled Master Class Admin login link",
    text: [
      "Here is your one-time sign-in link for the BeFulfilled Master Class admin dashboard.",
      "",
      input.loginUrl,
      "",
      "This link expires in 15 minutes and can only be used once.",
    ].join("\n"),
    html: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#090C12;color:#E6EEF9;padding:32px 20px;">
      <div style="max-width:520px;margin:0 auto;background:#111622;border:1px solid rgba(91,148,232,0.25);border-radius:16px;padding:28px;">
        <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#5B94E8;">BeFulfilled Master Class Admin</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">Click below to sign in to your admin dashboard. This link expires in 15 minutes.</p>
        <a href="${input.loginUrl}" style="display:inline-block;background:#376CBE;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;line-height:1.2;padding:9px 18px;border-radius:6px;white-space:nowrap;">Admin Sign In</a>
      </div>
    </div>`,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
