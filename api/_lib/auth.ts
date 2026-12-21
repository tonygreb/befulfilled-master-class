import { readSessionEnrollmentId } from "./session.js";
import { getSupabase, type EnrollmentRow } from "./supabase.js";

export type CourseAccess =
  | { enrollment: EnrollmentRow; status: 200; error: null }
  | { enrollment: null; status: 401 | 403 | 500; error: string };

export async function getConfirmedEnrollment(request: Request): Promise<CourseAccess> {
  const enrollmentId = readSessionEnrollmentId(request.headers.get("cookie"));
  if (!enrollmentId) {
    return {
      enrollment: null,
      status: 401,
      error: "Please sign in with the link in your email to access the class.",
    };
  }

  const { data, error } = await getSupabase()
    .from("bfmc_enrollments")
    .select("*")
    .eq("id", enrollmentId)
    .maybeSingle();

  if (error) {
    return { enrollment: null, status: 500, error: "Could not verify your enrollment." };
  }

  const enrollment = data as EnrollmentRow | null;
  if (!enrollment) {
    return {
      enrollment: null,
      status: 401,
      error: "Your session expired. Request a fresh sign-in link below.",
    };
  }

  if (!enrollment.email_confirmed_at) {
    return {
      enrollment: null,
      status: 403,
      error: "Please confirm your email address first to unlock the BeFulfilled Master Class.",
    };
  }

  return { enrollment, status: 200, error: null };
}
