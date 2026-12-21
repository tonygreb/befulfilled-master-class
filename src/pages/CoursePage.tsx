import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CourseLock from "../components/CourseLock";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import TimeZoneSelect from "../components/TimeZoneSelect";
import { fetchCourseSession, saveProgress, saveTimeZone, type CourseSession } from "../lib/api";
import {
  COURSE_RESOURCES,
  COURSE_WEEKS,
  GROWTH_PILLARS,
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
      {/* Progress Banner */}
      <section className="border-b border-white/10 bg-charcoal-2/80">
        <div className="mx-auto max-w-6xl px-5 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bf-blue-bright">
                BeFulfilled Master Class · Self-Paced
              </p>
              <h1 className="mt-1 font-serif text-3xl text-cream sm:text-4xl">
                {session.firstName ? `Welcome back, ${session.firstName}` : "Your 12-Week Class Dashboard"}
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
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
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
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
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

      {/* Main Course Player + 12-Week Selector */}
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.45fr_0.85fr]">
          {/* Active Week Video + Reflection */}
          <div>
            <LessonVideo
              lessonId={currentWeek.id}
              title={`Week ${currentWeek.week}: ${currentWeek.title}`}
              poster={currentWeek.image}
            />

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                  {currentWeek.pillar} · {currentWeek.pillarName} · Week{" "}{currentWeek.week} · {currentWeek.duration}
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
                  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition " +
                  (isCurrentComplete
                    ? "border border-bf-blue-bright/50 bg-bf-blue/20 text-bf-ice hover:bg-bf-blue/30"
                    : "bg-bf-blue text-white shadow-md shadow-bf-blue/25 hover:bg-bf-blue-hover")
                }
              >
                {isCurrentComplete ? "✓ Week Complete" : `Mark Week ${currentWeek.week} Complete`}
              </button>
            </div>

            {saveError && (
              <p role="alert" className="mt-4 rounded-xl border border-red-400/35 bg-red-500/12 px-4 py-2.5 text-sm text-red-200">
                {saveError}
              </p>
            )}

            <div className="mt-6 space-y-5 rounded-2xl border border-white/10 bg-charcoal-2 p-6">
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

            {/* Prev / Next Navigation */}
            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentWeek.week === 1}
                onClick={() => setSelectedWeekNum((w) => Math.max(1, w - 1))}
                className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream/85 transition hover:border-bf-blue-bright disabled:opacity-35"
              >
                ← Previous Week
              </button>
              <button
                type="button"
                disabled={currentWeek.week === 12}
                onClick={() => setSelectedWeekNum((w) => Math.min(12, w + 1))}
                className="rounded-full border border-bf-blue-bright/45 bg-bf-blue/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-bf-ice transition hover:bg-bf-blue hover:text-white disabled:opacity-35"
              >
                Next Week →
              </button>
            </div>

            {/* Downloadable Printable Resources */}
            <div className="mt-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                Printable Resources
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {COURSE_RESOURCES.map((res) => (
                  <a
                    key={res.id}
                    href={res.apiPath}
                    className="bfmc-card flex items-center gap-4 rounded-2xl border border-white/10 bg-charcoal-2 p-4"
                  >
                    <img
                      src={res.previewImage}
                      alt={res.title}
                      width={64}
                      height={84}
                      className="h-20 w-16 shrink-0 rounded border border-white/15 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-bf-blue-bright">{res.subtitle}</p>
                      <p className="mt-0.5 text-sm font-semibold text-cream">{res.title}</p>
                      <span className="mt-1.5 inline-block text-xs text-bf-ice/80 underline underline-offset-4">
                        Download PDF
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 6 Pillars / 12 Weeks Sidebar */}
          <aside aria-label="12-week course outline" className="space-y-4">
            {GROWTH_PILLARS.map((pillar) => {
              const pillarWeeks = COURSE_WEEKS.filter((w) => w.pillar === pillar.key);
              return (
                <div
                  key={pillar.key}
                  className="rounded-2xl border border-white/10 bg-charcoal-2 p-4"
                >
                  <div className="mb-3 flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-bf-blue/25 text-xs font-bold text-bf-blue-bright">
                      {pillar.letter}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-ice">
                      {pillar.name}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {pillarWeeks.map((week) => {
                      const active = week.week === currentWeek.week;
                      const done = session.completedWeeks.includes(week.week);
                      return (
                        <button
                          key={week.id}
                          type="button"
                          onClick={() => setSelectedWeekNum(week.week)}
                          className={
                            "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition " +
                            (active
                              ? "border border-bf-blue-bright/60 bg-bf-blue/20 text-white"
                              : "border border-transparent bg-charcoal/55 text-cream/80 hover:border-white/15 hover:text-white")
                          }
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bf-blue-bright">
                              Week{" "}{week.week} · {week.duration}
                            </p>
                            <p className="truncate text-sm font-medium">{week.title}</p>
                          </div>
                          <span
                            aria-label={done ? "Completed" : "Not completed"}
                            className={
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs " +
                              (done
                                ? "border-bf-blue-bright bg-bf-blue text-white"
                                : "border-white/20 text-transparent")
                            }
                          >
                            ✓
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>
        </div>
      </section>
    </Layout>
  );
}
