import { NextResponse } from "next/server";
import crypto from "crypto";
import { ensureDbSchema, getPool, isDbConfigured } from "@/lib/db";
import { checkRateLimit, getClientIp, logSecurityEvent, verifySameOrigin } from "@/lib/security";

const ALLOWED_REASONS = new Set([
  "Шахрайство",
  "Неправильний опис",
  "Неіснуючий товар",
  "Невідповідність фото",
  "Неякісна комунікація",
  "Інше",
]);

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "reports", 5, 15 * 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const targetType = body?.targetType === "offer" ? "offer" : "request";
    const targetId = String(body?.targetId ?? "").trim().slice(0, 64);
    const rawReason = String(body?.reason ?? "").trim();
    const reason = ALLOWED_REASONS.has(rawReason) ? rawReason : "Інше";
    const comment = String(body?.comment ?? "").trim().slice(0, 500);

    if (!targetId || !/^[a-z0-9-]+$/i.test(targetId)) {
      return NextResponse.json({ ok: false, error: "Некоректний ідентифікатор." }, { status: 400 });
    }

    const id = `rep-${crypto.randomBytes(4).toString("hex")}`;
    if (isDbConfigured()) {
      await ensureDbSchema();
      await getPool().query(
        "INSERT INTO reports (id, target_type, target_id, reason, comment) VALUES ($1,$2,$3,$4,$5)",
        [id, targetType, targetId, reason, comment]
      );
    }

    logSecurityEvent("user_report_submitted", { id, targetType, targetId, reason, ip: getClientIp(req) });

    return NextResponse.json({
      ok: true,
      id,
      message: "Скаргу прийнято. Ми перевіримо це звернення.",
    }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Не вдалося надіслати скаргу." }, { status: 400 });
  }
}
