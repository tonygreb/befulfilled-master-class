import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { STORAGE_BUCKET } from "../../shared/course.js";
import { hasEdgeBackendEnv } from "./env.js";

export type EnrollmentRow = {
  id: string;
  email: string;
  first_name: string | null;
  source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  ip_address: string | null;
  access_token: string;
  completed_weeks: number[] | null;
  enrolled_at: string;
  completed_at: string | null;
  metadata: Record<string, unknown> | null;
  email_confirmed_at: string | null;
  confirm_token_hash: string | null;
  confirm_token_expires_at: string | null;
  confirmed_ip: string | null;
  timezone: string | null;
  last_week_emailed: number;
  last_email_sent_at: string | null;
};

let client: SupabaseClient | null = null;
let clientMode: "edge" | "direct" | null = null;

function createEdgeProxyFetch(backendUrl: string, backendSecret: string): typeof fetch {
  return async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const reqUrl = new URL(rawUrl);

    if (!reqUrl.pathname.startsWith("/rest/v1/")) {
      throw new Error(`Unsupported edge proxy path: ${reqUrl.pathname}`);
    }

    const restPath = reqUrl.pathname.slice("/rest/v1/".length).replace(/^\/+/, "");
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();

    const forwardedHeaders: Record<string, string> = {};
    const headerSource = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    headerSource.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== "apikey" && lower !== "authorization" && lower !== "host") {
        forwardedHeaders[key] = value;
      }
    });

    if (method === "POST" || method === "PATCH" || method === "PUT" || method === "DELETE") {
      preferRepresentation(forwardedHeaders);
    }

    let body: string | undefined;
    if (init?.body !== undefined && init?.body !== null) {
      body = typeof init.body === "string" ? init.body : String(init.body);
    }

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bfmc-secret": backendSecret,
      },
      body: JSON.stringify({
        action: "rest",
        path: restPath,
        method,
        query: reqUrl.search,
        body,
        headers: forwardedHeaders,
      }),
    });

    return relayBackendResponse(response);
  };
}

function preferRepresentation(headers: Record<string, string>) {
  const existingKey = Object.keys(headers).find((key) => key.toLowerCase() === "prefer");
  const current = existingKey ? headers[existingKey] : "";
  const parts = current
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part && !/^return=/i.test(part));
  parts.push("return=representation");
  if (existingKey && existingKey !== "Prefer") delete headers[existingKey];
  headers.Prefer = parts.join(", ");
}

async function relayBackendResponse(response: Response): Promise<Response> {
  if (response.status === 204 || response.status === 205 || response.status === 304) {
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
    });
  }

  const text = await response.text();
  if ((response.status === 201 || response.status === 200) && text.trim() === "") {
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
    });
  }

  const headers = new Headers();
  const contentType = response.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  return new Response(text, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function getSupabase(): SupabaseClient {
  if (hasEdgeBackendEnv()) {
    const backendUrl = process.env.BFMC_BACKEND_URL!.trim();
    const backendSecret = process.env.BFMC_BACKEND_SECRET!.trim();
    const baseUrl = process.env.SUPABASE_URL?.trim() || "https://osieiwwsyqanafqkyrbj.supabase.co";
    if (!client || clientMode !== "edge") {
      client = createClient(baseUrl, "edge-proxy-placeholder", {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { fetch: createEdgeProxyFetch(backendUrl, backendSecret) },
      });
      clientMode = "edge";
    }
    return client;
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("Missing backend configuration");
  }
  if (!client || clientMode !== "direct") {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    clientMode = "direct";
  }
  return client;
}

export async function createSignedAssetUrl(
  objectPath: string,
  expiresIn: number,
  download?: string | boolean,
): Promise<{ signedUrl: string | null; error: string | null }> {
  if (hasEdgeBackendEnv()) {
    const backendUrl = process.env.BFMC_BACKEND_URL!.trim();
    const backendSecret = process.env.BFMC_BACKEND_SECRET!.trim();
    try {
      const response = await fetch(backendUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bfmc-secret": backendSecret,
        },
        body: JSON.stringify({
          action: "sign",
          objectPath,
          expiresIn,
          download,
        }),
      });
      const data = (await response.json()) as { signedUrl?: string; error?: string };
      if (!response.ok || !data.signedUrl) {
        return { signedUrl: null, error: data.error || "Could not sign asset." };
      }
      return { signedUrl: data.signedUrl, error: null };
    } catch {
      return { signedUrl: null, error: "Could not reach asset signer." };
    }
  }

  const { data, error } = await getSupabase().storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(objectPath, expiresIn, download ? { download } : undefined);
  if (error || !data?.signedUrl) {
    return { signedUrl: null, error: error?.message || "Could not sign asset." };
  }
  return { signedUrl: data.signedUrl, error: null };
}

export function completedWeeksFromEnrollment(row: EnrollmentRow): number[] {
  const fromColumn = Array.isArray(row.completed_weeks) ? row.completed_weeks : [];
  const valid = fromColumn
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12);
  return [...new Set(valid)].sort((a, b) => a - b);
}
