import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  countUnreadNotifications,
  listNotificationsForUser,
  markNotificationsRead,
} from "@/lib/marketplace";
import { checkRateLimit, verifySameOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limitErr = checkRateLimit(req, "notif-get", 60, 60_000);
  if (limitErr) return limitErr;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Потрібно увійти в акаунт." }, { status: 401 });
  }

  const [notifications, unreadCount] = await Promise.all([
    listNotificationsForUser(user.id),
    countUnreadNotifications(user.id),
  ]);

  return NextResponse.json({ ok: true, unreadCount, notifications });
}

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "notif-post", 30, 60_000);
  if (limitErr) return limitErr;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Потрібно увійти в акаунт." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const ids = Array.isArray(body?.ids) ? body.ids : undefined;
    const updated = await markNotificationsRead(user.id, ids);
    const unreadCount = await countUnreadNotifications(user.id);
    return NextResponse.json({ ok: true, updated, unreadCount });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка оновлення сповіщень." }, { status: 400 });
  }
}
