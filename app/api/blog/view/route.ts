import { NextResponse } from "next/server";
import { postBySlug } from "@/lib/posts";
import { incrementBlogView } from "@/lib/blog-views";
import { checkRateLimit, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "blog-view", 40, 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const slug = String(body?.slug ?? "").trim();
    if (!postBySlug(slug)) {
      return NextResponse.json({ ok: false, error: "Статтю не знайдено." }, { status: 404 });
    }
    const views = await incrementBlogView(slug);
    return NextResponse.json({ ok: true, slug, views });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка запису перегляду." }, { status: 400 });
  }
}
