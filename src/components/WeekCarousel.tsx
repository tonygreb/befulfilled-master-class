import { useCallback, useEffect, useRef, useState } from "react";
import { COURSE_WEEKS, type WeekLesson } from "../../shared/course";

type WeekCarouselProps = {
  /** Week currently loaded in the player (enrolled view). */
  activeWeek?: number | null;
  completedWeeks?: number[];
  /** When true, slides show a subtle lock and call onLockedSelect. */
  locked?: boolean;
  onSelect: (week: WeekLesson) => void;
  onLockedSelect?: () => void;
  label?: string;
  /** Homepage cards use type and pillar marks instead of lesson photos. */
  illustrated?: boolean;
};

export default function WeekCarousel({
  activeWeek = null,
  completedWeeks = [],
  locked = false,
  onSelect,
  onLockedSelect,
  label = "12 weekly video lessons",
  illustrated = false,
}: WeekCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [firstVisible, setFirstVisible] = useState(1);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    if (!slides.length) return;
    const left = track.scrollLeft;
    let idx = 0;
    for (let i = 0; i < slides.length; i++) {
      if (slides[i].offsetLeft - slides[0].offsetLeft <= left + 8) idx = i;
    }
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll - left < 4) idx = slides.length - 1;
    setFirstVisible(idx + 1);
    setCanPrev(left > 4);
    setCanNext(left < maxScroll - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    track.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      track.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Keep the active slide in view when the selected week changes.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !activeWeek) return;
    const slide = track.children[activeWeek - 1] as HTMLElement | undefined;
    const first = track.children[0] as HTMLElement | undefined;
    if (!slide || !first) return;
    const target = slide.offsetLeft - first.offsetLeft;
    const visibleStart = track.scrollLeft;
    const visibleEnd = visibleStart + track.clientWidth;
    if (target < visibleStart || target + slide.offsetWidth > visibleEnd) {
      track.scrollTo({ left: target, behavior: "smooth" });
    }
  }, [activeWeek]);

  function springScroll(track: HTMLElement, target: number) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      track.scrollLeft = target;
      return;
    }
    const start = track.scrollLeft;
    const distance = target - start;
    const started = performance.now();
    const duration = 520;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const spring = 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 0.42);
      track.scrollLeft = start + distance * (t === 1 ? 1 : Math.min(1.03, Math.max(0, spring)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function scrollByPage(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[0] as HTMLElement | undefined;
    const step = slide ? slide.offsetWidth + 16 : track.clientWidth * 0.8;
    const perView = Math.max(1, Math.floor(track.clientWidth / step));
    const maxScroll = track.scrollWidth - track.clientWidth;
    const target = Math.min(maxScroll, Math.max(0, track.scrollLeft + direction * step * perView));
    springScroll(track, target);
  }

  return (
    <div className="week-carousel-shell relative min-w-0 max-w-full">
      <div
        ref={trackRef}
        role="list"
        aria-label={label}
        className="week-carousel flex w-full min-w-0 max-w-full gap-4 overflow-x-auto pb-2"
      >
        {COURSE_WEEKS.map((lesson) => {
          const active = activeWeek === lesson.week;
          const done = completedWeeks.includes(lesson.week);
          return (
            <div key={lesson.id} role="listitem" className="week-slide shrink-0">
              <button
                type="button"
                onClick={() => (locked ? onLockedSelect?.() : onSelect(lesson))}
                aria-current={active ? "true" : undefined}
                aria-label={
                  locked
                    ? "Week " + lesson.week + ": " + lesson.title + ". Locked until you confirm your email. Go to sign-up."
                    : "Play Week " + lesson.week + ": " + lesson.title + (done ? " (completed)" : "")
                }
                className={
                  "bfmc-week-card v3-press group block w-full overflow-hidden rounded-2xl bg-white text-left transition " +
                  (active ? "ring-2 ring-bf-blue" : "")
                }
              >
                <div className={`relative aspect-video overflow-hidden ${illustrated ? "bfmc-illust-slide" : "bg-cool"}`}>
                  {illustrated ? (
                    <div className="bfmc-illust-face">
                      <span>Week {lesson.week}</span>
                      <strong>{lesson.pillar}</strong>
                    </div>
                  ) : (
                    <>
                      <img
                        src={lesson.image}
                        alt=""
                        width={960}
                        height={540}
                        loading="lazy"
                        draggable={false}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
                    </>
                  )}
                  <div className={`absolute inset-0 flex ${illustrated && locked ? "items-start justify-end p-2.5" : "items-center justify-center"}`}>
                    {locked ? (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/90 text-ink shadow-sm backdrop-blur-sm transition group-hover:border-bf-blue">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                          <rect x="5" y="11" width="14" height="9" rx="2" />
                          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                        </svg>
                      </span>
                    ) : (
                      <span
                        className={
                          "flex h-11 w-11 items-center justify-center rounded-full border text-white backdrop-blur-sm transition duration-300 group-hover:scale-110 " +
                          (active
                            ? "border-bf-blue bg-bf-blue"
                            : "border-white/70 bg-bf-blue/90 group-hover:border-bf-blue group-hover:bg-bf-blue")
                        }
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-4 w-4" aria-hidden="true">
                          <path d="M8 5.14v14l11-7-11-7z" />
                        </svg>
                      </span>
                    )}
                  </div>
                  {done && (
                    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-bf-blue text-xs text-white" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 rounded bg-white/92 px-1.5 py-0.5 text-[11px] font-medium text-ink">
                    {lesson.duration}
                  </span>
                </div>
                <div className="px-1 py-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bf-blue">
                    Week{"\u00A0"}{lesson.week} <span className="text-line">·</span>{" "}
                    <span className="text-muted">{lesson.pillarName}</span>
                    {active && <span className="ml-2 text-ink">Now playing</span>}
                  </p>
                  <h3 className={`mt-1 font-heading text-base leading-snug text-ink sm:text-lg ${illustrated ? "" : "truncate"}`}>
                    {lesson.title}
                  </h3>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs font-medium tabular-nums tracking-[0.12em] text-muted" aria-live="polite">
          {firstVisible} / {COURSE_WEEKS.length}
        </p>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            disabled={!canPrev}
            aria-label="Previous lessons"
            className="v3-press flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition hover:border-bf-blue hover:text-bf-blue disabled:opacity-30"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            disabled={!canNext}
            aria-label="Next lessons"
            className="v3-press flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition hover:border-bf-blue hover:text-bf-blue disabled:opacity-30"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
