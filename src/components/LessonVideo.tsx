import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { fetchVideoUrl } from "../lib/api";

type LessonVideoProps = {
  lessonId: string;
  title: string;
  poster: string;
};

type SafariVideoElement = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function LessonVideo({ lessonId, title, poster }: LessonVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<SafariVideoElement>(null);

  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [playing, setPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState<1 | 1.5>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setUrl(null);
    setPlaying(false);
    setHasStarted(false);
    setCurrentTime(0);
    setDuration(0);
    setRate(1);

    fetchVideoUrl(lessonId)
      .then((signed) => {
        if (active) setUrl(signed);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load video.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lessonId]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v || !url) return;
    if (v.paused || v.ended) {
      v.playbackRate = rate;
      void v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [url, rate]);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  const toggleSpeed = useCallback(() => {
    const next: 1 | 1.5 = rate === 1 ? 1.5 : 1;
    setRate(next);
    if (videoRef.current) {
      videoRef.current.playbackRate = next;
    }
  }, [rate]);

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
      return;
    }
    if (container && typeof container.requestFullscreen === "function") {
      void container.requestFullscreen().catch(() => {
        if (video && typeof video.webkitEnterFullscreen === "function") {
          video.webkitEnterFullscreen();
        }
      });
      return;
    }
    if (video && typeof video.webkitEnterFullscreen === "function") {
      video.webkitEnterFullscreen();
    }
  }, []);

  function onSeek(nextSeconds: number) {
    const v = videoRef.current;
    if (!v || !Number.isFinite(nextSeconds)) return;
    v.currentTime = nextSeconds;
    setCurrentTime(nextSeconds);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
    if (e.key === " " || e.key === "k" || e.key === "K") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "m" || e.key === "M") {
      e.preventDefault();
      toggleMute();
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
    }
  }

  if (error) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-red-400/30 bg-charcoal-2 p-6 text-center">
        <p className="text-sm text-red-200">{error}</p>
      </div>
    );
  }

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`Video player: ${title}`}
      className="group relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-bf-blue-bright/25 bg-black shadow-2xl shadow-bf-blue/15 focus-visible:outline-2 focus-visible:outline-bf-blue-bright"
    >
      {url ? (
        <>
          <video
            key={lessonId}
            ref={videoRef}
            src={url}
            poster={poster}
            playsInline
            preload="metadata"
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            disableRemotePlayback
            onContextMenu={(e) => e.preventDefault()}
            onClick={togglePlay}
            onPlay={() => {
              setPlaying(true);
              setHasStarted(true);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setDuration(v.duration || 0);
              v.playbackRate = rate;
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            aria-label={title}
            className="h-full w-full cursor-pointer bg-black object-contain"
          />

          {/* Centered BeFulfilled Blue Play Overlay before start / when paused */}
          {!playing && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={hasStarted ? `Resume ${title}` : `Play ${title}`}
              className="absolute inset-0 flex items-center justify-center bg-charcoal/35 transition hover:bg-charcoal/20"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-bf-blue-bright/70 bg-bf-blue text-white shadow-xl shadow-bf-blue/40 transition duration-200 hover:scale-105 hover:bg-bf-blue-hover">
                <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-7 w-7" aria-hidden="true">
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              </span>
            </button>
          )}

          {/* Custom MasterClass-Style Bottom Control Bar (no share/download) */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3 pb-2.5 pt-8 sm:px-4 sm:pb-3">
            {/* Seek Bar */}
            <div className="relative mb-2 flex items-center">
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek video position"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-[#376CBE]"
                style={{
                  background: `linear-gradient(to right, #5B94E8 0%, #376CBE ${pct}%, rgba(255,255,255,0.22) ${pct}%, rgba(255,255,255,0.22) 100%)`,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Play / Pause */}
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause video" : "Play video"}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-bf-blue"
                >
                  {playing ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                      <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-4 w-4" aria-hidden="true">
                      <path d="M8 5.14v14l11-7-11-7z" />
                    </svg>
                  )}
                </button>

                {/* Mute / Unmute */}
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute video" : "Mute video"}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-bf-blue"
                >
                  {muted ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
                    </svg>
                  )}
                </button>

                {/* Time Readout */}
                <span className="font-mono text-xs tabular-nums text-bf-ice/90">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* 1x / 1.5x Speed Toggle */}
                <button
                  type="button"
                  onClick={toggleSpeed}
                  aria-label={`Playback speed ${rate}x. Switch to ${rate === 1 ? "1.5x" : "1x"}`}
                  className={
                    "rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums transition " +
                    (rate === 1.5
                      ? "border-bf-blue-bright bg-bf-blue text-white"
                      : "border-white/25 bg-white/10 text-bf-ice hover:border-bf-blue-bright")
                  }
                >
                  {rate}x
                </button>

                {/* Fullscreen */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-bf-blue"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="relative h-full w-full">
          <img src={poster} alt={title} className="h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0 flex items-center justify-center bg-charcoal/45">
            <span className="rounded-full border border-bf-blue-bright/45 bg-charcoal/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-bf-ice">
              {loading ? "Preparing Video..." : "Ready"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
