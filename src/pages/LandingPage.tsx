import { useState } from "react";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import { FAQ_ITEMS } from "../lib/faq";
import {
  COURSE_RESOURCES,
  COURSE_WEEKS,
  GROWTH_PILLARS,
  type PillarKey,
} from "../../shared/course";

const benefits = [
  {
    eyebrow: "12 Focused Video Lessons",
    title: "Watch in minutes and apply all week",
    body: "Every lesson runs between 90 seconds and 9 minutes so you get one clear idea from Tony without drowning in hours of theory, then spend your week actually living it out.",
  },
  {
    eyebrow: "The 6 G.R.O.W.T.H. Pillars",
    title: "Build lasting habits in the right order",
    body: "Move step by step through Grateful, Real, Open-Minded, Willingness, Teachable, and Honesty so awareness turns into daily follow-through instead of short-lived motivation.",
  },
  {
    eyebrow: "New 2026 Week 1 Journal Sample",
    title: "Start putting pen to paper right away",
    body: "Download seven full printable days from the new 200-page Version Six BeFulfilled Journal alongside your Week 1 Assignment Worksheet so you can experience the morning and evening rhythm today.",
  },
  {
    eyebrow: "Self-Paced + Weekly Check-Ins",
    title: "Move on your schedule without losing momentum",
    body: "All twelve weeks unlock immediately after you confirm your email, with built-in progress tracking inside your dashboard and gentle 7:00 AM local-time weekly check-in emails to keep you steady.",
  },
];

const journalSpreads = [
  {
    src: "/images/journal-sample.webp",
    label: "Version Six Cover",
    alt: "2026 Version Six BeFulfilled Journal Week 1 Sample cover",
  },
  {
    src: "/images/journal-sample-week.webp",
    label: "Plan Your Week",
    alt: "Sunday Plan Your Week spread from the 2026 BeFulfilled Journal",
  },
  {
    src: "/images/journal-sample-morning.webp",
    label: "Plan Your Day",
    alt: "Morning Plan Your Day page from the 2026 BeFulfilled Journal",
  },
  {
    src: "/images/journal-sample-evening.webp",
    label: "Close Your Day",
    alt: "Evening Close Your Day rating and reflection page from the 2026 BeFulfilled Journal",
  },
];

export default function LandingPage() {
  const [activePillar, setActivePillar] = useState<PillarKey | "ALL">("ALL");

  const visibleWeeks =
    activePillar === "ALL"
      ? COURSE_WEEKS
      : COURSE_WEEKS.filter((w) => w.pillar === activePillar);

  const selectedPillarInfo =
    activePillar === "ALL"
      ? null
      : GROWTH_PILLARS.find((p) => p.key === activePillar) ?? null;

  return (
    <Layout dark>
      {/* CINEMATIC MASTERCLASS HERO — BEFULFILLED BLUE */}
      <section className="relative overflow-hidden border-b border-white/10 bg-charcoal">
        <div
          className="bfmc-aura pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 72% 32%, rgba(55,108,190,0.28), transparent 52%), radial-gradient(circle at 18% 78%, rgba(91,148,232,0.14), transparent 46%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-4 sm:py-16 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            <div className="relative mx-auto w-full max-w-[290px] sm:max-w-[360px] lg:order-2 lg:max-w-[440px]">
              <div
                className="pointer-events-none absolute -inset-4 rounded-full opacity-55 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(55,108,190,0.42) 0%, rgba(36,88,166,0.12) 55%, transparent 75%)",
                }}
              />
              <img
                src="/images/tony-portrait.webp"
                alt="Tony Grebmeier, instructor for the BeFulfilled Master Class"
                width={800}
                height={1000}
                className="portrait-vignette relative mx-auto aspect-[4/4.2] w-full object-cover object-top sm:aspect-[4/4.8]"
              />

              <div className="hidden items-center gap-3 rounded-xl border border-bf-blue-bright/30 bg-charcoal-2/92 p-2.5 shadow-2xl shadow-bf-blue/20 backdrop-blur-md sm:absolute sm:bottom-5 sm:left-0 sm:flex">
                <img
                  src="/images/journal-sample.webp"
                  alt="New 2026 BeFulfilled Journal Week 1 Sample cover"
                  width={48}
                  height={62}
                  className="h-14 w-11 rounded border border-white/15 object-cover"
                />
                <div className="pr-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">
                    New 2026 Sample Included
                  </p>
                  <p className="text-xs font-medium text-cream">
                    Week{" "}1 Journal &amp; Worksheet PDFs
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 -mt-8 text-center sm:mt-0 lg:order-1 lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-bf-blue-bright">
                Tony Grebmeier
              </p>
              <h1 className="mt-2 font-serif text-[2.65rem] leading-[1.0] tracking-tight text-cream sm:text-6xl lg:text-[4.35rem]">
                Teaches{" "}
                <span className="italic text-bf-blue-bright">
                  BeFulfilled Master Class
                </span>
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-base text-cream/82 sm:text-lg lg:mx-0">
                Stop running your life on autopilot and build a daily practice of clarity, accountability, and real fulfillment across the six G.R.O.W.T.H. pillars.
              </p>

              <div className="mt-5 flex flex-col items-center gap-y-1 text-xs font-medium tracking-[0.05em] text-bf-ice/80 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-2.5 sm:text-sm lg:justify-start">
                <span className="whitespace-nowrap">
                  6 G.R.O.W.T.H. Pillars{" "}
                  <span className="px-1 text-bf-blue-bright">·</span> 12 Video Lessons
                </span>
                <span className="hidden text-bf-blue-bright sm:inline">·</span>
                <span className="whitespace-nowrap">
                  Self-Paced <span className="px-1 text-bf-blue-bright">·</span> 2026 Journal Sample
                </span>
              </div>

              <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <a
                  href="#enroll"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-8 text-sm font-semibold tracking-[0.04em] text-white shadow-lg shadow-bf-blue/30 transition hover:bg-bf-blue-hover sm:w-auto"
                >
                  Start Class Free
                </a>
                <a
                  href="#why"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full border border-bf-blue-bright/35 px-7 text-sm font-medium text-cream/90 transition hover:border-bf-blue-bright hover:bg-bf-blue/10 hover:text-cream sm:w-auto"
                >
                  Why Take This Class
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE GUT PUNCH + FEATURES & BENEFITS */}
      <section id="why" className="relative border-b border-white/10 bg-charcoal-2/65 py-16 sm:py-22">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-45"
          style={{
            background:
              "radial-gradient(ellipse 65% 90% at 50% 0%, rgba(55,108,190,0.22), transparent 72%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-5">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
                Why Take This Class
              </p>
              <h2 className="mt-2 font-serif text-4xl leading-[1.08] text-cream sm:text-5xl">
                You can check every box on your calendar and still feel empty at the end of the day
              </h2>
            </div>
            <div className="space-y-4 text-sm leading-7 text-cream/80 sm:text-base">
              <p>
                From the outside, you look capable, reliable, and put together. Inside, it is exhausting to wake up on autopilot, react to everyone else&apos;s urgencies all day, carry work home to the dinner table, and wonder why pushing harder never actually feels like fulfillment.
              </p>
              <p>
                More willpower and longer to-do lists will not fix a life that has drifted off course. The BeFulfilled Master Class gives you a simple, repeatable daily and weekly operating system rooted in the six G.R.O.W.T.H. pillars so you can cut what drains you, show up fully for the people you love, and follow through on what matters most.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {benefits.map((item) => (
              <div
                key={item.title}
                className="bfmc-card rounded-2xl border border-bf-blue-bright/20 bg-charcoal/90 p-6 sm:p-7"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                  {item.eyebrow}
                </p>
                <h3 className="mt-2 font-serif text-2xl text-cream sm:text-[1.7rem]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-cream/75">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE 6 G.R.O.W.T.H. PILLARS + 12 WEEKLY LESSONS */}
      <section id="curriculum" className="relative border-b border-white/10 bg-charcoal py-16 sm:py-20">
        <div className="relative mx-auto max-w-6xl px-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
                The G.R.O.W.T.H. Framework
              </p>
              <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
                Twelve weekly lessons unlocked at your own pace
              </h2>
            </div>
            <p className="text-sm text-bf-ice/70">
              12 videos · 43 minutes total · All unlocked immediately
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter lessons by G.R.O.W.T.H. pillar"
            className="mt-8 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activePillar === "ALL"}
              onClick={() => setActivePillar("ALL")}
              className={
                "rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition " +
                (activePillar === "ALL"
                  ? "bg-bf-blue text-white shadow-md shadow-bf-blue/30"
                  : "border border-white/15 bg-charcoal-2 text-cream/75 hover:border-bf-blue-bright/50 hover:text-cream")
              }
            >
              All 12 Weeks
            </button>
            {GROWTH_PILLARS.map((pillar) => {
              const active = activePillar === pillar.key;
              return (
                <button
                  key={pillar.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActivePillar(pillar.key)}
                  className={
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition " +
                    (active
                      ? "bg-bf-blue text-white shadow-md shadow-bf-blue/30"
                      : "border border-white/15 bg-charcoal-2 text-cream/75 hover:border-bf-blue-bright/50 hover:text-cream")
                  }
                >
                  <span className={active ? "text-bf-ice" : "text-bf-blue-bright"}>
                    {pillar.letter}
                  </span>
                  <span>{pillar.name}</span>
                </button>
              );
            })}
          </div>

          {selectedPillarInfo && (
            <div className="mt-5 rounded-2xl border border-bf-blue-bright/30 bg-bf-blue/10 px-5 py-4 text-sm text-bf-ice">
              <span className="font-semibold text-white">
                {selectedPillarInfo.letter} — {selectedPillarInfo.name}:
              </span>{" "}
              {selectedPillarInfo.tagline}
            </div>
          )}

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleWeeks.map((lesson) => (
              <a
                key={lesson.id}
                href="#enroll"
                className="bfmc-card group overflow-hidden rounded-2xl border border-white/10 bg-charcoal-2"
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <img
                    src={lesson.image}
                    alt={`Tony Grebmeier teaching Week ${lesson.week}: ${lesson.title}`}
                    width={960}
                    height={540}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent" />
                  <span className="absolute left-3.5 top-3 rounded-full border border-bf-blue-bright/40 bg-charcoal/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-bf-ice backdrop-blur-sm">
                    {lesson.pillar} · {lesson.pillarName}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded bg-charcoal/85 px-2 py-0.5 text-[11px] font-medium text-cream/90 backdrop-blur-sm">
                    {lesson.duration}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-charcoal/65 text-white backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:border-bf-blue-bright group-hover:bg-bf-blue">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-4 w-4" aria-hidden="true">
                        <path d="M8 5.14v14l11-7-11-7z" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">
                    Week{" "}{lesson.week}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl leading-snug text-cream">
                    {lesson.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-cream/70">{lesson.summary}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* NEW 2026 VERSION SIX WEEK 1 JOURNAL SAMPLE & PRINTABLE RESOURCES */}
      <section className="border-b border-white/10 bg-charcoal-2/60 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
              New 2026 Printable Companion Resources
            </p>
            <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
              Try a full week of the new Version Six BeFulfilled Journal
            </h2>
            <p className="mt-3 text-sm leading-6 text-cream/75 sm:text-base">
              Inside your course dashboard, you get immediate printable PDF access to a brand-new 16-page Week{" "}1 sample from the 200-page Version Six BeFulfilled Journal (90-day path) plus Tony&apos;s Week{" "}1 Assignment Worksheet.
            </p>
          </div>

          {/* 4-Spread Preview Gallery of the 2026 Journal Sample */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {journalSpreads.map((spread) => (
              <a
                key={spread.label}
                href="#enroll"
                className="bfmc-card group overflow-hidden rounded-2xl border border-white/10 bg-charcoal p-3 text-center"
              >
                <img
                  src={spread.src}
                  alt={spread.alt}
                  width={360}
                  height={466}
                  loading="lazy"
                  className="aspect-[8.5/11] w-full rounded-lg border border-white/10 object-cover shadow-md transition duration-300 group-hover:scale-[1.02]"
                />
                <p className="mt-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bf-ice">
                  {spread.label}
                </p>
              </a>
            ))}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {COURSE_RESOURCES.map((res) => (
              <div
                key={res.id}
                className="bfmc-card flex flex-col gap-5 rounded-2xl border border-white/10 bg-charcoal-2 p-5 sm:flex-row sm:items-center"
              >
                <img
                  src={res.previewImage}
                  alt={`Preview of ${res.title}`}
                  width={220}
                  height={285}
                  loading="lazy"
                  className="h-40 w-32 shrink-0 self-center rounded-lg border border-white/15 object-cover shadow-lg sm:self-auto"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">
                    {res.subtitle}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-cream">{res.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-cream/72">{res.description}</p>
                  <a
                    href="#enroll"
                    className="mt-4 inline-flex items-center text-xs font-semibold uppercase tracking-[0.14em] text-bf-blue-bright transition hover:text-bf-ice"
                  >
                    Unlock inside the class →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTRUCTOR BIO */}
      <section className="border-b border-white/10 bg-charcoal py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="mx-auto w-full max-w-[320px]">
            <img
              src="/images/tony-portrait.webp"
              alt="Tony Grebmeier"
              width={640}
              height={800}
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
      <section id="enroll" className="relative border-b border-white/10 bg-charcoal-2/70 py-16 sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(55,108,190,0.22), transparent 60%)",
          }}
        />
        <div className="relative mx-auto max-w-2xl px-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue-bright">
            Instant Self-Paced Access
          </p>
          <h2 className="mt-2 font-serif text-4xl text-cream sm:text-5xl">
            Begin the BeFulfilled Master Class today
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-cream/75 sm:text-base">
            Enter your name and email below to receive your confirmation link and unlock all twelve weekly video lessons plus the new 2026 Week{" "}1 BeFulfilled Journal Sample right away.
          </p>
          <div className="mt-8 rounded-3xl border border-bf-blue-bright/30 bg-charcoal/95 p-6 shadow-2xl shadow-bf-blue/15 sm:p-9">
            <EnrollForm />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-charcoal py-16 sm:py-20">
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
