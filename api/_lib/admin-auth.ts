import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isSecureRequest } from "./session.js";

export const ADMIN_SESSION_COOKIE = "bfmc_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
export const ADMIN_MAGIC_TTL_SECONDS = 60 * 15; // 15 minutes

export function getAdminEmail(): string {
  return (process.env.BFMC_ADMIN_EMAIL?.trim() || "tony@tonygrebmeier.com").toLowerCase();
}

function getAdminSessionSecret(): string | null {
  return process.env.BFMC_ADMIN_SESSION_SECRET?.trim() || null;
}

function getAdminPassword(): string | null {
  return process.env.BFMC_ADMIN_PASSWORD?.trim() || null;
}

export function hasAdminAuthEnv(): boolean {
  return Boolean(getAdminSessionSecret());
}

function safeEqual(left: string, right: string): boolean {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || !candidate) return false;
  return safeEqual(candidate, expected);
}

export function createAdminSessionValue(email: string, now = Date.now()): string | null {
  const secret = getAdminSessionSecret();
  if (!secret) return null;
  const expiresAt = now + ADMIN_SESSION_TTL_SECONDS * 1000;
  const payload = `bfmc-adm-v1.${email.toLowerCase()}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function readAdminSession(request: Request, now = Date.now()): { email: string } | null {
  const secret = getAdminSessionSecret();
  const cookieHeader = request.headers.get("cookie");
  if (!secret || !cookieHeader) return null;

  const parts = cookieHeader.split(";").map((p) => p.trim());
  const match = parts.find((p) => p.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  if (!match) return null;

  const raw = decodeURIComponent(match.slice(ADMIN_SESSION_COOKIE.length + 1));
  const segs = raw.split(".");
  if (segs.length !== 4 || segs[0] !== "bfmc-adm-v1") return null;

  const email = segs[1] ?? "";
  const expiresAt = Number(segs[2]);
  const sig = segs[3] ?? "";
  if (!email || !Number.isFinite(expiresAt) || expiresAt <= now) return null;

  const payload = `bfmc-adm-v1.${email}.${expiresAt}`;
  if (!safeEqual(sig, sign(payload, secret))) return null;
  if (email !== getAdminEmail()) return null;
  return { email };
}

export function adminSessionCookie(value: string, request: Request): string {
  const attrs = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${ADMIN_SESSION_TTL_SECONDS}`,
  ];
  if (isSecureRequest(request) || process.env.VERCEL) attrs.push("Secure");
  return attrs.join("; ");
}

export function clearAdminSessionCookie(request: Request): string {
  const attrs = [
    `${ADMIN_SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (isSecureRequest(request) || process.env.VERCEL) attrs.push("Secure");
  return attrs.join("; ");
}

export function createAdminMagicToken(now = Date.now()): string | null {
  const secret = getAdminSessionSecret();
  if (!secret) return null;
  const nonce = randomBytes(16).toString("base64url");
  const expiresAt = now + ADMIN_MAGIC_TTL_SECONDS * 1000;
  const payload = `bfmc-magic-v1.${nonce}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyAdminMagicToken(token: string, now = Date.now()): { nonce: string } | null {
  const secret = getAdminSessionSecret();
  if (!secret || !token) return null;
  const segs = token.split(".");
  if (segs.length !== 4 || segs[0] !== "bfmc-magic-v1") return null;
  const nonce = segs[1] ?? "";
  const expiresAt = Number(segs[2]);
  const sig = segs[3] ?? "";
  if (!nonce || !Number.isFinite(expiresAt) || expiresAt <= now) return null;
  const payload = `bfmc-magic-v1.${nonce}.${expiresAt}`;
  if (!safeEqual(sig, sign(payload, secret))) return null;
  return { nonce };
}
