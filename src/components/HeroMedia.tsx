import { useEffect, useMemo, useState } from "react";

export type HeroMediaProps = {
  alt: string;
  /** Optional looping muted autoplay video for desktop. Poster falls back to the still image. */
  videoSrc?: string | null;
  /** Optional looping muted autoplay video for phones. Falls back to videoSrc. */
  videoSrcMobile?: string | null;
};

const DESKTOP_QUERY = "(min-width: 768px)";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia(DESKTOP_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return isDesktop;
}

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

export default function HeroMedia({
  alt,
  videoSrc = null,
  videoSrcMobile = null,
}: HeroMediaProps) {
  const isDesktop = useIsDesktop();
  const reducedMotion = usePrefersReducedMotion();
  const poster = isDesktop ? "/images/hero-desktop.jpg" : "/images/hero-mobile.jpg";
  const activeVideo = useMemo(() => {
    if (reducedMotion) return null;
    if (isDesktop) return videoSrc;
    return videoSrcMobile || videoSrc;
  }, [isDesktop, reducedMotion, videoSrc, videoSrcMobile]);

  return (
    <div className="bfmc-hero-media" aria-hidden={activeVideo ? undefined : true}>
      {activeVideo ? (
        <video
          key={activeVideo}
          autoPlay
          muted
          loop
          playsInline
          poster={poster}
          preload="metadata"
          aria-label={alt}
        >
          <source src={activeVideo} />
        </video>
      ) : (
        <picture>
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet="/images/hero-desktop-1440.webp 1440w, /images/hero-desktop.webp 2400w"
            sizes="100vw"
          />
          <source
            media="(min-width: 768px)"
            srcSet="/images/hero-desktop.jpg"
          />
          <source
            type="image/webp"
            srcSet="/images/hero-mobile-780.webp 780w, /images/hero-mobile.webp 1080w"
            sizes="100vw"
          />
          <img
            src="/images/hero-mobile.jpg"
            alt={alt}
            width={1080}
            height={1350}
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      )}
    </div>
  );
}
