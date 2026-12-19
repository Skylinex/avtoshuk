import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { setRequestStatus } from "@/lib/requests-store";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Потрібно увійти в акаунт." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const status = body?.status === "closed" ? "closed" : "open";
    const ok = await setRequestStatus(id, user.id, status);
    if (!ok) {
      return NextResponse.json({ ok: false, error: "Заявку не знайдено або немає доступу." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, status });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка оновлення статусу." }, { status: 400 });
  }
}
