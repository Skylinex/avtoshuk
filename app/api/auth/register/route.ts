import { NextResponse } from "next/server";
import {
  createUser,
  findUserByEmail,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp, logSecurityEvent, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "auth-register", 6, 15 * 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 120);
    const password = String(body?.password ?? "");
    const name = String(body?.name ?? "").trim().slice(0, 80);
    const phone = String(body?.phone ?? "").trim().slice(0, 60);
    const city = String(body?.city ?? "Київ").trim().slice(0, 60);
    const role = body?.role === "supplier" ? "supplier" : "buyer";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Вкажіть коректний email." }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { ok: false, error: "Пароль має містити від 8 до 128 символів." },
        { status: 400 }
      );
    }
    if (name.length < 2) {
      return NextResponse.json({ ok: false, error: "Вкажіть імʼя або назву магазину." }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "Акаунт з таким email уже існує. Увійдіть." },
        { status: 409 }
      );
    }

    const user = await createUser({ email, password, role, name, phone, city });
    const token = signSessionToken(user.id);
    if (!token) {
      return NextResponse.json(
        { ok: false, error: "Сервер не налаштований для сесій (SUBSCRIPTION_SECRET)." },
        { status: 503 }
      );
    }

    logSecurityEvent("user_registered", { role: user.role, ip: getClientIp(req) });

    const res = NextResponse.json({
      ok: true,
      user,
      redirectTo: user.role === "supplier" ? "/supplier" : "/cabinet",
    }, { status: 201 });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Не вдалося зареєструватися." }, { status: 400 });
  }
}
