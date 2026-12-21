import { isValidTimeZone } from "../shared/course.js";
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

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: { timezone?: unknown };
  try {
    body = (await readJson(request)) as { timezone?: unknown };
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  if (!isValidTimeZone(body.timezone)) {
    return json({ error: "Please choose a valid time zone." }, 400);
  }
  const timezone = body.timezone.trim();

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const { error } = await getSupabase()
    .from("bfmc_enrollments")
    .update({ timezone })
    .eq("id", access.enrollment.id);

  if (error) {
    return json({ error: "Could not save your time zone." }, 500);
  }

  return json({ ok: true, timezone });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
