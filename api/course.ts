import { safeTimeZone } from "../shared/course.js";
import { getConfirmedEnrollment } from "./_lib/auth.js";
import { hasCourseAuthEnv } from "./_lib/env.js";
import { json, methodNotAllowed } from "./_lib/http.js";
import { journalBonusCodeFromEnrollment, journalDiscountUrl } from "./_lib/journal-bonus.js";
import { completedWeeksFromEnrollment } from "./_lib/supabase.js";

export async function GET(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) {
    return json({
      needsAuth: true,
      error: "Sign up or check your confirmation email to unlock the class.",
    });
  }

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    if (access.status === 401) {
      return json({ error: access.error, needsAuth: true });
    }
    return json({ error: access.error, needsAuth: false }, access.status);
  }

  const enrollment = access.enrollment;
  const journalBonusCode = journalBonusCodeFromEnrollment(enrollment);
  return json({
    firstName: enrollment.first_name,
    enrolledAt: enrollment.enrolled_at,
    completedWeeks: completedWeeksFromEnrollment(enrollment),
    completedAt: enrollment.completed_at,
    timezone: safeTimeZone(enrollment.timezone),
    ...(journalBonusCode
      ? {
          journalBonusCode,
          journalDiscountUrl: journalDiscountUrl(journalBonusCode),
        }
      : {}),
  });
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
