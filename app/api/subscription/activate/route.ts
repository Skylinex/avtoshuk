import { NextResponse } from "next/server";
import {
  isSubscriptionConfigured,
  isValidAccessCode,
  PRO_COOKIE_NAME,
  signProToken,
} from "@/lib/subscription";
import {
  checkRateLimit,
  getClientIp,
  logSecurityEvent,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  // Strict brute-force protection: max 5 attempts per 15 minutes per IP
  const limitErr = checkRateLimit(req, "sub-activate", 5, 15 * 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const code = String(body?.code ?? "").trim();

    if (!isSubscriptionConfigured()) {
      logSecurityEvent("subscription_unconfigured", { ip: getClientIp(req) });
      return NextResponse.json(
        { ok: false, error: "Підписки ще не активовані на сервері (SUBSCRIPTION_SECRET / PRO_ACCESS_CODES)." },
        { status: 503 }
      );
    }

    if (!isValidAccessCode(code)) {
      logSecurityEvent("invalid_subscription_code", { ip: getClientIp(req) });
      return NextResponse.json(
        { ok: false, error: "Невірний код підписки. Перевірте правильність або зверніться для оформлення." },
        { status: 403 }
      );
    }

    const token = signProToken(code);
    if (!token) {
      return NextResponse.json({ ok: false, error: "Помилка підпису сесії." }, { status: 503 });
    }

    logSecurityEvent("subscription_activated", { ip: getClientIp(req) });

    const res = NextResponse.json({
      ok: true,
      message: "Підписку активовано! Контакти покупців відкрито.",
    });
    res.cookies.set(PRO_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка перевірки коду." }, { status: 400 });
  }
}
