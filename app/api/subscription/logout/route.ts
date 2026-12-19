import { NextResponse } from "next/server";
import { PRO_COOKIE_NAME } from "@/lib/subscription";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const res = NextResponse.json({ ok: true });
  res.cookies.set(PRO_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
