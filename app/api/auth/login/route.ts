import { NextResponse } from "next/server";
import {
  findUserByEmail,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp, logSecurityEvent, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "auth-login", 10, 15 * 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 120);
    const password = String(body?.password ?? "");

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "Введіть email та пароль." }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      logSecurityEvent("failed_login", { ip: getClientIp(req) });
      return NextResponse.json({ ok: false, error: "Невірний email або пароль." }, { status: 401 });
    }

    const token = signSessionToken(user.id);
    if (!token) {
      return NextResponse.json(
        { ok: false, error: "Сервер не налаштований для сесій (SUBSCRIPTION_SECRET)." },
        { status: 503 }
      );
    }

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        phone: user.phone,
        city: user.city,
        isPro: user.isPro,
      },
      redirectTo: user.role === "supplier" ? "/supplier" : "/cabinet",
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка входу." }, { status: 400 });
  }
}
