import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { requestSignIn } from "../lib/api";

type CourseLockProps = {
  notice?: string | null;
};

export default function CourseLock({ notice }: CourseLockProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const msg = await requestSignIn(email.trim(), website);
      setMessage(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a sign-in link.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <div className="rounded-3xl border border-bf-blue-bright/25 bg-charcoal-2 p-7 shadow-2xl sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bf-blue-bright">
          Student Access
        </p>
        <h1 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">
          Sign in to the BeFulfilled Master Class
        </h1>
        <p className="mt-3 text-sm leading-6 text-cream/72">
          Enter the email address you used to enroll and we will send a fresh sign-in link straight to your inbox.
        </p>

        {notice && (
          <p className="mt-4 rounded-xl border border-bf-blue-bright/35 bg-bf-blue/12 px-4 py-3 text-sm text-bf-ice">
            {notice}
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="signin-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-bf-ice/80"
            >
              Email Address
            </label>
            <input
              id="signin-email"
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

          <div className="sr-only" aria-hidden="true">
            <label htmlFor="signin-website">Website</label>
            <input
              id="signin-website"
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

          {message && (
            <p role="status" className="rounded-xl border border-bf-blue-bright/40 bg-bf-blue/15 px-4 py-3 text-sm text-bf-ice">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-6 text-sm font-semibold text-white transition hover:bg-bf-blue-hover disabled:opacity-60"
          >
            {submitting ? "Sending Link..." : "Email My Sign-In Link"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-cream/60">
          New here?{" "}
          <Link to="/#enroll" className="font-medium text-bf-blue-bright underline underline-offset-4 hover:text-bf-ice">
            Start the class free on the home page
          </Link>
        </p>
      </div>
    </section>
  );
}
