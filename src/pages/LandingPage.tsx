import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import WeekCarousel from "../components/WeekCarousel";
import { fetchCourseSession, type CourseSession } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { GROWTH_PILLARS, type WeekLesson } from "../../shared/course";

const highlights = [
  { value: "12", label: "Weekly video lessons" },
  { value: "6", label: "G.R.O.W.T.H. pillars" },
  { value: "Self-paced", label: "All weeks unlock on confirm" },
  { value: "100% free", label: "Confirm your email to start" },
];

const features = [
  {
    title: "12 structured video lessons",
    body: "Each lesson runs between 90 seconds and 9 minutes, 43 minutes in total, so you get one clear idea from Tony and then spend the week putting it into practice.",
  },
  {
    title: "The 6 G.R.O.W.T.H. pillars",
    body: "You move through Grateful, Real, Open-Minded, Willingness, Teachable, and Honesty, with two focused weekly lessons under each pillar.",
  },
  {
    title: "Weekly action and reflection",
    body: "Every week includes a lesson focus and a journal prompt designed to pair with the BeFulfilled Journal, or with any notebook you already keep.",
  },
  {
    title: "Built-in progress tracking",
    body: "Mark each week complete as you go. Your finished weeks stay synced to your account, so you can pick up where you left off.",
  },
  {
    title: "Watch anywhere",
    body: "Watch on desktop or mobile. Sign back in from another device or browser with a fresh email link, and your completed weeks stay with you.",
  },
  {
    title: "Week 1 printables included",
    body: "Enrollment includes the Week 1 Assignment Worksheet and the BeFulfilled Journal Week 1 Sample PDF, so you can start without buying anything else.",
  },
];

const outcomes = [
  {
    title: "Gratitude as a daily anchor",
    body: "Weeks 1 and 2 help you protect morning and evening reflection, then look honestly at the habits and patterns that repeated.",
  },
  {
    title: "Honesty without the edit",
    body: "The closing Honesty weeks ask you to write the good, the bad, and the ugly, then carry the six pillars forward as a daily rhythm.",
  },
  {
    title: "Daily follow-through",
    body: "You practice getting into action, choosing commitment over casual interest, and taking ownership instead of waiting to be rescued.",
  },
  {
    title: "Clarity when life is loud",
    body: "A brain dump, a drainers-and-drivers audit, and a weekly journal prompt help you see what is draining you and what deserves your attention first.",
  },
  {
    title: "A clearer sense of purpose",
    body: "You revisit your history with goals, name a dream you shelved, and take one small step toward the life you actually want to live.",
  },
];

const takeaways = [
  {
    title: "Short lessons you can apply all week",
    body: "Each of the twelve videos runs between 90 seconds and 9 minutes, so you get one clear idea from Tony and then spend the week putting it into practice.",
  },
  {
    title: "The six G.R.O.W.T.H. pillars in the right order",
    body: "You move step by step through Grateful, Real, Open-Minded, Willingness, Teachable, and Honesty, turning awareness into daily follow-through.",
  },
  {
    title: "Self-paced with gentle weekly check-ins",
    body: "All twelve weeks unlock as soon as you confirm your email, and a short check-in arrives at 7:00 AM in your local time zone each week to keep you steady.",
  },
];

export default function LandingPage() {
  const [session, setSession] = useState<CourseSession | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<WeekLesson | null>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchCourseSession()
      .then((res) => {
        if (active && res.session) setSession(res.session);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const enrolled = Boolean(session);

  function handleSelect(week: WeekLesson) {
    setSelectedWeek(week);
    requestAnimationFrame(() => {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function handleLocked() {
    const target = document.getElementById("enroll");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      document.getElementById("enroll-email")?.focus({ preventScroll: true });
    }, 650);
  }

  return (
    <Layout signedIn={enrolled}>
      {/* HERO — bright editorial stage with journal showcase */}
      <section className="bfmc-hero relative overflow-hidden border-b border-line">
        <div className="relative mx-auto grid max-w-6xl items-center gap-7 px-5 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-16 lg:pt-14">
          <div className="relative z-10 text-center lg:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bf-blue">
              BeFulfilled Master Class
            </p>
            <h1 className="mt-3 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.6rem]">
              Build a life you are{" "}
              <span className="bfmc-hero-accent italic">proud to live</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-relaxed text-muted sm:text-lg lg:mx-0">
              Twelve short video lessons walk you through the six G.R.O.W.T.H. pillars so gratitude, honesty, and daily follow-through become the way you actually live.
            </p>

            <div className="mt-7 flex justify-center lg:justify-start">
              {enrolled ? (
                <Link
                  to="/course"
                  className="bfmc-hero-cta inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-8 text-sm font-semibold tracking-[0.06em] text-white sm:w-auto"
                >
                  Continue Your Class
                </Link>
              ) : (
                <a
                  href="#enroll"
                  className="bfmc-hero-cta inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-8 text-sm font-semibold tracking-[0.06em] text-white sm:w-auto"
                >
                  Start Class Free
                </a>
              )}
            </div>
          </div>

          <div className="bfmc-stage relative mx-auto flex w-full max-w-[440px] items-center justify-center lg:max-w-none" aria-label="Version Six BeFulfilled Journal">
            <div className="relative flex items-end justify-center py-2 sm:py-6">
              <div className="bfmc-book-back pointer-events-none absolute bottom-3 h-[226px] w-[152px] rounded-[8px] sm:bottom-8 sm:h-[320px] sm:w-[216px] lg:h-[390px] lg:w-[262px]" aria-hidden="true" />
              <img
                src="/images/journal-cover-v6.webp"
                alt="Version Six BeFulfilled Journal cover"
                width={560}
                height={824}
                className="bfmc-book relative z-10 h-[240px] w-auto rounded-[6px] sm:h-[340px] sm:rounded-[8px] lg:h-[440px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* COURSE AT A GLANCE */}
      <section aria-label="Course at a glance" className="bg-white">
        <div className="bfmc-highlights mx-auto max-w-6xl">
          {highlights.map((item) => (
            <div key={item.label}>
              <p className="font-serif text-2xl text-ink sm:text-3xl">{item.value}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES & WHAT'S INCLUDED */}
      <section id="features" className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Features &amp; What&apos;s Included
            </p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              Everything you need for the 12-week class
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              Confirm your email and every lesson unlocks. Watch a short video, take the week&apos;s prompt into your journal, and mark the week complete when you are ready.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((item) => (
              <div key={item.title} className="bfmc-card rounded-2xl border border-line bg-cool p-6">
                <h3 className="font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-6 text-muted">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GROWTH_PILLARS.map((pillar) => (
              <div
                key={pillar.key}
                className="bfmc-pillar rounded-2xl border border-line bg-white px-5 py-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue">
                  {pillar.letter} · Weeks {pillar.weeks[0]}–{pillar.weeks[1]}
                </p>
                <h3 className="mt-1 font-serif text-2xl text-ink">{pillar.name}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{pillar.tagline}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12-WEEK VIDEO CAROUSEL */}
      <section id="curriculum" className="relative overflow-hidden border-b border-line bg-white py-14 sm:py-20">
        <div className="relative mx-auto min-w-0 max-w-6xl px-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
                The 12-Week Class
              </p>
              <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
                Twelve weekly video lessons
              </h2>
            </div>
            <p className="text-sm text-muted">
              {enrolled
                ? "Swipe or use the arrows to choose any week."
                : "Confirm your email to unlock every week."}
            </p>
          </div>

          {enrolled && selectedWeek && (
            <div ref={playerRef} className="mt-8 scroll-mt-24">
              <LessonVideo
                lessonId={selectedWeek.id}
                title={"Week " + selectedWeek.week + ": " + selectedWeek.title}
                poster={selectedWeek.image}
              />
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue">
                    {selectedWeek.pillarName} · Week{"\u00A0"}{selectedWeek.week} · {selectedWeek.duration}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
                    {selectedWeek.title}
                  </h3>
                </div>
                <Link
                  to="/course"
                  className="text-sm font-medium text-bf-blue underline-offset-4 hover:underline"
                >
                  Open your class dashboard →
                </Link>
              </div>
            </div>
          )}

          <div className="mt-8 min-w-0">
            <WeekCarousel
              locked={!enrolled}
              activeWeek={selectedWeek?.week ?? null}
              completedWeeks={session?.completedWeeks ?? []}
              onSelect={handleSelect}
              onLockedSelect={handleLocked}
            />
          </div>
        </div>
      </section>

      {/* WHY THIS COURSE WORKS */}
      <section id="why" className="relative border-b border-line bg-sage py-14 sm:py-20">
        <div className="relative mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Why This Course Works
            </p>
            <h2 className="mt-2 font-serif text-4xl leading-[1.08] text-ink sm:text-5xl">
              You can check every box on your calendar and still feel empty at the end of the day
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              More willpower and longer to-do lists will not fix a life that has drifted off course. The BeFulfilled Master Class gives you a simple, repeatable daily and weekly rhythm rooted in the six G.R.O.W.T.H. pillars so you can let go of what drains you and follow through on what matters most.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {takeaways.map((item) => (
              <div
                key={item.title}
                className="bfmc-card rounded-2xl border border-line bg-white p-6"
              >
                <h3 className="font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-6 text-muted">{item.body}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted">
            Your enrollment also includes a companion PDF with the Week{"\u00A0"}1 journal sample and assignment worksheet.
          </p>
        </div>
      </section>

      {/* BENEFITS & OUTCOMES */}
      <section id="outcomes" className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Benefits &amp; Outcomes
            </p>
            <h2 className="mt-2 font-serif text-4xl leading-[1.08] text-ink sm:text-5xl">
              What you&apos;ll build over 12 weeks
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              The class is built around real weekly practice: gratitude, honesty, daily follow-through, clarity, and purpose. Results depend on your own effort and consistency.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {outcomes.map((item, index) => (
              <div key={item.title} className="bfmc-card rounded-2xl border border-line bg-sage p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue">
                  Outcome {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-6 text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTRUCTOR BIO */}
      <section className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="bfmc-portrait-frame mx-auto w-full max-w-[560px]">
            <img
              src="/images/tony-grebmeier-studio.webp"
              alt="Tony Grebmeier, instructor of the BeFulfilled Master Class"
              width={1600}
              height={1066}
              loading="lazy"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Your Instructor
            </p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              Meet Tony Grebmeier
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-muted sm:text-base">
              <p>
                Tony Grebmeier is an entrepreneur, speaker, and coach who spent a decade behind the microphone in Northern California commercial radio from 1991 to 2001, learning how to listen closely, ask honest questions, and speak directly to one person even when thousands are listening.
              </p>
              <p>
                While working nights in radio, he started building online businesses in 1996 and went on to co-found ShipOffers in 2001. After getting sober in 2008 and rebuilding his life around clarity and purpose, he created the BeFulfilled Journal, which has reached over 35,000 journals worldwide.
              </p>
              <p>
                Over the years he has interviewed over 500 guests on his own podcast and appeared as a guest on over 100 podcasts, sharing practical tools that help leaders and everyday people live with deeper gratitude, honesty, and intention.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ENROLLMENT CARD */}
      <section id="enroll" className="relative scroll-mt-16 border-b border-line bg-cool py-14 sm:py-20">
        <div className="relative mx-auto max-w-2xl px-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
            Start Free
          </p>
          <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
            Begin the BeFulfilled Master Class today
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted sm:text-base">
            {enrolled
              ? "You are already enrolled, so you can head straight to your class dashboard."
              : "Enter your name and email below, then confirm the link in your inbox to unlock all twelve weekly video lessons."}
          </p>
          <div className="mt-8 rounded-3xl border border-line bg-white p-6 shadow-[0_18px_40px_-24px_rgba(20,32,51,0.28)] sm:p-9">
            {enrolled ? (
              <Link
                to="/course"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-8 text-sm font-semibold tracking-[0.04em] text-white transition hover:bg-bf-blue-hover sm:w-auto"
              >
                Continue Your Class
              </Link>
            ) : (
              <EnrollForm />
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
            Common Questions
          </p>
          <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
            Frequently asked questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </Layout>
  );
}
