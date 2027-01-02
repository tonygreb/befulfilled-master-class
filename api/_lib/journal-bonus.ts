import { randomBytes } from "node:crypto";
import { getSupabase, type EnrollmentRow } from "./supabase.js";

const JOURNAL_STORE_URL = "https://www.befulfilledjournal.com";
export const JOURNAL_PRODUCT_URL = `${JOURNAL_STORE_URL}/products/be-fulfilled-journal`;
export const DEFAULT_JOURNAL_VARIANT_ID = "54979521970459";
const CODE_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const TOKEN_REFRESH_SKEW_MS = 60_000;
const DEFAULT_SHOPIFY_API_VERSION = "2026-01";

type CachedShopifyToken = {
  token: string;
  expiresAt: number;
  clientId: string;
};

let cachedShopifyToken: CachedShopifyToken | null = null;

export function journalBonusEnabled(): boolean {
  return process.env.JOURNAL_BONUS_ENABLED?.trim().toLowerCase() === "true";
}

function journalVariantId(): string {
  const raw = process.env.SHOPIFY_JOURNAL_VARIANT_ID?.trim() || DEFAULT_JOURNAL_VARIANT_ID;
  const digits = raw.replace(/\D/g, "");
  return digits || DEFAULT_JOURNAL_VARIANT_ID;
}

export function journalDiscountUrl(code: string): string {
  return `${JOURNAL_STORE_URL}/cart/${journalVariantId()}:1?discount=${encodeURIComponent(code)}`;
}

export function journalBonusCodeFromEnrollment(enrollment: EnrollmentRow): string | null {
  if (!journalBonusEnabled()) return null;
  const code = enrollment.metadata?.journalBonusCode;
  return typeof code === "string" && code.trim() ? code.trim() : null;
}

function shopifyDomain(): string {
  return process.env.SHOPIFY_STORE_DOMAIN?.trim().replace(/^https?:\/\//, "") ?? "";
}

function shopifyApiVersion(): string {
  return process.env.SHOPIFY_API_VERSION?.trim() || DEFAULT_SHOPIFY_API_VERSION;
}

function staticAdminToken(): string {
  return process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim() ?? "";
}

function clientCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.SHOPIFY_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET?.trim() ?? "";
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

function shopifyReady(): boolean {
  return Boolean(
    shopifyDomain() &&
      process.env.SHOPIFY_JOURNAL_PRODUCT_ID?.trim() &&
      (staticAdminToken() || clientCredentials()),
  );
}

function productGid(raw: string): string {
  const value = raw.trim();
  if (value.startsWith("gid://shopify/Product/")) return value;
  return `gid://shopify/Product/${value.replace(/\D/g, "")}`;
}

function makeCode(): string {
  return `BF50-${randomBytes(4).toString("hex").toUpperCase()}`;
}

function redactSecrets(value: string): string {
  let out = value;
  const secrets = [
    process.env.SHOPIFY_CLIENT_SECRET?.trim(),
    process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim(),
    cachedShopifyToken?.token,
  ];
  for (const secret of secrets) {
    if (secret) out = out.split(secret).join("[redacted]");
  }
  return out;
}

function logJournalBonusError(message: string, detail?: unknown) {
  if (detail === undefined) {
    console.error(`[journal-bonus] ${message}`);
    return;
  }
  const safeDetail = typeof detail === "string" ? redactSecrets(detail) : detail;
  console.error(`[journal-bonus] ${message}`, safeDetail);
}

export function resetShopifyTokenCache() {
  cachedShopifyToken = null;
}

async function fetchClientCredentialsToken(): Promise<string | null> {
  const credentials = clientCredentials();
  const domain = shopifyDomain();
  if (!credentials || !domain) {
    logJournalBonusError("Shopify client credentials are incomplete");
    return null;
  }

  if (
    cachedShopifyToken &&
    cachedShopifyToken.clientId === credentials.clientId &&
    Date.now() < cachedShopifyToken.expiresAt - TOKEN_REFRESH_SKEW_MS
  ) {
    return cachedShopifyToken.token;
  }

  try {
    const response = await fetch(`https://${domain}/admin/oauth/access_token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
      }),
    });

    if (!response.ok) {
      let errorCode = "";
      try {
        const payload = (await response.json()) as { error?: unknown; error_description?: unknown };
        if (typeof payload.error === "string") errorCode = payload.error;
        else if (typeof payload.error_description === "string") errorCode = payload.error_description;
      } catch {
        errorCode = "";
      }
      logJournalBonusError(
        `Shopify token request failed with HTTP ${response.status}${errorCode ? `: ${redactSecrets(errorCode)}` : ""}`,
      );
      return null;
    }

    const payload = (await response.json()) as { access_token?: unknown; expires_in?: unknown };
    const token = typeof payload.access_token === "string" ? payload.access_token.trim() : "";
    const expiresIn = typeof payload.expires_in === "number" ? payload.expires_in : Number(payload.expires_in);
    if (!token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
      logJournalBonusError("Shopify token response was missing an access token or expiry");
      return null;
    }

    cachedShopifyToken = {
      token,
      expiresAt: Date.now() + expiresIn * 1000,
      clientId: credentials.clientId,
    };
    return token;
  } catch (error) {
    logJournalBonusError(
      "Shopify token request threw",
      error instanceof Error ? redactSecrets(error.message) : "unknown error",
    );
    return null;
  }
}

export async function getShopifyAccessToken(): Promise<string | null> {
  const adminToken = staticAdminToken();
  if (adminToken) return adminToken;
  if (!clientCredentials()) return null;
  return fetchClientCredentialsToken();
}

async function createShopifyJournalCode(code: string): Promise<boolean> {
  const domain = shopifyDomain();
  const token = await getShopifyAccessToken();
  if (!token) {
    logJournalBonusError("Shopify access token was unavailable, so no journal gift code was issued");
    return false;
  }

  const version = shopifyApiVersion();
  const productId = productGid(process.env.SHOPIFY_JOURNAL_PRODUCT_ID!);
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + CODE_LIFETIME_MS);

  const response = await fetch(`https://${domain}/admin/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({
      query: `mutation CreateJournalBonus($basicCodeDiscount: DiscountCodeBasicInput!) {
        discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
          codeDiscountNode { id }
          userErrors { field message }
        }
      }`,
      variables: {
        basicCodeDiscount: {
          title: `Master Class journal gift ${code}`,
          code,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          usageLimit: 1,
          appliesOncePerCustomer: true,
          customerSelection: { all: true },
          customerGets: {
            value: { percentage: 0.5 },
            items: { products: { productsToAdd: [productId] } },
          },
        },
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    logJournalBonusError(`Shopify discount request failed with HTTP ${response.status}`, body.slice(0, 500));
    return false;
  }

  const payload = (await response.json()) as {
    errors?: { message?: string }[];
    data?: {
      discountCodeBasicCreate?: {
        codeDiscountNode?: { id?: string } | null;
        userErrors?: { field?: string[]; message?: string }[];
      };
    };
  };

  if (payload.errors?.length) {
    logJournalBonusError("Shopify discount GraphQL errors", payload.errors);
    return false;
  }

  const created = payload.data?.discountCodeBasicCreate;
  if (created?.userErrors?.length) {
    logJournalBonusError("Shopify discount user errors", created.userErrors);
    return false;
  }
  if (!created?.codeDiscountNode?.id) {
    logJournalBonusError("Shopify discount create returned no discount id");
    return false;
  }
  return true;
}

export async function issueJournalBonusCode(): Promise<string | null> {
  if (shopifyReady()) {
    if (!(await getShopifyAccessToken())) return null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const code = makeCode();
      try {
        if (await createShopifyJournalCode(code)) return code;
      } catch (error) {
        logJournalBonusError("Shopify discount create threw", error instanceof Error ? error.message : error);
        break;
      }
    }
    logJournalBonusError("Shopify did not issue a journal gift code");
    return null;
  }

  logJournalBonusError(
    "Shopify journal gift is not configured. Need SHOPIFY_STORE_DOMAIN, SHOPIFY_JOURNAL_PRODUCT_ID, and either SHOPIFY_ADMIN_ACCESS_TOKEN or SHOPIFY_CLIENT_ID plus SHOPIFY_CLIENT_SECRET.",
  );

  const fallback = process.env.JOURNAL_BONUS_CODE?.trim();
  if (fallback) {
    logJournalBonusError("Using JOURNAL_BONUS_CODE fallback. That shared code is not unique or single-use.");
    return fallback;
  }
  return null;
}

/**
 * Creates or reuses a journal gift code when JOURNAL_BONUS_ENABLED is true.
 * Returns the enrollment unchanged when the flag is off, or when no code can be issued.
 * Never throws into the signup path.
 */
export async function ensureJournalBonusCode(enrollment: EnrollmentRow): Promise<EnrollmentRow> {
  if (!journalBonusEnabled()) return enrollment;

  try {
    const existing = journalBonusCodeFromEnrollment(enrollment);
    if (existing) return enrollment;

    const code = await issueJournalBonusCode();
    if (!code) return enrollment;

    const metadata = {
      ...(enrollment.metadata ?? {}),
      journalBonusCode: code,
    };

    const updated = await getSupabase()
      .from("bfmc_enrollments")
      .update({ metadata })
      .eq("id", enrollment.id)
      .select("*")
      .maybeSingle();

    if (updated.error || !updated.data) {
      logJournalBonusError("Could not save the journal gift code", updated.error?.message ?? "no row returned");
      return enrollment;
    }
    return updated.data as EnrollmentRow;
  } catch (error) {
    logJournalBonusError("Journal gift setup failed", error instanceof Error ? error.message : error);
    return enrollment;
  }
}
