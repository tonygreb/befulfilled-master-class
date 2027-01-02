import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { enroll } from "../lib/api";
import { detectBrowserTimeZone } from "../lib/timezones";
import { readUtmParams } from "../lib/utm";
import { saveWelcomeState } from "../lib/welcome";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signupError(firstName: string, email: string): { message: string; field: "firstName" | "email" } | null {
  const name = firstName.trim();
  const address = email.trim();
  if (!name && !address) {
    return { message: "Please enter your first name and email address.", field: "firstName" };
  }
  if (!name) {
    return { message: "Please enter your first name.", field: "firstName" };
  }
  if (!address) {
    return { message: "Please enter your email address.", field: "email" };
  }
  if (address.length > 254 || !EMAIL_PATTERN.test(address)) {
    return { message: "Please enter a valid email address.", field: "email" };
  }
  return null;
}

export default function EnrollForm({ submitLabel = "Join the Master Class Free" }: { submitLabel?: string }) {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [timezone] = useState(detectBrowserTimeZone);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<"firstName" | "email" | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problem = signupError(firstName, email);
    if (problem) {
      setError(problem.message);
      setInvalidField(problem.field);
      const fieldId = problem.field === "firstName" ? "enroll-first-name" : "enroll-email";
      document.getElementById(fieldId)?.focus({ preventScroll: true });
      return;
    }

    setError(null);
    setInvalidField(null);
    setSubmitting(true);
    try {
      const utm = readUtmParams();
      const result = await enroll({
        firstName: firstName.trim(),
        email: email.trim(),
        timezone,
        website,
        ...utm,
      });
      saveWelcomeState({
        firstName: firstName.trim(),
        journalBonusCode: result.journalBonusCode,
        journalDiscountUrl: result.journalDiscountUrl,
      });
      navigate("/welcome");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete your sign-up.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="text-left" noValidate>
      <div className="v3-signup-row">
        <div>
          <label htmlFor="enroll-first-name" className="sr-only">
            First Name
          </label>
          <input
            id="enroll-first-name"
            name="firstName"
            type="text"
            required
            autoComplete="given-name"
            maxLength={80}
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              if (error) setError(null);
              if (invalidField) setInvalidField(null);
            }}
            placeholder="First name"
            aria-invalid={invalidField === "firstName" || undefined}
            aria-describedby={error ? "enroll-error" : undefined}
            className="bfmc-field"
          />
        </div>
        <div>
          <label htmlFor="enroll-email" className="sr-only">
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
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
              if (invalidField) setInvalidField(null);
            }}
            placeholder="you@example.com"
            aria-invalid={invalidField === "email" || undefined}
            aria-describedby={error ? "enroll-error" : undefined}
            className="bfmc-field"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="v3-signup-submit v3-press disabled:opacity-60"
        >
          {submitting ? "Sending..." : submitLabel}
        </button>
      </div>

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
        <p id="enroll-error" role="alert" className="v3-signup-error">
          {error}
        </p>
      )}

      <p className="v3-signup-consent">
        By enrolling, you confirm you are 13 or older and agree to our{" "}
        <Link to="/privacy" className="underline underline-offset-2">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link to="/terms" className="underline underline-offset-2">
          Terms
        </Link>
        . Confirm your inbox to open all twelve weeks. Weekly check-in emails arrive at 7:00 AM in your local time zone. Unsubscribe anytime.
      </p>
    </form>
  );
}
