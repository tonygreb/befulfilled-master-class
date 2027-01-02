import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EnrollForm from "../components/EnrollForm";
import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import Reveal from "../components/Reveal";
import WeekCarousel from "../components/WeekCarousel";
import { fetchCourseSession, type CourseSession } from "../lib/api";
import { FAQ_ITEMS } from "../lib/faq";

const pillars = [
  { letter: "G", weeks: "Weeks 1 to 2", name: "Grateful", desc: "Anchor your mornings and spot daily blind spots before they run your week." },
  { letter: "R", weeks: "Weeks 3 to 4", name: "Real", desc: "Move from casual interest into real commitment and mental clarity." },
  { letter: "O", weeks: "Weeks 5 to 6", name: "Open-Minded", desc: "Drop old emotional weight and rewrite the inner stories shaping your days." },
  { letter: "W", weeks: "Weeks 7 to 8", name: "Willingness", desc: "Cut hidden drainers, protect your energy, and take full accountability." },
  { letter: "T", weeks: "Weeks 9 to 10", name: "Teachable", desc: "Reframe your history with goals and reconnect with the life you truly want." },
  { letter: "H", weeks: "Weeks 11 to 12", name: "Honesty", desc: "Keep what works, release what does not, and step forward with grounded joy." },
];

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

  function goStart() {
    document.getElementById("start")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      document.getElementById("enroll-email")?.focus({ preventScroll: true });
    }, 650);
  }

  return (
    <Layout signedIn={enrolled}>
      <section className="v3-hero">
        <div className="v3-hero-grid">
          <div>
            <div className="v3-eyebrow">100% FREE &nbsp;&bull;&nbsp; SELF-PACED &nbsp;&bull;&nbsp; 12 WEEKS</div>
            <h1>
              STOP RUNNING ON AUTOPILOT.
              <br />
              <span>START LIVING FULFILLED.</span>
            </h1>
            <p className="v3-hero-sub">
              Twelve short videos built on the six G.R.O.W.T.H. pillars. 43 minutes total, self-paced, and completely free.
            </p>
            {enrolled ? (
              <Link to="/course" className="v3-cta v3-press">
                CONTINUE YOUR CLASS
              </Link>
            ) : (
              <a href="#start" className="v3-cta v3-press">
                START THE FREE CLASS
              </a>
            )}
            <div className="v3-cta-meta">NO CREDIT CARD &nbsp;&bull;&nbsp; WEEK 1 WORKSHEET &amp; JOURNAL SAMPLE INCLUDED</div>
          </div>
          <div className="v3-hero-visual">
            <div className="v3-hero-frame v3-lift">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/images/v3/journal-ranch-720.avif 720w, /images/v3/journal-ranch-1080.avif 1080w, /images/v3/journal-ranch-1600.avif 1600w"
                  sizes="(max-width: 768px) 92vw, 520px"
                />
                <img
                  src="/images/v3/journal-ranch-1080.webp"
                  srcSet="/images/v3/journal-ranch-720.webp 720w, /images/v3/journal-ranch-1080.webp 1080w, /images/v3/journal-ranch-1600.webp 1600w"
                  sizes="(max-width: 768px) 92vw, 520px"
                  alt="The BeFulfilled Journal closed on a Colorado ranch-house table at a winter sunrise"
                  width={1600}
                  height={1200}
                />
              </picture>
            </div>
            <div className="v3-hero-badge">
              <span>12 SHORT VIDEOS</span> &nbsp;&bull;&nbsp; 43 MIN TOTAL
            </div>
          </div>
        </div>
      </section>

      <section className="v3-growth">
        <div className="v3-wrap">
          <Reveal>
            <div className="v3-sec-eyebrow">12 WEEKS &nbsp;&bull;&nbsp; 2 WEEKS PER PILLAR</div>
            <h2 className="v3-sec-title">BUILT ON G.R.O.W.T.H.</h2>
            <p className="v3-sec-sub">Six practical pillars that turn busy weeks into a life you actually feel good living.</p>
          </Reveal>
          <div className="v3-growth-grid">
            {pillars.map((pillar, index) => (
              <Reveal key={pillar.letter} delayMs={index * 60}>
                <article className="v3-pillar v3-lift">
                  <div className="v3-pillar-head">
                    <span className="v3-pillar-letter">{pillar.letter}</span>
                    <span className="v3-pillar-weeks">{pillar.weeks}</span>
                  </div>
                  <h3>{pillar.name}</h3>
                  <p>{pillar.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="v3-stats">
        <div className="v3-wrap">
          <Reveal>
            <div className="v3-sec-eyebrow">BUILT FOR REAL SCHEDULES</div>
            <h2 className="v3-sec-title">SHORT LESSONS. REAL SHIFT.</h2>
          </Reveal>
          <div className="v3-stats-grid">
            <Reveal>
              <article className="v3-stat v3-lift">
                <strong>100% FREE</strong>
                <span>Every video, weekly check-in email, and Week 1 printable included.</span>
              </article>
            </Reveal>
            <Reveal delayMs={70}>
              <article className="v3-stat v3-lift">
                <strong>43 MIN</strong>
                <span>Total video time across all 12 weeks. Most lessons run 2 to 4 minutes.</span>
              </article>
            </Reveal>
            <Reveal delayMs={140}>
              <article className="v3-stat v3-lift">
                <strong>12 WEEKS</strong>
                <span>Self-paced so you can watch one a week or move on your own schedule.</span>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="v3-shift">
        <div className="v3-wrap">
          <Reveal>
            <div className="v3-sec-eyebrow">THE SHIFT</div>
            <h2 className="v3-sec-title">FROM AUTOPILOT TO FULFILLED.</h2>
          </Reveal>
          <Reveal>
            <div className="v3-shift-frame v3-lift">
              <picture>
                <source
                  media="(max-width: 768px)"
                  type="image/avif"
                  srcSet="/images/v3/tony-shift-phone-800.avif 800w, /images/v3/tony-shift-phone-1200.avif 1200w"
                  sizes="92vw"
                />
                <source
                  media="(max-width: 768px)"
                  type="image/webp"
                  srcSet="/images/v3/tony-shift-phone-800.webp 800w, /images/v3/tony-shift-phone-1200.webp 1200w"
                  sizes="92vw"
                />
                <source
                  type="image/avif"
                  srcSet="/images/v3/tony-shift-800.avif 800w, /images/v3/tony-shift-1200.avif 1200w, /images/v3/tony-shift-1800.avif 1800w"
                  sizes="(max-width: 768px) 92vw, 1080px"
                />
                <img
                  src="/images/v3/tony-shift-1200.webp"
                  srcSet="/images/v3/tony-shift-800.webp 800w, /images/v3/tony-shift-1200.webp 1200w, /images/v3/tony-shift-1800.webp 1800w"
                  sizes="(max-width: 768px) 92vw, 1080px"
                  alt="Tony Grebmeier in two real lesson frames from the BeFulfilled Master Class"
                  width={1800}
                  height={900}
                />
              </picture>
              <span className="v3-shift-label v3-shift-before">Before: Autopilot</span>
              <span className="v3-shift-label v3-shift-after">After: Present</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="v3-tools">
        <div className="v3-tools-grid">
          <Reveal>
            <div className="v3-spread v3-lift">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/images/v3/journal-spread-720.avif 720w, /images/v3/journal-spread-1100.avif 1100w, /images/v3/journal-spread-1600.avif 1600w"
                  sizes="(max-width: 768px) 92vw, 520px"
                />
                <img
                  src="/images/v3/journal-spread-1100.webp"
                  srcSet="/images/v3/journal-spread-720.webp 720w, /images/v3/journal-spread-1100.webp 1100w, /images/v3/journal-spread-1600.webp 1600w"
                  sizes="(max-width: 768px) 92vw, 520px"
                  alt="BeFulfilled Journal open weekly spread"
                  width={1600}
                  height={1194}
                />
              </picture>
            </div>
          </Reveal>
          <Reveal delayMs={80}>
            <div className="v3-tools-copy">
              <div className="v3-sec-eyebrow">INCLUDED FREE ON DAY ONE</div>
              <h2>START TODAY WITHOUT BUYING A THING.</h2>
              <p>
                Your free signup includes the Week 1 Assignment Worksheet PDF and the BeFulfilled Journal Week 1 Sample PDF so you can put the first lesson into action right away.
              </p>
              <div className="v3-tool-pills">
                <span className="v3-tool-pill">WEEK 1 WORKSHEET PDF</span>
                <span className="v3-tool-pill">WEEK 1 JOURNAL SAMPLE PDF</span>
                <span className="v3-tool-pill">WEEKLY CHECK-IN EMAILS</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="curriculum" className="v3-lessons">
        <div className="v3-wrap">
          <Reveal>
            <div className="v3-sec-eyebrow">THE 12 LESSONS</div>
            <h2>TWELVE WEEKS. TWELVE SHORT VIDEOS.</h2>
            <p>{enrolled ? "Choose any week and start watching." : "Confirm your email to open every week."}</p>
          </Reveal>
          <WeekCarousel
            locked={!enrolled}
            activeWeek={null}
            completedWeeks={session?.completedWeeks ?? []}
            onSelect={() => navigate("/course")}
            onLockedSelect={goStart}
          />
        </div>
      </section>

      <section className="v3-final" id="start">
        <div className="v3-wrap">
          <Reveal>
            <h2>TWELVE WEEKS. ZERO COST.</h2>
            <p>Start with Week 1 in two minutes and build a life that feels as good as it looks.</p>
          </Reveal>
          <div className="v3-signup" id="enroll">
            {enrolled ? (
              <Link to="/course" className="v3-signup-submit v3-press">
                CONTINUE YOUR CLASS
              </Link>
            ) : (
              <EnrollForm submitLabel="START THE FREE CLASS" />
            )}
          </div>
          <div className="v3-final-micro">100% FREE &nbsp;&bull;&nbsp; SELF-PACED &nbsp;&bull;&nbsp; NO CREDIT CARD REQUIRED</div>
        </div>
      </section>

      <section className="v3-faq">
        <div className="v3-wrap">
          <Reveal>
            <div className="v3-sec-eyebrow">COMMON QUESTIONS</div>
            <h2>FREQUENTLY ASKED QUESTIONS</h2>
          </Reveal>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>
    </Layout>
  );
}
