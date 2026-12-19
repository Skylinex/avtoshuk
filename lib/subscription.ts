import crypto from "crypto";
import { cookies } from "next/headers";

export const PRO_COOKIE_NAME = "avtoshuk_pro";

function getSecret() {
  return process.env.SUBSCRIPTION_SECRET || process.env.VERCEL_PROJECT_ID || "avtoshuk-dev-secret-change-me";
}

function getAllowedCodes(): string[] {
  const raw = process.env.PRO_ACCESS_CODES || "";
  return raw
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

export function isValidAccessCode(input: string): boolean {
  const code = input.trim().toUpperCase();
  if (!code) return false;
  const allowed = getAllowedCodes();
  if (allowed.length === 0) return false;
  return allowed.some((c) => c === code);
}

export function signProToken(code: string): string {
  const payload = `${code.toUpperCase()}.${Date.now()}`;
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyProToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [code, ts, sig] = parts;
  if (!code || !ts || !sig) return false;
  const payload = `${code}.${ts}`;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  if (sig.length !== expected.length) return false;
  const validSig = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!validSig) return false;
  // Expire after 30 days
  const ageMs = Date.now() - Number(ts);
  if (!Number.isFinite(ageMs) || ageMs > 1000 * 60 * 60 * 24 * 30) return false;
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
