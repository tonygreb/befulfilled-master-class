import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import WeekCarousel from "../components/WeekCarousel";
import { fetchCourseSession, type CourseSession } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { type WeekLesson } from "../../shared/course";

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
    <Layout dark signedIn={enrolled}>
      {/* HERO — bespoke obsidian/blue artwork, no portrait */}
      <section className="bfmc-hero relative overflow-hidden border-b border-white/10 bg-charcoal">
        <div className="bfmc-hero-art pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bfmc-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bfmc-hero-glow bfmc-aura pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bfmc-hero-beam pointer-events-none absolute inset-x-0 top-0 h-px" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-7 px-5 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-16 lg:pt-14">
          <div className="relative z-10 text-center lg:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bf-blue-bright">
              BeFulfilled Master Class
            </p>
            <h1 className="mt-3 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-cream sm:text-6xl lg:text-[4.6rem]">
              Build a life you are{" "}
              <span className="bfmc-hero-accent italic">proud to live</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-relaxed text-cream/84 sm:text-lg lg:mx-0">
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
            <div className="bfmc-stage-halo pointer-events-none absolute left-1/2 top-1/2 h-[110%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden="true" />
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

      {/* 12-WEEK VIDEO CAROUSEL */}
      <section id="curriculum" className="relative overflow-hidden border-b border-white/10 bg-charcoal py-14 sm:py-20">
        <div className="relative mx-auto min-w-0 max-w-6xl px-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
                The 12-Week Class
              </p>
              <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
                Twelve weekly video lessons
              </h2>
            </div>
            <p className="text-sm text-bf-ice/70">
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
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                    {selectedWeek.pillarName} · Week{"\u00A0"}{selectedWeek.week} · {selectedWeek.duration}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-cream sm:text-3xl">
                    {selectedWeek.title}
                  </h3>
                </div>
                <Link
                  to="/course"
                  className="text-sm font-medium text-bf-blue-bright underline-offset-4 hover:underline"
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
      <section id="why" className="relative border-b border-white/10 bg-charcoal-2/65 py-14 sm:py-20">
        <div className="relative mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
              Why This Course Works
            </p>
            <h2 className="mt-2 font-serif text-4xl leading-[1.08] text-cream sm:text-5xl">
              You can check every box on your calendar and still feel empty at the end of the day
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-cream/80 sm:text-base">
              More willpower and longer to-do lists will not fix a life that has drifted off course. The BeFulfilled Master Class gives you a simple, repeatable daily and weekly rhythm rooted in the six G.R.O.W.T.H. pillars so you can let go of what drains you and follow through on what matters most.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {takeaways.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-bf-blue-bright/20 bg-charcoal/90 p-6"
              >
                <h3 className="font-serif text-2xl leading-snug text-cream">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-6 text-cream/75">{item.body}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-cream/60">
            Your enrollment also includes a companion PDF with the Week{"\u00A0"}1 journal sample and assignment worksheet.
          </p>
        </div>
      </section>

      {/* INSTRUCTOR BIO */}
      <section className="border-b border-white/10 bg-charcoal py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="mx-auto w-full max-w-[300px]">
            <img
              src="/images/tony-instructor-blazer.webp"
              alt="Tony Grebmeier"
              width={880}
              height={1100}
              loading="lazy"
              className="portrait-vignette aspect-[4/4.6] w-full rounded-2xl object-cover object-top"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
              Your Instructor
            </p>
            <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
              Meet Tony Grebmeier
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-cream/78 sm:text-base">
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
      <section id="enroll" className="relative scroll-mt-16 border-b border-white/10 bg-charcoal-2/70 py-14 sm:py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(55,108,190,0.22), transparent 60%)",
          }}
        />
        <div className="relative mx-auto max-w-2xl px-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
            Start Free
          </p>
          <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
            Begin the BeFulfilled Master Class today
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-cream/75 sm:text-base">
            {enrolled
              ? "You are already enrolled, so you can head straight to your class dashboard."
              : "Enter your name and email below, then confirm the link in your inbox to unlock all twelve weekly video lessons."}
          </p>
          <div className="mt-8 rounded-3xl border border-bf-blue-bright/30 bg-charcoal/95 p-6 shadow-2xl shadow-bf-blue/15 sm:p-9">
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
      <section className="bg-charcoal py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
            Common Questions
          </p>
          <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
            Frequently asked questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS} dark />
          </div>
        </div>
      </section>
    </Layout>
  );
}
