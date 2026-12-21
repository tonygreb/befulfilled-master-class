import {
  adminSessionCookie,
  clearAdminSessionCookie,
  createAdminMagicToken,
  createAdminSessionValue,
  getAdminEmail,
  hasAdminAuthEnv,
  readAdminSession,
  verifyAdminMagicToken,
  verifyAdminPassword,
} from "../_lib/admin-auth.js";
import { getClientIp, getSiteUrl, hasBackendEnv } from "../_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  readJson,
} from "../_lib/http.js";
import { takeRateLimit } from "../_lib/rate-limit.js";
import { sendAdminLoginEmail } from "../_lib/send.js";

const FIFTEEN_MIN_MS = 15 * 60 * 1000;

function redirect(location: string, cookie?: string): Response {
  const headers = new Headers({
    Location: location,
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const magic = url.searchParams.get("magic")?.trim() ?? "";

  if (magic) {
    if (!hasAdminAuthEnv()) return redirect("/admin?error=config");
    const verified = verifyAdminMagicToken(magic);
    if (!verified) return redirect("/admin?error=expired");

    // Enforce single-use via bfmc_take_rate_limit(limit = 1 for 20 minutes)
    const once = await takeRateLimit(`admin:magic-used:${verified.nonce}`, 1, 20 * 60 * 1000);
    if (!once.allowed) return redirect("/admin?error=used");

    const sessionVal = createAdminSessionValue(getAdminEmail());
    if (!sessionVal) return redirect("/admin?error=config");
    return redirect("/admin", adminSessionCookie(sessionVal, request));
  }

  const session = readAdminSession(request);
  return json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    adminEmail: getAdminEmail(),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!hasAdminAuthEnv() || !hasBackendEnv()) {
    return json({ error: "Admin authentication is not configured." }, 503);
  }

  let body: { action?: unknown; password?: unknown };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Invalid request." }, 400);
  }

  const action = typeof body.action === "string" ? body.action : "";

  if (action === "logout") {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "Set-Cookie": clearAdminSessionCookie(request),
      },
    });
  }

  const ip = getClientIp(request) || "unknown";
  const limit = await takeRateLimit(`admin:auth:${ip}`, 10, FIFTEEN_MIN_MS);
  if (!limit.allowed) {
    return json({ error: "Too many sign-in attempts. Please wait 15 minutes." }, 429);
  }

  if (action === "magic") {
    const token = createAdminMagicToken();
    if (!token) return json({ error: "Could not create login link." }, 500);
    const loginUrl = `${getSiteUrl()}/api/admin/auth?magic=${encodeURIComponent(token)}`;
    const sent = await sendAdminLoginEmail({ to: getAdminEmail(), loginUrl });
    if (!sent.ok) {
      return json({ error: "Could not send login email right now." }, 502);
    }
    return json({
      ok: true,
      message: `A one-time 15-minute login link was sent to ${getAdminEmail()}.`,
    });
  }

  if (action === "password") {
    const password = typeof body.password === "string" ? body.password : "";
    if (!verifyAdminPassword(password)) {
      return json({ error: "Incorrect password." }, 401);
    }
    const sessionVal = createAdminSessionValue(getAdminEmail());
    if (!sessionVal) return json({ error: "Could not create session." }, 500);
    return new Response(JSON.stringify({ ok: true, email: getAdminEmail() }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "Set-Cookie": adminSessionCookie(sessionVal, request),
      },
    });
  }

  return json({ error: "Unknown action." }, 400);
}

export function DELETE(): Response {
  return methodNotAllowed(["GET", "POST"]);
}
