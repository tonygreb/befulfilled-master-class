import { safeTimeZone } from "../shared/course.js";
import {
  getClientIp,
  getSiteUrl,
  hasCourseAuthEnv,
  honeypotFilled,
  isValidEmail,
  normalizeEmail,
} from "./_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "./_lib/http.js";
import { issueConfirmToken } from "./_lib/issue-token.js";
import {
  ensureJournalBonusCode,
  journalBonusCodeFromEnrollment,
  journalDiscountUrl,
} from "./_lib/journal-bonus.js";
import { takeRateLimit } from "./_lib/rate-limit.js";
import { sendTemplateEmail } from "./_lib/send.js";
import { getSupabase, type EnrollmentRow } from "./_lib/supabase.js";

const FIFTEEN_MIN_MS = 15 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(request: Request): Promise<Response> {
  let body: {
    email?: unknown;
    firstName?: unknown;
    website?: unknown;
    utm_source?: unknown;
    utm_medium?: unknown;
    utm_campaign?: unknown;
    source?: unknown;
    timezone?: unknown;
  };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  if (honeypotFilled(body.website)) {
    return json({ ok: true, pendingConfirmation: true });
  }

  const firstName =
    typeof body.firstName === "string" ? body.firstName.trim().slice(0, 80) : "";
  if (!firstName) {
    return json({ error: "Please enter your first name." }, 400);
  }

  const rawEmail = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(rawEmail);
  if (!email) {
    return json({ error: "Please enter your email address." }, 400);
  }
  if (!isValidEmail(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  if (!hasCourseAuthEnv()) return missingBackend();

  const ip = getClientIp(request) || "unknown";
  const [ipLimit, emailLimit, dailyLimit] = await Promise.all([
    takeRateLimit(`enroll:ip:${ip}`, 8, FIFTEEN_MIN_MS),
    takeRateLimit(`enroll:email:${email}`, 5, FIFTEEN_MIN_MS),
    takeRateLimit(`email:daily:${email}`, 10, ONE_DAY_MS),
  ]);
  if (!ipLimit.allowed || !emailLimit.allowed || !dailyLimit.allowed) {
    return json({ error: "Too many requests. Please wait a few minutes and try again." }, 429);
  }

  const supabase = getSupabase();

  // Check hard suppression before sending anything
  const { data: suppressed } = await supabase
    .from("bfmc_suppressed")
    .select("email")
    .eq("email", email)
    .maybeSingle();
  if (suppressed) {
    return json({
      error: "We could not deliver mail to this address previously. Please use a different email address.",
    }, 400);
  }

  const { data: existing } = await supabase
    .from("bfmc_enrollments")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  let enrollment = existing as EnrollmentRow | null;
  if (!enrollment) {
    const insert = await supabase
      .from("bfmc_enrollments")
      .insert({
        email,
        first_name: firstName,
        source: typeof body.source === "string" ? body.source.slice(0, 80) : "landing",
        utm_source: typeof body.utm_source === "string" ? body.utm_source.slice(0, 120) : null,
        utm_medium: typeof body.utm_medium === "string" ? body.utm_medium.slice(0, 120) : null,
        utm_campaign: typeof body.utm_campaign === "string" ? body.utm_campaign.slice(0, 120) : null,
        ip_address: ip === "unknown" ? null : ip,
        timezone: safeTimeZone(body.timezone),
      })
      .select("*")
      .single();

    if (insert.error || !insert.data) {
      return json({ error: "Could not save your enrollment right now." }, 500);
    }
    enrollment = insert.data as EnrollmentRow;
  } else if (firstName && firstName !== enrollment.first_name) {
    const upd = await supabase
      .from("bfmc_enrollments")
      .update({ first_name: firstName })
      .eq("id", enrollment.id)
      .select("*")
      .single();
    if (upd.data) enrollment = upd.data as EnrollmentRow;
  }

  // Note: Do NOT clear bfmc_unsubscribed here! Only confirm.ts clears unsubscribe
  // after the inbox owner clicks the confirmation link.
  enrollment = await ensureJournalBonusCode(enrollment);
  const issued = await issueConfirmToken(enrollment.id, "confirm", enrollment.metadata);
  if (!issued.token) {
    return json({ error: "Could not create your confirmation link." }, 500);
  }

  const confirmUrl = `${getSiteUrl()}/api/confirm?token=${encodeURIComponent(issued.token)}`;
  const sent = await sendTemplateEmail({
    enrollment,
    key: "confirm",
    actionUrl: confirmUrl,
    ctaLabel: "Confirm Email",
    skipSendableCheck: true,
  });

  if (!sent.ok) {
    return json({ error: "We could not send your confirmation email right now. Please try again." }, 502);
  }

  const journalBonusCode = journalBonusCodeFromEnrollment(enrollment);
  return json({
    ok: true,
    pendingConfirmation: true,
    message: "Check your inbox and click the confirmation link to open all 12 weeks right away.",
    ...(journalBonusCode
      ? {
          journalBonusCode,
          journalDiscountUrl: journalDiscountUrl(journalBonusCode),
        }
      : {}),
  });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
