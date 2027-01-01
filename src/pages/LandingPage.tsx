import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import HeroOfferVisual from "../components/HeroOfferVisual";
import Layout from "../components/Layout";
import LessonVideo from "../components/LessonVideo";
import Reveal from "../components/Reveal";
import WeekCarousel from "../components/WeekCarousel";
import { fetchCourseSession, type CourseSession } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { COURSE_WEEKS, GROWTH_PILLARS, type WeekLesson } from "../../shared/course";

const heroBenefits = [
  "Learn from Tony in short videos, about 90 seconds to 9 minutes each.",
  "Take one clear idea each week and actually use it.",
  "Build on six pillars that steady how you live and work.",
  "Go at your own pace, with your progress saved along the way.",
  "Pair it with your BeFulfilled Journal, now half off for you.",
];

const pillarCopy: Record<string, string> = {
  G: "Notice what's already good, and let it change how you show up.",
  R: "Be honest about where you are so you can move forward from there.",
  O: "Make room for ideas that stretch you.",
  W: "Say yes to the work that growth asks of you.",
  T: "Learn from people, setbacks and your own mistakes.",
  H: "Keep your word with others and with yourself.",
};

function OfferCta({ enrolled, label }: { enrolled: boolean; label: string }) {
  if (enrolled) {
    return (
      <Link to="/course" className="bfmc-btn w-full sm:w-auto">
        Continue Your Class
      </Link>
    );
  }
  return (
    <a href="#enroll" className="bfmc-btn bfmc-btn-lg w-full sm:w-auto">
      {label}
    </a>
  );
}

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
      <section className="bfmc-hero">
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
          <div className="bfmc-hero-copy w-full max-w-xl text-left">
            <p className="bfmc-gift-badge">Join free and get the BeFulfilled Journal at 50% off</p>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-bf-blue">
              FREE MASTER CLASS WITH TONY GREBMEIER
            </p>
            <h1 className="mt-3 font-heading text-[2.35rem] leading-[1.02] text-ink sm:text-5xl lg:text-[3.7rem]">
              GROW INTO THE PERSON YOU KEEP PICTURING
            </h1>
            <p className="mt-4 max-w-lg text-[1.05rem] leading-relaxed text-muted sm:text-lg">
              Twelve short videos, six pillars that matter, and a simple way to put each one into practice. It's free, it takes 43 minutes total, and you can start today.
            </p>

            <div className="bfmc-value-row mt-5">
              <img
                className="bfmc-value-cover"
                src="/images/journal-cover.webp"
                alt="The BeFulfilled Journal"
                width={720}
                height={1050}
              />
              <p className="bfmc-value-stack">
                BeFulfilled Journal <s>$30</s>{" "}
                <span className="bfmc-value-price">
                  <strong>$15</strong> when you join
                </span>
              </p>
            </div>

            <div className="mt-6">
              <OfferCta enrolled={enrolled} label="Join the Master Class Free" />
            </div>

            <ul className="mt-6 max-w-lg space-y-2 text-sm leading-6 text-ink">
              {heroBenefits.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bf-blue" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <HeroOfferVisual />
        </div>
      </section>

      <section id="what-you-get" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              What you'll get
            </p>
            <h2 className="mt-2 max-w-3xl font-heading text-3xl text-ink sm:text-4xl">
              Everything you need to start growing on purpose, in one free class.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              Twelve lessons with Tony Grebmeier, 43 minutes in all. Each one is short enough to watch over morning coffee and gives you something real to try before the next one.
            </p>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {COURSE_WEEKS.map((lesson, index) => (
              <Reveal key={lesson.id} delayMs={(index % 4) * 60}>
                <figure className="bfmc-lesson-tile">
                  <img
                    src={lesson.image}
                    alt={`Tony Grebmeier teaching Week ${lesson.week}: ${lesson.title}`}
                    width={960}
                    height={540}
                    loading="lazy"
                  />
                  <figcaption>
                    <span>Week {lesson.week}</span>
                    <strong>{lesson.title}</strong>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GROWTH_PILLARS.map((pillar, index) => (
              <Reveal key={pillar.key} delayMs={index * 50}>
                <p className="font-heading text-2xl text-bf-blue">{pillar.letter}</p>
                <h3 className="mt-1 font-heading text-xl text-ink">{pillar.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{pillarCopy[pillar.key]}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-10">
            <OfferCta enrolled={enrolled} label="Join the Master Class Free" />
          </div>
        </div>
      </section>

      <section id="curriculum" className="relative overflow-hidden bg-cool py-12 sm:py-16">
        <div className="relative mx-auto min-w-0 max-w-6xl px-5">
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
                  The 12-Week Class
                </p>
                <h2 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">
                  Twelve weekly video lessons
                </h2>
              </div>
              <p className="text-sm text-muted">
                {enrolled
                  ? "Swipe or use the arrows to choose any week."
                  : "Confirm your email to open every week."}
              </p>
            </div>
          </Reveal>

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
                  <h3 className="mt-1 font-heading text-2xl text-ink sm:text-3xl">
                    {selectedWeek.title}
                  </h3>
                </div>
                <Link
                  to="/course"
                  className="text-sm font-medium text-bf-blue underline-offset-4 hover:underline"
                >
                  Open your class dashboard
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

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <img
              src="/images/tony-grebmeier-studio.webp"
              alt="Tony Grebmeier, instructor of the BeFulfilled Master Class"
              width={1600}
              height={1066}
              loading="lazy"
              className="mx-auto block h-auto w-full max-w-[560px]"
            />
          </Reveal>
          <Reveal delayMs={80} className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Your Instructor
            </p>
            <h2 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">
              Meet Tony Grebmeier
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-muted sm:text-base">
              <p>
                Tony knows firsthand what it feels like to build a big life and still feel stretched thin. He started ShipOffers in his garage in 2001 while raising a young family and spent the next 25 years as CEO growing it into a 12x Inc. 5000 company. Along the way, he learned the hard way that being busy is not the same as being fulfilled, and that the wrong habits and commitments will quietly drain your energy if you do not protect it.
              </p>
              <p>
                That is why he teaches. After years of coaching entrepreneurs, creating the BeFulfilled Journal, and sitting down with hundreds of guests on his podcast to talk honestly about what actually works in life and business, Tony shares the exact tools he uses himself. A decade in Northern California radio taught him to skip the fluff and speak to one person at a time, so everything in this class is plain, practical, and built to help you make real changes starting today.
              </p>
            </div>
            <p className="mt-6 text-xs leading-relaxed tracking-[0.02em] text-muted sm:text-sm">
              Co-Founder &amp; Co-Chair, ShipOffers · Creator of the BeFulfilled Journal · Host of The Real Stories Behind Success
            </p>
          </Reveal>
        </div>
      </section>

      <section id="enroll" className="relative scroll-mt-16 bg-cool py-14 sm:py-20">
        <div className="relative mx-auto grid max-w-6xl items-start gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
              Start Free
            </p>
            <h2 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">
              {enrolled ? "You are already in" : "Join the Master Class Free"}
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              {enrolled
                ? "You are already enrolled, so you can head straight to your class dashboard."
                : "Join free today and your welcome email brings your code for 50% off the BeFulfilled Journal. That's $15 instead of $30 for the journal that goes hand in hand with the class."}
            </p>
            {!enrolled && (
              <p className="mt-3 text-sm font-medium text-ink">
                Sign up free and get the BeFulfilled Journal for $15, half off.
              </p>
            )}
            <img
              src="/images/journal-cover.webp"
              alt="The BeFulfilled Journal"
              width={720}
              height={1050}
              className="mt-6 h-auto w-36"
            />
          </div>
          <div className="text-left">
            {enrolled ? (
              <Link to="/course" className="bfmc-btn w-full sm:w-auto">
                Continue Your Class
              </Link>
            ) : (
              <EnrollForm />
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bf-blue">
            Common Questions
          </p>
          <h2 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">
            Frequently asked questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
          <div className="mt-10">
            <OfferCta enrolled={enrolled} label="Join the Master Class Free" />
          </div>
        </div>
      </section>
    </Layout>
  );
}
