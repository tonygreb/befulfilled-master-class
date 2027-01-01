import { useEffect, useState } from "react";

function JournalLoop() {
  const [reduced, setReduced] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [phone, setPhone] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia("(max-width: 767px)").matches,
  );

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = window.matchMedia("(max-width: 767px)");
    const onMotion = () => setReduced(motion.matches);
    const onSize = () => setPhone(size.matches);
    motion.addEventListener("change", onMotion);
    size.addEventListener("change", onSize);
    return () => {
      motion.removeEventListener("change", onMotion);
      size.removeEventListener("change", onSize);
    };
  }, []);

  if (reduced) {
    return (
      <img
        className="bfmc-journal-loop"
        src="/images/hero-journal-poster.webp"
        alt="The BeFulfilled Journal open beside a cup of coffee"
        width={1600}
        height={935}
      />
    );
  }

  return (
    <video
      key={phone ? "phone" : "desktop"}
      className="bfmc-journal-loop"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster="/images/hero-journal-poster.webp"
      aria-label="The BeFulfilled Journal"
    >
      <source
        src={phone ? "/videos/hero-journal-loop-mobile.mp4" : "/videos/hero-journal-loop.mp4"}
        type="video/mp4"
      />
    </video>
  );
}
import { Link, useNavigate } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import JournalFlip from "../components/JournalFlip";
import Layout from "../components/Layout";
import PillarIcon from "../components/PillarIcon";
import Reveal from "../components/Reveal";
import WeekCarousel from "../components/WeekCarousel";
import { fetchCourseSession, type CourseSession } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";
import { COURSE_WEEKS, GROWTH_PILLARS } from "../../shared/course";

const pillarCopy: Record<string, string> = {
  G: "Notice what is already good, and let it change the day.",
  R: "Tell the truth about where you are, then move from there.",
  O: "Make room for a better story than the one you keep repeating.",
  W: "Say yes to the work that growth actually asks of you.",
  T: "Let people, setbacks, and your own misses teach you.",
  H: "Keep your word with other people, and with yourself.",
};

const becomeLines = [
  "You start the day on purpose, instead of catching up to it.",
  "You can name what drained you, and what is worth keeping.",
  "You have a simple rhythm for the weeks that used to blur.",
];

function StartCta({ enrolled }: { enrolled: boolean }) {
  if (enrolled) {
    return (
      <Link to="/course" className="bfmc-chunk bfmc-chunk-sun">
        Continue Your Class
      </Link>
    );
  }
  return (
    <a href="#enroll" className="bfmc-chunk bfmc-chunk-sun">
      Start the Class Free
    </a>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<CourseSession | null>(null);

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

  function handleSelect() {
    navigate("/course");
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
      <section className="bfmc-play-hero">
        <div className="bfmc-play-hero-inner">
          <div className="bfmc-play-copy">
            <p className="bfmc-play-kicker">Free Master Class</p>
            <h1>The days blur. Let&apos;s change that.</h1>
            <p className="bfmc-play-lead">
              Twelve short videos. Six pillars. A free class you can start today, in 43 minutes total.
            </p>
          </div>
          <div className="bfmc-play-actions">
            <StartCta enrolled={enrolled} />
          </div>
          <div className="bfmc-play-journal">
            <JournalFlip />
          </div>
        </div>
        <svg className="bfmc-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 48c180 42 360 42 540 12s360-54 540-18 240 42 360 18V90H0Z" fill="#fff8e8" />
        </svg>
      </section>

      <section className="bfmc-story bfmc-story-stuck">
        <div className="bfmc-story-inner">
          <Reveal>
            <p className="bfmc-play-kicker">Stuck</p>
            <h2>A full life, and the weeks still disappear.</h2>
            <p>
              Work, family, plans, and a calendar that fills itself. You get a lot done. Then you look up and the days have blurred together. Busy is not the same as feeling like yourself.
            </p>
          </Reveal>
        </div>
      </section>

      <section id="what-you-get" className="bfmc-story bfmc-story-weeks scroll-mt-20">
        <div className="bfmc-story-inner">
          <Reveal>
            <p className="bfmc-play-kicker">The 12 weeks</p>
            <h2>Twelve short videos. Six pillars. About two weeks each.</h2>
            <p>
              Each lesson runs about 90 seconds to 9 minutes. Watch one, take the idea with you, and come back when you are ready. The whole class is 43 minutes, and it is free.
            </p>
          </Reveal>

          <div className="bfmc-pillar-grid">
            {GROWTH_PILLARS.map((pillar, index) => (
              <Reveal key={pillar.key} delayMs={index * 70} className="bfmc-pillar-card">
                <span className="bfmc-pillar-icon">
                  <PillarIcon pillar={pillar.key} />
                </span>
                <p className="bfmc-pillar-letter">{pillar.letter}</p>
                <h3>{pillar.name}</h3>
                <p>{pillarCopy[pillar.key]}</p>
              </Reveal>
            ))}
          </div>

          <div className="bfmc-week-grid">
            {COURSE_WEEKS.map((lesson, index) => (
              <Reveal key={lesson.id} delayMs={(index % 4) * 50}>
                <article className={`bfmc-type-card bfmc-type-${(index % 3) + 1}`}>
                  <span>Week {lesson.week}</span>
                  <strong>{lesson.title}</strong>
                  <em>
                    <PillarIcon pillar={lesson.pillar} />
                    {lesson.pillarName}
                  </em>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="curriculum" className="bfmc-story bfmc-story-carousel scroll-mt-20">
        <div className="bfmc-story-inner">
          <Reveal>
            <p className="bfmc-play-kicker">Pick a week</p>
            <h2>Start anywhere once you are in.</h2>
            <p>
              {enrolled
                ? "Open your class and choose any week."
                : "Confirm your email to open every week."}
            </p>
          </Reveal>
          <div className="mt-8 min-w-0">
            <WeekCarousel
              illustrated
              locked={!enrolled}
              activeWeek={null}
              completedWeeks={session?.completedWeeks ?? []}
              onSelect={handleSelect}
              onLockedSelect={handleLocked}
            />
          </div>
        </div>
      </section>

      <section className="bfmc-story bfmc-story-become">
        <svg className="bfmc-wave bfmc-wave-top" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 42c200-36 380-30 560 0s380 48 560 8 220-40 320-8V0H0Z" fill="#376cbe" />
        </svg>
        <div className="bfmc-story-inner">
          <Reveal>
            <p className="bfmc-play-kicker bfmc-play-kicker-light">Who you become</p>
            <h2>Someone who can see the week, and choose it.</h2>
          </Reveal>
          <ul className="bfmc-become-list">
            {becomeLines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <div className="bfmc-become-journal">
            <JournalLoop />
            <div>
              <JournalFlip compact />
              <p>The BeFulfilled Journal can sit beside the class, if you want a paper place for the prompts. Any notebook works too.</p>
            </div>
          </div>
          <div className="bfmc-play-actions">
            <StartCta enrolled={enrolled} />
          </div>
        </div>
      </section>

      <section className="bfmc-story bfmc-instructor-strip">
        <div className="bfmc-story-inner bfmc-instructor-row">
          <img
            src="/images/tony-grebmeier-studio.webp"
            alt="Tony Grebmeier, instructor of the BeFulfilled Master Class"
            width={1600}
            height={1066}
            loading="lazy"
          />
          <div>
            <p className="bfmc-play-kicker">Your instructor</p>
            <h2>Tony Grebmeier</h2>
            <p>
              Tony teaches the class in plain language. He started ShipOffers in his garage and spent 25 years as CEO, growing it into a 12x Inc. 5000 company. He made this class for the stretch between a full calendar and a life that feels like yours.
            </p>
          </div>
        </div>
      </section>

      <section id="enroll" className="bfmc-story bfmc-story-enroll scroll-mt-20">
        <div className="bfmc-story-inner bfmc-enroll-grid">
          <div>
            <p className="bfmc-play-kicker">Start free</p>
            <h2>{enrolled ? "You are already in" : "Join the Master Class free"}</h2>
            <p>
              {enrolled
                ? "You are already enrolled, so you can head straight to your class."
                : "Enter your email, confirm it with one click, and all 12 weeks open. No payment. Go at your own pace."}
            </p>
          </div>
          <div>
            {enrolled ? (
              <Link to="/course" className="bfmc-chunk bfmc-chunk-blue">
                Continue Your Class
              </Link>
            ) : (
              <EnrollForm />
            )}
          </div>
        </div>
      </section>

      <section className="bfmc-story bfmc-story-faq">
        <div className="bfmc-story-inner bfmc-faq-inner">
          <p className="bfmc-play-kicker">Common questions</p>
          <h2>Frequently asked questions</h2>
          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
          <div className="bfmc-play-actions">
            <StartCta enrolled={enrolled} />
          </div>
        </div>
      </section>
    </Layout>
  );
}
