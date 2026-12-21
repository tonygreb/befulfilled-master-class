import { useState, type FormEvent } from "react";
import LegalPage from "../components/LegalPage";
import { unsubscribe } from "../lib/api";

export default function OptOutPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await unsubscribe({ email: email.trim() });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process opt-out.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <LegalPage eyebrow="Email Preferences" title="How to Opt Out">
      <p>
        Every email from the BeFulfilled Master Class includes a one-click unsubscribe link at the bottom. You can also enter your email address below to opt out immediately.
      </p>

      {done ? (
        <div role="status" className="rounded-2xl border border-bf-blue/35 bg-bf-blue/10 p-5 text-ink">
          <p className="font-semibold">You have been unsubscribed.</p>
          <p className="mt-1 text-sm text-muted">
            Your email address has been added to our unsubscribe list and will not receive further messages from the BeFulfilled Master Class.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 max-w-md space-y-4">
          <div>
            <label htmlFor="optout-email" className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Email Address
            </label>
            <input
              id="optout-email"
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-sm text-ink focus:border-bf-blue focus:outline-none"
            />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 items-center justify-center rounded-full bg-bf-blue px-6 text-sm font-semibold text-white transition hover:bg-bf-blue-hover disabled:opacity-60"
          >
            {busy ? "Processing..." : "Unsubscribe My Email"}
          </button>
        </form>
      )}
    </LegalPage>
  );
}
