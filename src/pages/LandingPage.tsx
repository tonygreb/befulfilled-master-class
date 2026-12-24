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
  {
    title: "12 weekly lessons",
    detail: "Short videos from 90 seconds to 9 minutes, 43 minutes total.",
  },
  {
    title: "6 G.R.O.W.T.H. pillars",
    detail: "Two focused weeks on each pillar so the ideas actually stick.",
  },
  {
    title: "Weekly 7:00 AM check-in",
    detail: "A friendly morning email each week to keep your momentum going.",
  },
  {
    title: "100% free to start",
    detail: "Includes the Week 1 worksheet and BeFulfilled Journal Week 1 sample PDF.",
  },
];

const features = [
  {
    title: "12 focused video lessons",
    body: "Each video runs between 90 seconds and 9 minutes, totaling 43 minutes. You get one clear idea from Tony, then spend the week living it out.",
  },
  {
    title: "The 6 G.R.O.W.T.H. pillars",
    body: "Move through Grateful, Real, Open-Minded, Willingness, Teachable, and Honesty, spending two practical weeks on each one.",
  },
  {
    title: "Weekly journal prompts",
    body: "Every lesson comes with a clear focus and prompt. Use the BeFulfilled Journal if you have it, or any notebook or blank page. You do not need the journal to get the full value of the class.",
  },
  {
    title: "Week 1 printables included",
    body: "Start without buying a thing. Your free signup includes the Week 1 Assignment Worksheet and the BeFulfilled Journal Week 1 Sample PDF.",
  },
  {
    title: "Weekly 7:00 AM check-in emails",
    body: "Get a simple weekly nudge in your inbox at 7:00 AM so this doesn't turn into another course you forget about.",
  },
  {
    title: "Progress that follows you",
    body: "Watch on your phone or computer and check off each week as you go. Your finished weeks stay saved to your account.",
  },
];

const outcomes = [
  {
    title: "A calmer, clearer weekly rhythm",
    body: "Trade reactive weeks for a simple habit of checking in with yourself before the week runs away from you.",
  },
  {
    title: "Honest clarity on what matters",
    body: "Cut through busywork and get real about what deserves your time and energy.",
  },
  {
    title: "Follow-through you can see on paper",
    body: "Pairing short videos with weekly prompts turns good intentions into habits you can actually track.",
  },
  {
    title: "A framework you can revisit anytime",
    body: "Because all 12 weeks stay open in your portal, you can come back to any G.R.O.W.T.H. pillar whenever life gets noisy.",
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
    body: "All twelve weeks open as soon as you confirm your email, and a short check-in arrives at 7:00 AM in your local time zone each week to keep you steady.",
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
      {/* HERO: bright editorial stage with journal showcase */}
      <section className="bfmc-hero relative overflow-hidden border-b border-line">
        <div className="relative mx-auto grid max-w-6xl items-center gap-7 px-5 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-16 lg:pt-14">
          <div className="relative z-10 text-center lg:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bf-blue">
              Free 12-week master class
            </p>
            <h1 className="mt-3 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.6rem]">
              Stop drifting through the week. Start living{" "}
              <span className="bfmc-hero-accent italic">on purpose.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-relaxed text-muted sm:text-lg lg:mx-0">
              Twelve short weekly lessons with Tony Grebmeier built around the six G.R.O.W.T.H. pillars. Watch one quick video a week, put the prompt on paper, and build a rhythm you can actually keep.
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
            {!enrolled && (
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted lg:mx-0">
                100% free. Works great alongside the BeFulfilled Journal, and you don&apos;t need the journal to get the full value of the class.
              </p>
            )}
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
            <div key={item.title}>
              <p className="font-serif text-2xl text-ink sm:text-[1.7rem]">{item.title}</p>
              <p className="mt-1.5 text-sm leading-5 text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 12-WEEK VIDEO CAROUSEL */}
      <section id="curriculum" className="relative overflow-hidden border-b border-line bg-white py-12 sm:py-16">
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
                : "Confirm your email to open every week."}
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

      {/* FEATURES & WHAT'S INCLUDED */}
      <section id="features" className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Features &amp; What&apos;s Included
            </p>
            <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
              Twelve short lessons designed for real life
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              Confirm your email and all 12 weeks open right away. Watch a quick video, take the week&apos;s prompt onto paper, and mark the week done when you&apos;re ready. The BeFulfilled Journal is a great companion if you have it, and any notebook works just as well.
            </p>
          </div>

          <div className="mt-10">
            {features.map((item) => (
              <div key={item.title} className="bfmc-editorial-row">
                <h3 className="font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                <p className="text-sm leading-6 text-muted sm:text-base sm:leading-7">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            {GROWTH_PILLARS.map((pillar) => (
              <div key={pillar.key} className="bfmc-editorial-row">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue">
                    {pillar.letter} · Weeks {pillar.weeks[0]}–{pillar.weeks[1]}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-ink">{pillar.name}</h3>
                </div>
                <p className="text-sm leading-6 text-muted sm:text-base sm:leading-7">{pillar.tagline}</p>
              </div>
            ))}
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

          <div className="mx-auto mt-10 max-w-4xl">
            {takeaways.map((item) => (
              <div key={item.title} className="bfmc-editorial-row">
                <h3 className="font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                <p className="text-sm leading-6 text-muted sm:text-base sm:leading-7">{item.body}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted">
            Your enrollment also includes the Week{"\u00A0"}1 journal sample and assignment worksheet. You can use those pages, the BeFulfilled Journal, or any notebook you already have.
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
              What twelve honest weeks can do
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              Small weekly shifts add up faster than big resolutions. Here is what you&apos;ll build along the way.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-4xl">
            {outcomes.map((item) => (
              <div key={item.title} className="bfmc-editorial-row">
                <h3 className="font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                <p className="text-sm leading-6 text-muted sm:text-base sm:leading-7">{item.body}</p>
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
                Tony knows firsthand what it feels like to build a big life and still feel stretched thin. He started ShipOffers in his garage in 2001 while raising a young family and spent the next 25 years as CEO growing it into an 11x Inc. 5000 company. Along the way, he learned the hard way that being busy is not the same as being fulfilled, and that the wrong habits and commitments will quietly drain your energy if you do not protect it.
              </p>
              <p>
                That is why he teaches. After years of coaching entrepreneurs, creating the BeFulfilled Journal, and sitting down with hundreds of guests on his podcast to talk honestly about what actually works in life and business, Tony shares the exact tools he uses himself. A decade in Northern California radio taught him to skip the fluff and speak to one person at a time, so everything in this class is plain, practical, and built to help you make real changes starting today.
              </p>
            </div>
            <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed tracking-[0.02em] text-muted sm:text-sm">
              Co-Founder &amp; Co-Chair, ShipOffers · Creator of the BeFulfilled Journal · Host of The Real Stories Behind Success
            </p>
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
            {enrolled ? "You are already in" : "Ready to start Week 1?"}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted sm:text-base">
            {enrolled
              ? "You are already enrolled, so you can head straight to your class dashboard."
              : "Confirm your email to open all 12 weekly lessons and grab your free Week 1 printables right away."}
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
