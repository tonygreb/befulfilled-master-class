import { useState } from "react";

export default function JournalFlip({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      className={`bfmc-journal-flip${open ? " is-open" : ""}${compact ? " is-compact" : ""}`}
      aria-pressed={open}
      aria-label={open ? "Close the BeFulfilled Journal" : "Open the BeFulfilled Journal"}
      onClick={() => setOpen((value) => !value)}
    >
      <span className="bfmc-journal-flip-inner">
        <span className="bfmc-journal-face bfmc-journal-front">
          <img src="/images/journal-cover.webp" alt="" width={720} height={1050} />
        </span>
        <span className="bfmc-journal-face bfmc-journal-back">
          <img src="/images/journal-sample-morning.webp" alt="" width={800} height={1035} />
        </span>
      </span>
      <span className="bfmc-journal-hint">{open ? "Tap to close" : "Tap to open"}</span>
    </button>
  );
}
