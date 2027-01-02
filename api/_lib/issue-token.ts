import { generateToken, hashToken, tokenExpiryIso } from "./tokens.js";
import { getSupabase } from "./supabase.js";

export async function issueConfirmToken(
  enrollmentId: string,
  purpose: "confirm" | "signin",
  existingMetadata?: Record<string, unknown> | null,
): Promise<{ token: string | null; error: string | null }> {
  const token = generateToken();
  const tokenHash = hashToken(token);
  const expiresAt = tokenExpiryIso(24);

  const metadata = {
    ...(existingMetadata ?? {}),
    accessTokenPurpose: purpose,
  };

  const { error } = await getSupabase()
    .from("bfmc_enrollments")
    .update({
      confirm_token_hash: tokenHash,
      confirm_token_expires_at: expiresAt,
      metadata,
    })
    .eq("id", enrollmentId)
    .select("id")
    .maybeSingle();

  if (error) {
    return { token: null, error: error.message };
  }
  // An empty 201/204 is success. The row is saved even when the backend returns no body.
  return { token, error: null };
}
