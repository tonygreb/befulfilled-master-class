import type { PillarKey } from "../../shared/course";

export default function PillarIcon({ pillar, className = "" }: { pillar: PillarKey; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {pillar === "G" && (
        <>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6.1 6.1l1.6 1.6M16.3 16.3l1.6 1.6M17.9 6.1l-1.6 1.6M7.7 16.3l-1.6 1.6" />
        </>
      )}
      {pillar === "R" && (
        <>
          <circle cx="12" cy="12" r="7.2" />
          <circle cx="12" cy="12" r="2.4" />
        </>
      )}
      {pillar === "O" && (
        <>
          <path d="M5 18.5V8.2L12 4.5l7 3.7v10.3" />
          <path d="M9.2 18.5v-6.2h5.6v6.2" />
        </>
      )}
      {pillar === "W" && (
        <>
          <path d="M8 11.2V7.4a1.4 1.4 0 0 1 2.8 0v2.6" />
          <path d="M10.8 9.6V6.2a1.4 1.4 0 0 1 2.8 0v3.6" />
          <path d="M13.6 9.8V7.6a1.4 1.4 0 1 1 2.8 0v5.2c0 3-1.9 5.2-4.8 5.2h-.6c-2.3 0-4.1-1.4-4.8-3.5L5.2 12a1.3 1.3 0 0 1 2.3-1.1L8 11.2" />
        </>
      )}
      {pillar === "T" && (
        <>
          <path d="M4.5 6.4c2.3-.7 4.4-.6 7.5.7 3.1-1.3 5.2-1.4 7.5-.7v11c-2.2-.6-4.3-.5-7.5.8-3.2-1.3-5.3-1.4-7.5-.8V6.4Z" />
          <path d="M12 7.1v11" />
        </>
      )}
      {pillar === "H" && (
        <>
          <path d="M12 3.8 19 6.8v5c0 4-2.6 6.9-7 8.4-4.4-1.5-7-4.4-7-8.4v-5L12 3.8Z" />
          <path d="m8.8 12.1 2.2 2.2 4.3-4.4" />
        </>
      )}
    </svg>
  );
}
