import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";

type Enrollment = {
  id: string;
  email: string;
  first_name: string | null;
  enrolled_at: string;
  email_confirmed_at: string | null;
  completed_weeks: number[] | null;
  completed_at: string | null;
  utm_source: string | null;
  timezone?: string | null;
  last_week_emailed?: number;
};

type OverviewData = {
  stats: {
    totalEnrollments: number;
    confirmed: number;
    pending: number;
    completed: number;
    unsubscribed: number;
    suppressed: number;
    emailsSent: number;
  };
  enrollments: Enrollment[];
  unsubscribed: { email: string; reason: string | null; source: string | null; unsubscribed_at: string }[];
  suppressed: { email: string; reason: string; event_type: string | null; suppressed_at: string }[];
  emailLog: { id: string; email: string; template_key: string; subject: string | null; status: string; error: string | null; sent_at: string }[];
};

type TemplateItem = {
  key: string;
  label: string;
  description: string;
  subject: string;
  bodyText: string;
  isCustomized: boolean;
  placeholders: string[];
};

export default function AdminPage() {
  const [searchParams] = useSearchParams();
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [adminEmail, setAdminEmail] = useState("tony@tonygrebmeier.com");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authErr, setAuthErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<"subscribers" | "emails" | "deliveries" | "suppression">("subscribers");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [search, setSearch] = useState("");
  const [banner, setBanner] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const [ovRes, tplRes] = await Promise.all([
      fetch("/api/admin/overview", { credentials: "include" }),
      fetch("/api/admin/templates", { credentials: "include" }),
    ]);
    if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData);
    if (tplRes.ok) {
      const data = (await tplRes.json()) as { templates: TemplateItem[] };
      setTemplates(data.templates ?? []);
    }
  }, []);

  useEffect(() => {
    const errParam = searchParams.get("error");
    if (errParam === "expired") setAuthErr("That one-time login link expired. Request a new one below.");
    else if (errParam === "used") setAuthErr("That one-time login link was already used.");

    fetch("/api/admin/auth", { credentials: "include" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean; adminEmail?: string }) => {
        if (data.adminEmail) setAdminEmail(data.adminEmail);
        if (data.authenticated) {
          setAuthed(true);
          return loadDashboard();
        }
      })
      .finally(() => setChecking(false));
  }, [searchParams, loadDashboard]);

  async function requestMagicLink() {
    setAuthErr(null);
    setAuthMsg(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "magic" }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Could not send login link.");
      setAuthMsg(data.message || "Check your email for your login link.");
    } catch (e) {
      setAuthErr(e instanceof Error ? e.message : "Could not send login link.");
    } finally {
      setBusy(false);
    }
  }

  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    setAuthErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Sign-in failed.");
      setAuthed(true);
      setPassword("");
      await loadDashboard();
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/auth", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthed(false);
    setOverview(null);
  }

  async function subscriberAction(payload: Record<string, string>) {
    setBanner(null);
    const res = await fetch("/api/admin/subscribers", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setBanner(data.error || "Action failed.");
      return;
    }
    setBanner("Updated successfully.");
    await loadDashboard();
  }

  async function templateAction(payload: Record<string, string>) {
    setBanner(null);
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string; sentTo?: string };
    if (!res.ok) {
      setBanner(data.error || "Template action failed.");
      return;
    }
    setBanner(data.sentTo ? `Test email sent to ${data.sentTo}.` : "Template updated.");
    await loadDashboard();
  }

  function exportCsv() {
    if (!overview) return;
    const rows = [
      ["Email", "First Name", "Confirmed", "Time Zone", "Completed Weeks", "Weeks Emailed", "Enrolled At"],
      ...overview.enrollments.map((e) => [
        e.email,
        e.first_name ?? "",
        e.email_confirmed_at ? "Yes" : "Pending",
        e.timezone ?? "America/Denver",
        String((e.completed_weeks ?? []).length),
        String(e.last_week_emailed ?? 0),
        e.enrolled_at,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "befulfilled-master-class-subscribers.csv";
    a.click();
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-5 text-sm text-muted">
        Checking admin session...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cool px-5 py-12">
        <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-[0_18px_40px_-24px_rgba(20,32,51,0.28)]">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bf-blue">
            BeFulfilled Master Class
          </p>
          <h1 className="mt-2 font-serif text-3xl text-ink">Admin Sign In</h1>
          <p className="mt-2 text-sm text-muted">
            One-time login links are sent exclusively to {adminEmail}.
          </p>

          {authErr && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
              {authErr}
            </p>
          )}
          {authMsg && (
            <p className="mt-4 rounded-xl border border-line bg-sage px-4 py-2.5 text-sm text-ink">
              {authMsg}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={requestMagicLink}
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-bf-blue px-6 text-sm font-semibold text-white transition hover:bg-bf-blue-hover disabled:opacity-60"
          >
            Email me a one-time login link
          </button>

          <form onSubmit={submitPassword} className="mt-6 border-t border-line pt-6">
            <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Or use backup password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="bfmc-field mt-2"
            />
            <button
              type="submit"
              disabled={busy || !password}
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-ink text-sm font-semibold text-ink transition hover:bg-sage disabled:opacity-50"
            >
              Sign In with Password
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filtered = (overview?.enrollments ?? []).filter((e) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      e.email.toLowerCase().includes(q) ||
      (e.first_name ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-white text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bf-blue">
              BeFulfilled Master Class
            </p>
            <h1 className="font-serif text-2xl text-ink">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={exportCsv}
              className="rounded-full border border-line px-4 py-1.5 text-xs font-semibold text-ink transition hover:bg-sage"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-line px-4 py-1.5 text-xs font-medium text-muted transition hover:border-ink hover:text-ink"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        {banner && (
          <div className="mb-6 rounded-xl border border-line bg-sage px-4 py-3 text-sm text-ink">
            {banner}
          </div>
        )}

        {overview && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              ["Total", overview.stats.totalEnrollments],
              ["Confirmed", overview.stats.confirmed],
              ["Pending", overview.stats.pending],
              ["Finished 12w", overview.stats.completed],
              ["Emails Sent", overview.stats.emailsSent],
              ["Unsubscribed", overview.stats.unsubscribed],
              ["Suppressed", overview.stats.suppressed],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-line bg-cool p-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-bf-blue">{label}</p>
                <p className="mt-1 font-serif text-3xl text-ink">{val}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-2">
          {(
            [
              ["subscribers", "Subscribers"],
              ["emails", "Email Templates"],
              ["deliveries", "Delivery Log"],
              ["suppression", "Unsubscribed & Suppressed"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={
                "rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition " +
                (tab === id
                  ? "bg-bf-blue text-white"
                  : "border border-line bg-white text-muted hover:border-bf-blue")
              }
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "subscribers" && (
          <div className="mt-6">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email or first name..."
              className="bfmc-field w-full max-w-md"
            />
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-[0.14em] text-bf-blue">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Time Zone</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Enrolled</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{row.email}</p>
                        {row.first_name && <p className="text-xs text-muted">{row.first_name}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {row.email_confirmed_at ? (
                          <span className="rounded-full bg-sage px-2.5 py-0.5 text-ink">Confirmed</span>
                        ) : (
                          <span className="rounded-full bg-cool px-2.5 py-0.5 text-muted">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {(row.timezone ?? "America/Denver").replaceAll("_", " ")}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {(row.completed_weeks ?? []).length} / 12 weeks
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {new Date(row.enrolled_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right text-xs">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => subscriberAction({ action: "resend_signin", id: row.id })}
                            className="rounded-full border border-line px-3 py-1 text-bf-blue hover:bg-sage"
                          >
                            Send Link
                          </button>
                          <button
                            type="button"
                            onClick={() => subscriberAction({ action: "unsubscribe", email: row.email })}
                            className="rounded-full border border-line px-3 py-1 text-muted hover:border-ink hover:text-ink"
                          >
                            Unsub
                          </button>
                          <button
                            type="button"
                            onClick={() => subscriberAction({ action: "delete", id: row.id })}
                            className="rounded-full border border-red-200 px-3 py-1 text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted">
                        No enrollments yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "emails" && (
          <div className="mt-6 space-y-6">
            {templates.map((tpl) => (
              <TemplateEditorCard key={tpl.key} template={tpl} onAction={templateAction} />
            ))}
          </div>
        )}

        {tab === "deliveries" && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-[0.14em] text-bf-blue">
                <tr>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(overview?.emailLog ?? []).map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3">{log.email}</td>
                    <td className="px-4 py-3 text-xs text-bf-blue">{log.template_key}</td>
                    <td className="px-4 py-3 text-xs">{log.status}</td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {new Date(log.sent_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {(overview?.emailLog ?? []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted">
                      No email deliveries logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "suppression" && (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="font-serif text-2xl text-ink">Unsubscribed</h2>
              <div className="mt-4 space-y-2 text-sm">
                {(overview?.unsubscribed ?? []).map((u) => (
                  <div key={u.email} className="flex items-center justify-between gap-2 rounded-xl bg-cool px-3.5 py-2">
                    <span className="truncate">{u.email}</span>
                    <button
                      type="button"
                      onClick={() => subscriberAction({ action: "resubscribe", email: u.email })}
                      className="text-xs text-bf-blue underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {(overview?.unsubscribed ?? []).length === 0 && (
                  <p className="text-xs text-muted">No unsubscribed addresses.</p>
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="font-serif text-2xl text-ink">Suppressed (Bounces &amp; Complaints)</h2>
              <div className="mt-4 space-y-2 text-sm">
                {(overview?.suppressed ?? []).map((s) => (
                  <div key={s.email} className="flex items-center justify-between gap-2 rounded-xl bg-cool px-3.5 py-2">
                    <span className="truncate">{s.email}</span>
                    <span className="text-xs text-muted">{s.reason}</span>
                  </div>
                ))}
                {(overview?.suppressed ?? []).length === 0 && (
                  <p className="text-xs text-muted">No suppressed addresses.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function TemplateEditorCard({
  template,
  onAction,
}: {
  template: TemplateItem;
  onAction: (payload: Record<string, string>) => Promise<void>;
}) {
  const [subject, setSubject] = useState(template.subject);
  const [bodyText, setBodyText] = useState(template.bodyText);

  useEffect(() => {
    setSubject(template.subject);
    setBodyText(template.bodyText);
  }, [template.subject, template.bodyText]);

  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-2xl text-ink">{template.label}</h3>
          <p className="text-xs text-muted">{template.description}</p>
        </div>
        <span className="text-xs text-bf-blue">
          Placeholders: {template.placeholders.join(", ")}
        </span>
      </div>
      <div className="mt-4 space-y-3">
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="bfmc-field"
        />
        <textarea
          rows={7}
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          className="bfmc-field"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAction({ action: "save", key: template.key, subject, bodyText })}
            className="rounded-full bg-bf-blue px-4 py-2 text-xs font-semibold text-white hover:bg-bf-blue-hover"
          >
            Save Template
          </button>
          <button
            type="button"
            onClick={() => onAction({ action: "test", key: template.key, subject, bodyText })}
            className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-sage"
          >
            Send Test to Admin
          </button>
          {template.isCustomized && (
            <button
              type="button"
              onClick={() => onAction({ action: "reset", key: template.key })}
              className="rounded-full border border-line px-4 py-2 text-xs text-muted hover:border-ink hover:text-ink"
            >
              Reset to Default
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
