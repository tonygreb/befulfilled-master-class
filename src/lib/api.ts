export type CourseSession = {
  firstName: string | null;
  enrolledAt: string;
  completedWeeks: number[];
  completedAt: string | null;
  timezone: string;
  journalBonusCode?: string;
  journalDiscountUrl?: string;
};

export async function enroll(payload: {
  email: string;
  firstName?: string;
  timezone?: string;
  website?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}): Promise<{
  ok: boolean;
  message?: string;
  error?: string;
  journalBonusCode?: string;
  journalDiscountUrl?: string;
}> {
  const response = await fetch("/api/enroll", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as {
    ok?: boolean;
    message?: string;
    error?: string;
    journalBonusCode?: string;
    journalDiscountUrl?: string;
  };
  if (!response.ok) {
    throw new Error(data.error || "Could not start your enrollment.");
  }
  return {
    ok: true,
    message: data.message,
    journalBonusCode: data.journalBonusCode,
    journalDiscountUrl: data.journalDiscountUrl,
  };
}

export async function requestSignIn(email: string, website = ""): Promise<string> {
  const response = await fetch("/api/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, website }),
  });
  const data = (await response.json()) as { message?: string; error?: string };
  if (!response.ok) {
    throw new Error(data.error || "Could not send a sign-in link.");
  }
  return data.message || "If that email is enrolled, a sign-in link is on its way.";
}

export async function fetchCourseSession(): Promise<{
  session: CourseSession | null;
  needsAuth: boolean;
  error?: string;
}> {
  const response = await fetch("/api/course", { credentials: "include" });
  const data = (await response.json()) as CourseSession & { needsAuth?: boolean; error?: string };
  if (!response.ok || data.needsAuth) {
    return { session: null, needsAuth: Boolean(data.needsAuth ?? true), error: data.error };
  }
  return {
    session: {
      firstName: data.firstName ?? null,
      enrolledAt: data.enrolledAt,
      completedWeeks: Array.isArray(data.completedWeeks) ? data.completedWeeks : [],
      completedAt: data.completedAt ?? null,
      timezone: data.timezone || "America/Denver",
      journalBonusCode: data.journalBonusCode,
      journalDiscountUrl: data.journalDiscountUrl,
    },
    needsAuth: false,
  };
}

export async function saveProgress(completedWeeks: number[]): Promise<{ completedWeeks: number[]; completedAt: string | null }> {
  const response = await fetch("/api/progress", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completedWeeks }),
  });
  const data = (await response.json()) as { completedWeeks?: number[]; completedAt?: string | null; error?: string };
  if (!response.ok) {
    throw new Error(data.error || "Could not save your progress.");
  }
  return {
    completedWeeks: data.completedWeeks ?? completedWeeks,
    completedAt: data.completedAt ?? null,
  };
}

export async function saveTimeZone(timezone: string): Promise<string> {
  const response = await fetch("/api/timezone", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ timezone }),
  });
  const data = (await response.json()) as { timezone?: string; error?: string };
  if (!response.ok || !data.timezone) {
    throw new Error(data.error || "Could not save your time zone.");
  }
  return data.timezone;
}

export async function fetchVideoUrl(lessonId: string): Promise<string> {
  const response = await fetch(`/api/assets/video?lesson=${encodeURIComponent(lessonId)}`, {
    credentials: "include",
  });
  const data = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !data.url) {
    throw new Error(data.error || "Could not load this video.");
  }
  return data.url;
}

export async function unsubscribe(params: {
  token?: string | null;
  email?: string | null;
}): Promise<void> {
  const search = new URLSearchParams();
  if (params.token) search.set("token", params.token);
  const response = await fetch(`/api/unsubscribe?${search.toString()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = (await response.json()) as { error?: string; ok?: boolean };
  if (!response.ok || data.ok === false) {
    throw new Error(data.error || "Could not complete unsubscribe.");
  }
}
