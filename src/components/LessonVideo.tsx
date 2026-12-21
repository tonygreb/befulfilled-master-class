import { useEffect, useState } from "react";
import { fetchVideoUrl } from "../lib/api";

type LessonVideoProps = {
  lessonId: string;
  title: string;
  poster: string;
};

export default function LessonVideo({ lessonId, title, poster }: LessonVideoProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setUrl(null);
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

  if (error) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-red-400/30 bg-charcoal-2 p-6 text-center">
        <p className="text-sm text-red-200">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-bf-blue-bright/25 bg-black shadow-2xl shadow-bf-blue/10">
      {url ? (
        <video
          key={lessonId}
          src={url}
          poster={poster}
          controls
          playsInline
          preload="metadata"
          aria-label={title}
          className="h-full w-full bg-black object-contain"
        />
      ) : (
        <div className="relative h-full w-full">
          <img
            src={poster}
            alt={title}
            className="h-full w-full object-cover opacity-55"
          />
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
