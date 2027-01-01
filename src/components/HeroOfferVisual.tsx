import { useEffect, useState } from "react";
import { COURSE_WEEKS } from "../../shared/course";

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

export default function HeroOfferVisual() {
  const reducedMotion = usePrefersReducedMotion();
  const [phone, setPhone] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia("(max-width: 767px)").matches,
  );
  const lesson = COURSE_WEEKS[0];

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const onChange = () => setPhone(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="bfmc-offer-visual">
      <div className="bfmc-offer-journal">
        {reducedMotion ? (
          <img
            src="/images/hero-journal-poster.webp"
            alt="The BeFulfilled Journal open beside a cup of coffee"
            width={1600}
            height={935}
          />
        ) : (
          <video
            key={phone ? "phone" : "desktop"}
            className="bfmc-offer-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/hero-journal-poster.webp"
            aria-label="The BeFulfilled Journal, the welcome gift with the Master Class"
          >
            <source
              src={phone ? "/videos/hero-journal-loop-mobile.mp4" : "/videos/hero-journal-loop.mp4"}
              type="video/mp4"
            />
          </video>
        )}
        <img
          className="bfmc-offer-cover"
          src="/images/journal-cover.webp"
          alt=""
          width={720}
          height={1050}
        />
      </div>

      <figure className="bfmc-offer-class">
        <img
          src={lesson.image}
          alt="Tony Grebmeier teaching Week 1 of the BeFulfilled Master Class"
          width={960}
          height={540}
        />
        <figcaption>
          <span>The class</span>
          <strong>Week 1 with Tony</strong>
        </figcaption>
      </figure>
    </div>
  );
}
