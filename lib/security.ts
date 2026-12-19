import { NextResponse } from "next/server";

const ALLOWED_ORIGINS = new Set([
  "https://avtoshuk.com",
  "https://www.avtoshuk.com",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
]);

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  return req.headers.get("x-real-ip")?.trim().slice(0, 64) || "unknown";
}

export function logSecurityEvent(event: string, details: Record<string, unknown>) {
  console.warn(
    JSON.stringify({
      type: "SECURITY",
      ts: new Date().toISOString(),
      event,
      ...details,
    })
  );
}

/**
 * Basic CSRF / CORS Origin validation for state-changing requests.
 * Rejects requests that explicitly carry a disallowed Origin header.
 */
export function verifySameOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) return null; // same-origin curl / non-browser clients without Origin
  const host = req.headers.get("host");
  try {
    const oUrl = new URL(origin);
    if (host && oUrl.host === host) return null;
  } catch {
    // invalid origin URL
  }
  if (ALLOWED_ORIGINS.has(origin)) return null;
  // Allow Vercel preview deployments for this project only
  if (/^https:\/\/avtoshuk-[a-z0-9-]+-avtoshuk\.vercel\.app$/i.test(origin)) return null;

  logSecurityEvent("blocked_origin", { origin, host, path: req.url, ip: getClientIp(req) });
  return NextResponse.json({ ok: false, error: "Заборонене джерело запиту." }, { status: 403 });
}

type BucketEntry = { count: number; resetAt: number };
const buckets = new Map<string, BucketEntry>();

export function checkRateLimit(
  req: Request,
  name: string,
  maxRequests: number,
  windowMs: number
): NextResponse | null {
  const ip = getClientIp(req);
  const key = `${name}:${ip}`;
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    // Occasional cleanup to prevent unbounded growth
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (now > v.resetAt) buckets.delete(k);
      }
    }
    return null;
  }

  entry.count += 1;
  if (entry.count > maxRequests) {
    logSecurityEvent("rate_limit_exceeded", { bucket: name, ip, count: entry.count });
    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return NextResponse.json(
      { ok: false, error: "Забагато запитів. Спробуйте трохи пізніше." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }
  return null;
}

export function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function sanitizeVin(raw: unknown): string {
  return String(raw ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-HJ-NPR-Z0-9]/g, "")
    .slice(0, 17);
}
