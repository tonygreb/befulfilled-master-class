import { useState, type FormEvent } from "react";
import { enroll } from "../lib/api";
import { detectBrowserTimeZone } from "../lib/timezones";
import { readUtmParams } from "../lib/utm";
import TimeZoneSelect from "./TimeZoneSelect";

export default function EnrollForm() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [timezone, setTimezone] = useState(detectBrowserTimeZone);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const utm = readUtmParams();
      const result = await enroll({
        firstName: firstName.trim() || undefined,
        email: email.trim(),
        timezone,
        website,
        ...utm,
      });
      setSuccessMessage(
        result.message ||
          "Check your inbox and click the confirmation link to unlock all twelve weeks immediately.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete your sign-up.");
    } finally {
      setSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-bf-blue-bright/45 bg-bf-blue/12 p-6 text-left"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
          Check Your Inbox
        </p>
        <h3 className="mt-2 font-serif text-2xl text-cream">
          One click to unlock all 12 weeks
        </h3>
        <p className="mt-2 text-sm text-cream/80">{successMessage}</p>
        <p className="mt-3 text-xs text-cream/60">
          Look for an email from Tony Grebmeier (masterclass@tonygrebmeier.com). If you do not see it within a minute, check your spam or promotions folder.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 text-left" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enroll-first-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-bf-ice/80"
          >
            First Name
          </label>
          <input
            id="enroll-first-name"
            name="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={80}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Your first name"
            className="dark-input w-full rounded-xl border border-white/15 bg-[#121824] px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-bf-blue-bright focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="enroll-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-bf-ice/80"
          >
            Email Address
          </label>
          <input
            id="enroll-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="dark-input w-full rounded-xl border border-white/15 bg-[#121824] px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-bf-blue-bright focus:outline-none"
          />
        </div>
      </div>

      <TimeZoneSelect id="enroll-timezone" value={timezone} onChange={setTimezone} />

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enroll-website">Website</label>
        <input
          id="enroll-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/35 bg-red-500/12 px-4 py-2.5 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-7 text-sm font-semibold tracking-[0.04em] text-white shadow-lg shadow-bf-blue/25 transition hover:bg-bf-blue-hover disabled:opacity-60"
      >
        {submitting ? "Sending Confirmation Link..." : "Start Class Free"}
      </button>

      <p className="text-xs leading-5 text-cream/55">
        Confirm your inbox with one click to unlock all twelve weeks and the new 2026 Week{" "}1 BeFulfilled Journal Sample immediately. Weekly check-in emails arrive at 7:00 AM in your local time zone, and you can unsubscribe anytime.
      </p>
    </form>
  );
}
