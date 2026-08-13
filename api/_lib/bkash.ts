export const BKASH_BASE_URL = process.env.BKASH_BASE_URL || "https://tokenized.sandbox.bka.sh/v1.2.0-beta";
const BKASH_APP_KEY = process.env.BKASH_APP_KEY || "";
const BKASH_APP_SECRET = process.env.BKASH_APP_SECRET || "";
const BKASH_USERNAME = process.env.BKASH_USERNAME || "";
const BKASH_PASSWORD = process.env.BKASH_PASSWORD || "";

export function isBkashConfigured() {
  return Boolean(BKASH_APP_KEY && BKASH_APP_SECRET && BKASH_USERNAME && BKASH_PASSWORD);
}

export { BKASH_APP_KEY };

// Best-effort cache. On Vercel this MAY persist across requests on a warm
// instance (nice speedup), but must never be relied on for correctness —
// every call below re-grants if it's missing/expired, which always works
// correctly even on a fresh cold start.
let bkashTokenCache: { idToken: string; expiresAt: number } | null = null;

export async function getBkashToken(): Promise<string> {
  if (bkashTokenCache && bkashTokenCache.expiresAt > Date.now() + 30_000) {
    return bkashTokenCache.idToken;
  }
  const res = await fetch(`${BKASH_BASE_URL}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username: BKASH_USERNAME,
      password: BKASH_PASSWORD,
    },
    body: JSON.stringify({
      app_key: BKASH_APP_KEY,
      app_secret: BKASH_APP_SECRET,
    }),
  });
  const data: any = await res.json();
  if (!data || !data.id_token) {
    throw new Error(data?.msg || data?.message || "bKash token grant failed");
  }
  bkashTokenCache = {
    idToken: data.id_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3300) * 1000,
  };
  return bkashTokenCache.idToken;
}
