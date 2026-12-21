import { getClientIp, getSiteUrl, hasCourseAuthEnv } from "./_lib/env.js";
import { methodNotAllowed, missingBackend } from "./_lib/http.js";
import { sendTemplateEmail } from "./_lib/send.js";
import { createSessionValue, sessionCookie } from "./_lib/session.js";
import { getSupabase, type EnrollmentRow } from "./_lib/supabase.js";
import { hashToken } from "./_lib/tokens.js";

function redirect(location: string, cookie?: string): Response {
  const headers = new Headers({
    Location: location,
    "Cache-Control": "no-store",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

export async function GET(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return redirect("/course?confirm=invalid");
  }

  const supabase = getSupabase();
  const tokenHash = hashToken(token);
  const { data, error } = await supabase
    .from("bfmc_enrollments")
    .select("*")
    .eq("confirm_token_hash", tokenHash)
    .maybeSingle();

  if (error || !data) {
    return redirect("/course?confirm=invalid");
  }

  const enrollment = data as EnrollmentRow;
  const expiresAt = enrollment.confirm_token_expires_at
    ? Date.parse(enrollment.confirm_token_expires_at)
    : Number.NaN;
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return redirect("/course?confirm=expired");
  }

  const now = new Date().toISOString();
  const firstConfirmation = !enrollment.email_confirmed_at;
  const metadata = { ...(enrollment.metadata ?? {}) };
  const tokenPurpose = metadata.accessTokenPurpose;
  delete metadata.accessTokenPurpose;

  const update = await supabase
    .from("bfmc_enrollments")
    .update({
      email_confirmed_at: enrollment.email_confirmed_at ?? now,
      confirmed_ip: firstConfirmation ? getClientIp(request) : enrollment.confirmed_ip,
      confirm_token_hash: null,
      confirm_token_expires_at: null,
      enrolled_at: firstConfirmation ? now : enrollment.enrolled_at,
      metadata,
    })
    .eq("id", enrollment.id)
    .eq("confirm_token_hash", tokenHash)
    .select("*")
    .maybeSingle();

  if (update.error || !update.data) {
    return redirect("/course?confirm=invalid");
  }

  const confirmed = update.data as EnrollmentRow;

  // Owner-only resubscribe: only a verified confirmation click may clear unsubscribe.
  if (firstConfirmation || tokenPurpose === "confirm") {
    await supabase.from("bfmc_unsubscribed").delete().eq("email", confirmed.email);
  }

  if (firstConfirmation) {
    const welcomeRes = await sendTemplateEmail({
      enrollment: confirmed,
      key: "welcome",
      actionUrl: `${getSiteUrl()}/course`,
      ctaLabel: "Open Your 12-Week Class",
    });
    if (welcomeRes.ok) {
      await supabase.from("bfmc_enrollments").update({ last_week_emailed: 1, last_email_sent_at: now }).eq("id", confirmed.id);
    }
  }

  const sessionValue = createSessionValue(confirmed.id);
  if (!sessionValue) {
    return redirect("/course?confirm=invalid");
  }

  return redirect("/course?confirmed=1", sessionCookie(sessionValue, request));
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
