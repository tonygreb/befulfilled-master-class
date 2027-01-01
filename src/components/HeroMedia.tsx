import { useEffect, useMemo, useRef, useState } from "react";

export type HeroMediaProps = {
  alt: string;
  videoSrc?: string | null;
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

function StillHero({ alt }: { alt: string }) {
  return (
    <picture>
      <source
        media="(min-width: 768px)"
        type="image/webp"
        srcSet="/images/hero-hf-desktop-1440.webp 1440w, /images/hero-hf-desktop.webp 2400w"
        sizes="100vw"
      />
      <source media="(min-width: 768px)" srcSet="/images/hero-hf-desktop.jpg" />
      <source
        type="image/webp"
        srcSet="/images/hero-hf-mobile-780.webp 780w, /images/hero-hf-mobile.webp 1080w"
        sizes="100vw"
      />
      <img
        src="/images/hero-hf-mobile.jpg"
        alt={alt}
        width={1080}
        height={1350}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  );
}

export default function HeroMedia({
  alt,
  videoSrc = "/videos/hero-loop.mp4",
  videoSrcMobile = "/videos/hero-loop-mobile.mp4",
}: HeroMediaProps) {
  const isDesktop = useIsDesktop();
  const reducedMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const poster = isDesktop ? "/images/hero-loop-poster.jpg" : "/images/hero-hf-mobile.jpg";
  const activeVideo = useMemo(() => {
    if (reducedMotion) return null;
    if (isDesktop) return videoSrc;
    return videoSrcMobile || videoSrc;
  }, [isDesktop, reducedMotion, videoSrc, videoSrcMobile]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeVideo) return;
    video.muted = true;
    video.defaultMuted = true;
    const play = () => {
      void video.play().catch(() => undefined);
    };
    play();
    video.addEventListener("loadeddata", play);
    return () => video.removeEventListener("loadeddata", play);
  }, [activeVideo]);

  return (
    <div className="bfmc-hero-media">
      {activeVideo ? (
        <video
          key={activeVideo}
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster={poster}
          preload="metadata"
          aria-label={alt}
        >
          <source src={activeVideo} type="video/mp4" />
        </video>
      ) : (
        <StillHero alt={alt} />
      )}
    </div>
  );
}
