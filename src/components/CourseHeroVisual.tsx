import { useEffect, useState } from "react";
import { COURSE_WEEKS, GROWTH_PILLARS } from "../../shared/course";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export default function CourseHeroVisual() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % COURSE_WEEKS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const featured = COURSE_WEEKS[activeIndex] ?? COURSE_WEEKS[0];
  const stack = [0, 1, 2].map(
    (offset) => COURSE_WEEKS[(activeIndex + offset) % COURSE_WEEKS.length],
  );

  return (
    <div className="bfmc-course-hero" aria-label="Master Class lessons and G.R.O.W.T.H. pillars">
      <div className="bfmc-course-hero-stack">
        {stack.map((lesson, index) => (
          <figure
            key={`${lesson.id}-${index}`}
            className={`bfmc-course-hero-card bfmc-course-hero-card-${index}`}
          >
            <img
              src={lesson.image}
              alt=""
              width={960}
              height={540}
              decoding="async"
            />
            {index === 0 && (
              <figcaption>
                <span>Week {lesson.week}</span>
                <strong>{lesson.title}</strong>
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      <ol className="bfmc-course-hero-pillars">
        {GROWTH_PILLARS.map((pillar) => {
          const active = featured.pillar === pillar.key;
          return (
            <li key={pillar.key} className={active ? "is-active" : undefined}>
              <span>{pillar.letter}</span>
              <em>{pillar.name}</em>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
