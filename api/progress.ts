import { ALL_WEEK_NUMBERS } from "../shared/course.js";
import { getConfirmedEnrollment } from "./_lib/auth.js";
import { hasCourseAuthEnv } from "./_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "./_lib/http.js";
import { getSupabase } from "./_lib/supabase.js";

const validWeeks = new Set(ALL_WEEK_NUMBERS);

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: { completedWeeks?: unknown };
  try {
    body = (await readJson(request)) as { completedWeeks?: unknown };
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  if (!Array.isArray(body.completedWeeks)) {
    return json({ error: "completedWeeks must be a list of week numbers." }, 400);
  }

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const enrollment = access.enrollment;
  const completedWeeks = [
    ...new Set(
      body.completedWeeks
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && validWeeks.has(n)),
    ),
  ].sort((a, b) => a - b);

  const allDone = completedWeeks.length === ALL_WEEK_NUMBERS.length;
  const completedAt = allDone ? enrollment.completed_at ?? new Date().toISOString() : null;

  const update = await getSupabase()
    .from("bfmc_enrollments")
    .update({
      completed_weeks: completedWeeks,
      completed_at: completedAt,
    })
    .eq("id", enrollment.id);

  if (update.error) {
    return json({ error: "Could not save progress." }, 500);
  }

  return json({
    ok: true,
    completedWeeks,
    completedAt,
  });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
