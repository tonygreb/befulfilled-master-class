import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LegalPage from "../components/LegalPage";
import { unsubscribe } from "../lib/api";

export default function UnsubscribePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">(
    token ? "working" : "idle",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    unsubscribe({ token })
      .then(() => setStatus("done"))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not process unsubscribe.");
        setStatus("error");
      });
  }, [token]);

  return (
    <LegalPage eyebrow="Email Preferences" title="Unsubscribe">
      {status === "working" && <p>Processing your one-click unsubscribe request...</p>}
      {status === "done" && (
        <div role="status" className="rounded-2xl border border-bf-blue/35 bg-bf-blue/10 p-5 text-ink">
          <p className="font-semibold">You are unsubscribed.</p>
          <p className="mt-1 text-sm text-muted">
            We have recorded your preference and will not send future BeFulfilled Master Class emails to your address.
          </p>
        </div>
      )}
      {status === "error" && (
        <p role="alert" className="text-sm text-red-700">
          {error || "That unsubscribe link was not valid."}{" "}
          <Link to="/opt-out" className="underline">
            Use the email opt-out form instead.
          </Link>
        </p>
      )}
      {status === "idle" && (
        <p>
          Need to unsubscribe without a link?{" "}
          <Link to="/opt-out" className="font-medium text-bf-blue underline">
            Enter your email on our Opt Out page.
          </Link>
        </p>
      )}
    </LegalPage>
  );
}
