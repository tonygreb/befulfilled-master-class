import { createHash, timingSafeEqual } from "node:crypto";
import type { EmailTemplateKey } from "../../emails/templates.js";
import { localDateParts, localDaysSinceEnrollment, safeTimeZone } from "../../shared/course.js";
import { getSiteUrl, hasBackendEnv } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import { sendTemplateEmail } from "../_lib/send.js";
import { getSupabase, type EnrollmentRow } from "../_lib/supabase.js";

function verifyCronSecret(request: Request): boolean {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) return false;
  const auth = request.headers.get("authorization")?.trim() ?? "";
  if (!auth.startsWith("Bearer ")) return false;
  const provided = auth.slice("Bearer ".length).trim();
  if (!provided) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function GET(request: Request): Promise<Response> {
  if (!verifyCronSecret(request)) {
    return json({ error: "Unauthorized" }, 401);
  }
  if (!hasBackendEnv()) return missingBackend();

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("bfmc_enrollments")
    .select("*")
    .not("email_confirmed_at", "is", null)
    .lt("last_week_emailed", 12)
    .limit(200);

  if (error) {
    return json({ error: "Could not load enrollments." }, 500);
  }

  const now = new Date();
  const siteUrl = getSiteUrl();
  let sentCount = 0;
  let skippedCount = 0;

  for (const row of (data ?? []) as EnrollmentRow[]) {
    const tz = safeTimeZone(row.timezone);
    const local = localDateParts(now, tz);
    // Send starting at 7:00 AM in the student's local time zone
    if (local.hour < 7) continue;

    const daysSince = localDaysSinceEnrollment(row.enrolled_at, tz, now);
    const dueWeek = Math.min(12, Math.floor(daysSince / 7) + 1);
    const currentWeekSent = Math.max(1, Number(row.last_week_emailed || 1));

    if (dueWeek <= currentWeekSent || dueWeek < 2) continue;

    const nextWeek = currentWeekSent + 1;
    const templateKey = `week-${String(nextWeek).padStart(2, "0")}` as EmailTemplateKey;

    const res = await sendTemplateEmail({
      enrollment: row,
      key: templateKey,
      actionUrl: `${siteUrl}/course`,
      ctaLabel: `Open Week ${nextWeek} in Your Class`,
    });

    if (res.ok) {
      await supabase
        .from("bfmc_enrollments")
        .update({
          last_week_emailed: nextWeek,
          last_email_sent_at: now.toISOString(),
        })
        .eq("id", row.id);
      sentCount += 1;
    } else if (res.skipped) {
      skippedCount += 1;
    }
  }

  return json({ ok: true, sent: sentCount, skipped: skippedCount });
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
