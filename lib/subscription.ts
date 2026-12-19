import crypto from "crypto";
import { cookies } from "next/headers";

export const PRO_COOKIE_NAME = "avtoshuk_pro";

/**
 * Paywall is disabled during launch so buyers & suppliers connect for free.
 * Set PRO_GATE_ENABLED=true in environment variables to re-enable subscription gating.
 */
export function isPaywallEnabled(): boolean {
  return process.env.PRO_GATE_ENABLED === "true";
}

function getSecret(): string | null {
  const s = process.env.SUBSCRIPTION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV !== "production") return "local-dev-only-insecure-secret";
  // Fail closed in production if SUBSCRIPTION_SECRET is not configured
  return null;
}

function getAllowedCodes(): string[] {
  const raw = process.env.PRO_ACCESS_CODES || "";
  return raw
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

function sha256(val: string): Buffer {
  return crypto.createHash("sha256").update(val).digest();
}

export function isSubscriptionConfigured(): boolean {
  return Boolean(getSecret() && getAllowedCodes().length > 0);
}

export function isValidAccessCode(input: string): boolean {
  const code = input.trim().toUpperCase();
  if (!code || code.length > 64) return false;
  const allowed = getAllowedCodes();
  if (allowed.length === 0) return false;
  const inputHash = sha256(code);
  let match = false;
  for (const c of allowed) {
    if (crypto.timingSafeEqual(inputHash, sha256(c))) {
      match = true;
    }
  }
  return match;
}

export function signProToken(code: string): string | null {
  const secret = getSecret();
  if (!secret) return null;
  const payload = `${crypto.createHash("sha256").update(code.toUpperCase()).digest("hex").slice(0, 12)}.${Date.now()}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyProToken(token: string | undefined): boolean {
  const secret = getSecret();
  if (!secret || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [codeHash, ts, sig] = parts;
  if (!codeHash || !ts || !sig) return false;
  const payload = `${codeHash}.${ts}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  if (sig.length !== expected.length) return false;
  const validSig = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!validSig) return false;
  const ageMs = Date.now() - Number(ts);
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 1000 * 60 * 60 * 24 * 30) return false;
  return true;
}

export async function hasActiveSubscription(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(PRO_COOKIE_NAME)?.value;
  return verifyProToken(token);
}

export function maskContact(raw: string): string {
  const s = raw.trim();
  if (!s) return "Приховано";
  if (s.startsWith("@")) {
    const body = s.slice(1);
    if (body.length <= 3) return "@***";
    return `@${body.slice(0, 2)}***${body.slice(-1)}`;
  }
  const digits = s.replace(/\D/g, "");
  if (digits.length >= 9) {
    return `${s.startsWith("+") ? "+" : ""}${digits.slice(0, 3)} ** *** ** ${digits.slice(-2)}`;
  }
  if (s.includes("@")) {
    const [u, d] = s.split("@");
    return `${u.slice(0, 2)}***@${d}`;
  }
  return `${s.slice(0, 2)}***`;
}
