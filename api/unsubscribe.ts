import {
  getClientIp,
  hasBackendEnv,
  isUuid,
  isValidEmail,
  normalizeEmail,
} from "./_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "./_lib/http.js";
import { takeRateLimit } from "./_lib/rate-limit.js";
import { getSupabase } from "./_lib/supabase.js";

const FIFTEEN_MIN_MS = 15 * 60 * 1000;

async function recordUnsubscribe(email: string, source: string, reason?: string): Promise<boolean> {
  const { error } = await getSupabase()
    .from("bfmc_unsubscribed")
    .upsert(
      {
        email: normalizeEmail(email),
        source,
        reason: reason || null,
        unsubscribed_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
  return !error;
}

async function resolveEmailByToken(token: string): Promise<string | null> {
  if (!isUuid(token)) return null;
  const { data } = await getSupabase()
    .from("bfmc_enrollments")
    .select("email")
    .eq("access_token", token)
    .maybeSingle();
  return (data as { email?: string } | null)?.email ?? null;
}

// Security hardening: GET unsubscribe ONLY accepts a valid enrollment token UUID, never a raw email address.
export async function GET(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend();

  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() ?? "";
  if (!token || !isUuid(token)) {
    return json({ error: "A valid unsubscribe token is required." }, 400);
  }

  const email = await resolveEmailByToken(token);
  if (!email) {
    return json({ error: "Invalid unsubscribe token." }, 400);
  }

  const ok = await recordUnsubscribe(email, "one-click-get");
  if (!ok) return json({ error: "Could not process unsubscribe." }, 500);
  return json({ ok: true, unsubscribed: true });
}

export async function POST(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend();

  const ip = getClientIp(request) || "unknown";
  const limit = await takeRateLimit(`unsub:ip:${ip}`, 15, FIFTEEN_MIN_MS);
  if (!limit.allowed) {
    return json({ error: "Too many requests. Please try again shortly." }, 429);
  }

  const url = new URL(request.url);
  let token = url.searchParams.get("token")?.trim() ?? "";
  let email = "";

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const body = (await readJson(request)) as { token?: unknown; email?: unknown };
      if (!token && typeof body.token === "string") token = body.token.trim();
      if (typeof body.email === "string") email = normalizeEmail(body.email);
    } catch (error) {
      if (isBodyTooLarge(error)) return bodyTooLarge();
      return json({ error: "Invalid request." }, 400);
    }
  }

  if (token) {
    const resolved = await resolveEmailByToken(token);
    if (!resolved) {
      return json({ error: "Invalid unsubscribe token." }, 400);
    }
    const ok = await recordUnsubscribe(resolved, "one-click-post");
    if (!ok) return json({ error: "Could not process unsubscribe." }, 500);
    return json({ ok: true, unsubscribed: true });
  }

  if (!email || !isValidEmail(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  const ok = await recordUnsubscribe(email, "manual-form");
  if (!ok) return json({ error: "Could not process unsubscribe." }, 500);
  return json({ ok: true, unsubscribed: true });
}

export function DELETE(): Response {
  return methodNotAllowed(["GET", "POST"]);
}
