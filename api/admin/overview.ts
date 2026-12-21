import { readAdminSession } from "../_lib/admin-auth.js";
import { hasBackendEnv } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import { getSupabase } from "../_lib/supabase.js";

export async function GET(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend();
  const session = readAdminSession(request);
  if (!session) return json({ error: "Unauthorized" }, 401);

  const supabase = getSupabase();
  const [enrollmentsRes, unsubRes, suppRes, logsRes] = await Promise.all([
    supabase.from("bfmc_enrollments").select("*").order("enrolled_at", { ascending: false }).limit(500),
    supabase.from("bfmc_unsubscribed").select("*").order("unsubscribed_at", { ascending: false }).limit(500),
    supabase.from("bfmc_suppressed").select("*").order("suppressed_at", { ascending: false }).limit(500),
    supabase.from("bfmc_email_log").select("*").order("sent_at", { ascending: false }).limit(200),
  ]);

  const enrollments = enrollmentsRes.data ?? [];
  const unsubscribed = unsubRes.data ?? [];
  const suppressed = suppRes.data ?? [];
  const emailLog = logsRes.data ?? [];

  const confirmedCount = enrollments.filter((e: any) => Boolean(e.email_confirmed_at)).length;
  const completedCount = enrollments.filter((e: any) => Boolean(e.completed_at)).length;

  return json({
    stats: {
      totalEnrollments: enrollments.length,
      confirmed: confirmedCount,
      pending: enrollments.length - confirmedCount,
      completed: completedCount,
      unsubscribed: unsubscribed.length,
      suppressed: suppressed.length,
      emailsSent: emailLog.filter((l: any) => l.status === "sent").length,
    },
    enrollments,
    unsubscribed,
    suppressed,
    emailLog,
  });
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
