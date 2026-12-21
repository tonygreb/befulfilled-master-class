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
import { takeRateLimit } from "./_lib/rate-limit.js";
import { sendTemplateEmail } from "./_lib/send.js";
import { getSupabase, type EnrollmentRow } from "./_lib/supabase.js";

const FIFTEEN_MIN_MS = 15 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: { email?: unknown; website?: unknown };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  if (honeypotFilled(body.website)) {
    return json({ ok: true });
  }

  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  if (!isValidEmail(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  const ip = getClientIp(request) || "unknown";
  const [ipLimit, emailLimit, dailyLimit] = await Promise.all([
    takeRateLimit(`signin:ip:${ip}`, 8, FIFTEEN_MIN_MS),
    takeRateLimit(`signin:email:${email}`, 5, FIFTEEN_MIN_MS),
    takeRateLimit(`email:daily:${email}`, 10, ONE_DAY_MS),
  ]);
  if (!ipLimit.allowed || !emailLimit.allowed || !dailyLimit.allowed) {
    return json({ error: "Too many requests. Please wait a few minutes and try again." }, 429);
  }

  const { data } = await getSupabase()
    .from("bfmc_enrollments")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  const enrollment = data as EnrollmentRow | null;
  if (enrollment) {
    const purpose = enrollment.email_confirmed_at ? "signin" : "confirm";
    const issued = await issueConfirmToken(enrollment.id, purpose, enrollment.metadata);
    if (issued.token) {
      const actionUrl = `${getSiteUrl()}/api/confirm?token=${encodeURIComponent(issued.token)}`;
      await sendTemplateEmail({
        enrollment,
        key: purpose,
        actionUrl,
        ctaLabel: purpose === "signin" ? "Sign In to Your Class" : "Confirm Email & Unlock Class",
        skipSendableCheck: true,
      });
    }
  }

  // Always return generic OK to avoid account enumeration
  return json({
    ok: true,
    message: "If that email is enrolled, a fresh sign-in link is on its way to your inbox.",
  });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
