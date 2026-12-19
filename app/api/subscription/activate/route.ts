import { NextResponse } from "next/server";
import { isValidAccessCode, PRO_COOKIE_NAME, signProToken } from "@/lib/subscription";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = String(body?.code ?? "").trim();

    if (!isValidAccessCode(code)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            process.env.PRO_ACCESS_CODES
              ? "Невірний код підписки. Перевірте правильність або зверніться для оформлення."
              : "Коди доступу ще не налаштовані адміністратором (змінна PRO_ACCESS_CODES).",
        },
        { status: 403 }
      );
    }

    const token = signProToken(code);
    const res = NextResponse.json({ ok: true, message: "Підписку активовано! Контакти покупців відкрито." });
    res.cookies.set(PRO_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка перевірки коду." }, { status: 500 });
  }
}
