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
      {/* BEFULFILLED BLUE SHOWCASE HERO — NO PORTRAIT */}
      <section className="bfmc-hero relative overflow-hidden border-b border-white/10 bg-charcoal">
        <div className="bfmc-hero-art pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bfmc-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bfmc-hero-glow bfmc-aura pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bfmc-hero-beam pointer-events-none absolute inset-x-0 top-0 h-px" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-10 pt-6 sm:pt-12 lg:gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-16 lg:pt-14">
          <div className="relative z-10 text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-bf-blue-bright/35 bg-bf-blue/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bf-ice">
              <span className="h-1.5 w-1.5 rounded-full bg-bf-blue-bright shadow-[0_0_10px_#5B94E8]" aria-hidden="true" />
              BeFulfilled Master Class
            </p>
            <h1 className="mt-4 font-serif text-[2.85rem] leading-[0.98] tracking-tight text-cream sm:text-6xl lg:text-[4.6rem]">
              Build a life you are{" "}
              <span className="bfmc-hero-accent italic">proud to live</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-relaxed text-cream/84 sm:text-lg lg:mx-0">
              Twelve short video lessons walk you through the six G.R.O.W.T.H. pillars so gratitude, honesty, and daily follow-through become the way you actually live.
            </p>

            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a
                href="#enroll"
                className="bfmc-hero-cta inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-8 text-sm font-semibold tracking-[0.06em] text-white sm:w-auto"
              >
                Start Class Free
              </a>
              <a
                href="#why"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-bf-blue-bright/40 bg-white/[0.02] px-7 text-sm font-medium text-cream/92 transition hover:border-bf-blue-bright hover:bg-bf-blue/15 sm:w-auto"
              >
                Why Take This Class
              </a>
            </div>

            <ul className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:mt-6 lg:justify-start">
              {["12 Weeks", "12 Video Lessons", "2026 Week 1 Journal Sample", "Self-Paced"].map((stat) => (
                <li
                  key={stat}
                  className="rounded-full border border-bf-blue-bright/25 bg-charcoal-2/70 px-3 py-1 text-[11px] font-medium tracking-[0.04em] text-bf-ice/90"
                >
                  {stat}
                </li>
              ))}
            </ul>
          </div>

          <div className="bfmc-stage relative mx-auto w-full max-w-[440px] pr-7 sm:pr-0 lg:max-w-none" aria-label="BeFulfilled Master Class showcase">
            <div className="bfmc-stage-halo pointer-events-none absolute left-1/2 top-[46%] h-[90%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden="true" />

            {/* Mobile: journal beside the six pillars so the showcase sits near the fold */}
            <div className="relative grid grid-cols-[132px_1fr] items-center gap-3 sm:hidden">
              <div className="relative flex h-[196px] items-end justify-center">
                <div className="bfmc-book-back pointer-events-none absolute bottom-1 h-[168px] w-[112px] rounded-[8px]" aria-hidden="true" />
                <img
                  src="/images/journal-cover-v6.webp"
                  alt="Version Six BeFulfilled Journal cover"
                  width={560}
                  height={824}
                  className="bfmc-book relative z-10 h-[184px] w-auto rounded-[6px]"
                />
              </div>
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                  The G.R.O.W.T.H. Roadmap
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {GROWTH_PILLARS.map((pillar) => (
                    <a
                      key={pillar.key}
                      href="#curriculum"
                      onClick={() => setActivePillar(pillar.key)}
                      className="bfmc-pillar flex items-center gap-2 rounded-xl border border-bf-blue-bright/30 bg-[#0d1422]/82 px-2 py-2 backdrop-blur-md"
                    >
                      <span className="font-serif text-lg leading-none text-bf-blue-bright">{pillar.letter}</span>
                      <span className="text-[10px] font-medium leading-tight text-bf-ice/90">{pillar.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative hidden sm:block">
              <div className="bfmc-stage-ring pointer-events-none absolute left-1/2 top-[46%] h-[86%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden="true" />
              <div className="relative mx-auto flex h-[430px] w-full items-end justify-center lg:h-[520px]">
                <div className="bfmc-book-back pointer-events-none absolute bottom-8 h-[320px] w-[216px] rounded-[10px] lg:h-[390px] lg:w-[262px]" aria-hidden="true" />
                <img
                  src="/images/journal-cover-v6.webp"
                  alt="Version Six BeFulfilled Journal cover"
                  width={560}
                  height={824}
                  className="bfmc-book relative z-10 h-[340px] w-auto rounded-[8px] lg:h-[414px]"
                />

                <div className="bfmc-float-card bfmc-float-a absolute left-0 top-8 z-20 w-[156px] rounded-2xl border border-bf-blue-bright/30 bg-[#0d1422]/88 p-3 text-left shadow-2xl backdrop-blur-md lg:left-2 lg:top-10 lg:w-[168px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">Included</p>
                  <p className="mt-1 font-serif text-lg leading-tight text-cream">2026 Week 1 Journal Sample</p>
                </div>

                <div className="bfmc-float-card bfmc-float-b absolute right-0 top-20 z-20 w-[150px] rounded-2xl border border-bf-blue-bright/30 bg-[#0d1422]/90 p-3 text-left shadow-2xl backdrop-blur-md lg:right-1 lg:w-[164px]">
                  <p className="font-serif text-3xl leading-none text-cream">12</p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-bf-ice/85">Video lessons, all unlocked</p>
                </div>

                <div className="bfmc-float-card bfmc-float-c absolute bottom-16 left-0 z-20 w-[156px] rounded-2xl border border-bf-blue-bright/30 bg-[#0d1422]/90 p-3 text-left shadow-2xl backdrop-blur-md lg:left-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bf-blue-bright">Self-paced</p>
                  <p className="mt-1 text-sm font-medium leading-snug text-cream">Start any week and move at your pace</p>
                </div>
              </div>

              <div className="relative z-20 -mt-2 grid grid-cols-6 gap-2">
                {GROWTH_PILLARS.map((pillar) => (
                  <a
                    key={pillar.key}
                    href="#curriculum"
                    onClick={() => setActivePillar(pillar.key)}
                    className="bfmc-pillar flex flex-col items-center rounded-xl border border-bf-blue-bright/25 bg-[#0d1422]/80 px-1 py-2 text-center backdrop-blur-md"
                  >
                    <span className="font-serif text-2xl leading-none text-bf-blue-bright">{pillar.letter}</span>
                    <span className="mt-1 text-[10px] font-medium leading-tight text-bf-ice/85">{pillar.name}</span>
                  </a>
                ))}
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
