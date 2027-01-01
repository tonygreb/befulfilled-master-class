import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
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
  const [journalBonusCode, setJournalBonusCode] = useState<string | null>(null);
  const [journalDiscountUrl, setJournalDiscountUrl] = useState<string | null>(null);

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
          "Check your inbox and click the confirmation link to open all twelve weeks right away.",
      );
      setJournalBonusCode(result.journalBonusCode ?? null);
      setJournalDiscountUrl(result.journalDiscountUrl ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete your sign-up.");
    } finally {
      setSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <div role="status" className="bg-sage p-6 text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue">
          Check Your Inbox
        </p>
        <h3 className="mt-2 font-heading text-2xl text-ink">
          One click to open all 12 weeks
        </h3>
        <p className="mt-2 text-sm text-muted">{successMessage}</p>
        {journalBonusCode && (
          <div className="mt-4">
            <p className="text-sm text-ink">
              Your single-use code for 50% off one BeFulfilled Journal is ready. The same code will be in your welcome email after you confirm.
            </p>
            <p className="mt-2 font-heading text-2xl tracking-[0.08em] text-bf-blue">{journalBonusCode}</p>
            {journalDiscountUrl && (
              <a href={journalDiscountUrl} className="bfmc-btn mt-4 w-full sm:w-auto">
                Claim My 50% Off
              </a>
            )}
          </div>
        )}
        <p className="mt-3 text-xs text-muted">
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
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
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
            className="bfmc-field"
          />
        </div>
        <div>
          <label
            htmlFor="enroll-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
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
            className="bfmc-field"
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
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="bfmc-btn w-full disabled:opacity-60"
      >
        {submitting ? "Sending Confirmation Link..." : "Join the Master Class Free"}
      </button>

      <p className="text-xs leading-5 text-muted">
        By enrolling, you confirm you are 13 or older and agree to our{" "}
        <Link to="/privacy" className="underline decoration-bf-blue/60 underline-offset-2 hover:text-ink">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link to="/terms" className="underline decoration-bf-blue/60 underline-offset-2 hover:text-ink">
          Terms
        </Link>
        . Confirm your inbox with one click to open all twelve weeks right away. Weekly check-in emails arrive at 7:00 AM in your local time zone, and you can unsubscribe anytime.
      </p>
    </form>
  );
}
