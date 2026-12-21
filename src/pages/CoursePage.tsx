import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CourseLock from "../components/CourseLock";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import TimeZoneSelect from "../components/TimeZoneSelect";
import WeekCarousel from "../components/WeekCarousel";
import { fetchCourseSession, saveProgress, saveTimeZone, type CourseSession } from "../lib/api";
import {
  COURSE_RESOURCES,
  COURSE_WEEKS,
  type WeekLesson,
} from "../../shared/course";

export default function CoursePage() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<CourseSession | null>(null);
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(1);
  const [savingWeek, setSavingWeek] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [tzSaved, setTzSaved] = useState(false);

  useEffect(() => {
    const confirmParam = searchParams.get("confirm");
    if (confirmParam === "expired") {
      setLockNotice("That confirmation link has expired. Enter your email below for a fresh link.");
    } else if (confirmParam === "invalid") {
      setLockNotice("That link is no longer valid. Request a fresh sign-in link below.");
    }

    fetchCourseSession()
      .then((res) => {
        if (res.session) {
          setSession(res.session);
          // Default to first uncompleted week, or Week 1 if all completed
          const firstIncomplete = COURSE_WEEKS.find(
            (w) => !res.session!.completedWeeks.includes(w.week),
          );
          if (firstIncomplete) setSelectedWeekNum(firstIncomplete.week);
        } else if (res.error && !confirmParam) {
          setLockNotice(res.error);
        }
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  const currentWeek: WeekLesson =
    COURSE_WEEKS.find((w) => w.week === selectedWeekNum) ?? COURSE_WEEKS[0];

  async function toggleWeekComplete(weekNum: number) {
    if (!session) return;
    setSaveError(null);
    setSavingWeek(weekNum);
    const already = session.completedWeeks.includes(weekNum);
    const next = already
      ? session.completedWeeks.filter((n) => n !== weekNum)
      : [...session.completedWeeks, weekNum].sort((a, b) => a - b);

    // Optimistic update
    setSession({ ...session, completedWeeks: next });
    try {
      const saved = await saveProgress(next);
      setSession((prev) =>
        prev
          ? {
              ...prev,
              completedWeeks: saved.completedWeeks,
              completedAt: saved.completedAt,
            }
          : prev,
      );
    } catch (err) {
      setSession(session);
      setSaveError(err instanceof Error ? err.message : "Could not save progress.");
    } finally {
      setSavingWeek(null);
    }
  }

  if (loading) {
    return (
      <Layout dark>
        <div className="mx-auto max-w-6xl px-5 py-24 text-center text-sm text-bf-ice/75">
          Loading your BeFulfilled Master Class...
        </div>
      </Layout>
    );
  }

  if (!session) {
    return (
      <Layout dark>
        <CourseLock notice={lockNotice} />
      </Layout>
    );
  }

  async function handleTimeZoneChange(nextTz: string) {
    if (!session) return;
    setTzSaved(false);
    setSession({ ...session, timezone: nextTz });
    try {
      const saved = await saveTimeZone(nextTz);
      setSession((prev) => (prev ? { ...prev, timezone: saved } : prev));
      setTzSaved(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save time zone.");
    }
  }

  const completedCount = session.completedWeeks.length;
  const pct = Math.round((completedCount / COURSE_WEEKS.length) * 100);
  const isCurrentComplete = session.completedWeeks.includes(currentWeek.week);

  return (
    <Layout dark signedIn>
      {/* Compact progress header */}
      <section className="border-b border-white/10 bg-charcoal-2/80">
        <div className="mx-auto max-w-6xl px-5 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bf-blue-bright">
                BeFulfilled Master Class
              </p>
              <h1 className="mt-1 font-serif text-3xl text-cream sm:text-4xl">
                {session.firstName ? `Welcome back, ${session.firstName}` : "Your 12-Week Class"}
              </h1>
            </div>
            <div className="w-full sm:w-72">
              <div className="flex items-center justify-between text-xs font-medium text-bf-ice">
                <span>
                  {completedCount} of {COURSE_WEEKS.length} weeks complete
                </span>
                <span className="font-semibold text-bf-blue-bright">{pct}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Course completion progress"
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    background: "linear-gradient(90deg, #2458A6, #376CBE, #5B94E8)",
                  }}
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
            <TimeZoneSelect
              id="course-timezone"
              label="Weekly 7 AM check-in time zone:"
              value={session.timezone}
              onChange={handleTimeZoneChange}
              compact
            />
            {tzSaved && (
              <span className="text-xs font-medium text-bf-blue-bright">
                Time zone saved
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Focused player above the 12-week carousel */}
      <section className="mx-auto min-w-0 max-w-6xl overflow-hidden px-5 py-8 sm:py-10">
        <div className="mx-auto max-w-4xl">
          <LessonVideo
            lessonId={currentWeek.id}
            title={`Week ${currentWeek.week}: ${currentWeek.title}`}
            poster={currentWeek.image}
          />

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                {currentWeek.pillarName} · Week{"\u00A0"}{currentWeek.week} · {currentWeek.duration}
              </p>
              <h2 className="mt-1 font-serif text-3xl text-cream sm:text-4xl">
                {currentWeek.title}
              </h2>
            </div>

            <button
              type="button"
              disabled={savingWeek === currentWeek.week}
              onClick={() => toggleWeekComplete(currentWeek.week)}
              className={
                "inline-flex shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition " +
                (isCurrentComplete
                  ? "border border-bf-blue-bright/50 bg-bf-blue/20 text-bf-ice hover:bg-bf-blue/30"
                  : "bg-bf-blue text-white shadow-md shadow-bf-blue/25 hover:bg-bf-blue-hover")
              }
            >
              {isCurrentComplete ? "✓ Week Complete" : `Mark Week\u00A0${currentWeek.week} Complete`}
            </button>
          </div>

          {saveError && (
            <p role="alert" className="mt-4 rounded-xl border border-red-400/35 bg-red-500/12 px-4 py-2.5 text-sm text-red-200">
              {saveError}
            </p>
          )}
        </div>

        <div className="mt-8 min-w-0">
          <WeekCarousel
            activeWeek={currentWeek.week}
            completedWeeks={session.completedWeeks}
            onSelect={(week) => setSelectedWeekNum(week.week)}
          />
        </div>

        <div className="mx-auto mt-8 max-w-4xl space-y-5 rounded-2xl border border-white/10 bg-charcoal-2 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">
              Lesson Focus
            </p>
            <p className="mt-2 text-sm leading-7 text-cream/82">{currentWeek.reflection}</p>
          </div>

          {currentWeek.quote && (
            <blockquote className="border-l-2 border-bf-blue-bright pl-4 italic text-bf-ice/90">
              “{currentWeek.quote.text}”
              <footer className="mt-1 text-xs not-italic text-cream/60">
                — {currentWeek.quote.author}
              </footer>
            </blockquote>
          )}

          <div className="rounded-xl border border-bf-blue-bright/25 bg-bf-blue/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">
              This Week&apos;s Journal Prompt
            </p>
            <p className="mt-1.5 text-sm leading-6 text-cream">{currentWeek.prompt}</p>
          </div>
        </div>

        {/* Compact companion download bar */}
        <div className="mx-auto mt-6 flex max-w-4xl flex-col gap-2 rounded-xl border border-white/10 bg-charcoal-2/60 px-4 py-3 text-sm sm:flex-row sm:items-center sm:gap-5">
          <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.16em] text-bf-ice/70">
            Companion PDFs
          </span>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
            {COURSE_RESOURCES.map((res) => (
              <a
                key={res.id}
                href={res.apiPath}
                className="inline-flex items-center gap-1.5 text-cream/85 underline-offset-4 transition hover:text-white hover:underline"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-bf-blue-bright" aria-hidden="true">
                  <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
                </svg>
                {res.title}
              </a>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
