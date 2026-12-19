import { NextResponse } from "next/server";
import { createRequest } from "@/lib/requests-store";
import { getCurrentUser } from "@/lib/auth";
import {
  checkRateLimit,
  escapeHtml,
  getClientIp,
  logSecurityEvent,
  sanitizeVin,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "lead", 8, 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const kind = body?.kind === "partner" ? "partner" : "part";
    const contact = String(body?.contact ?? "").trim().slice(0, 120);
    const city = String(body?.city ?? "Київ").trim().slice(0, 80);
    const car = String(body?.car ?? "").trim().slice(0, 120);
    const part = String(body?.part ?? "").trim().slice(0, 300);
    const name = String(body?.name ?? "").trim().slice(0, 120);
    const vin = sanitizeVin(body?.vin);
    const conditionPref = String(body?.conditionPref ?? "any").trim().slice(0, 30);
    const budget = String(body?.budget ?? "").trim().slice(0, 40);
    const deliveryPref = String(body?.deliveryPref ?? "Нова пошта").trim().slice(0, 40);

    if (contact.length < 5) {
      return NextResponse.json(
        { ok: false, error: "Вкажіть коректний телефон або Telegram (мін. 5 символів)." },
        { status: 400 }
      );
    }

    if (kind === "part" && (!car || !part)) {
      return NextResponse.json(
        { ok: false, error: "Вкажіть авто та потрібну запчастину." },
        { status: 400 }
      );
    }

    if (kind === "partner" && (!name || !part)) {
      return NextResponse.json(
        { ok: false, error: "Вкажіть назву бізнесу та спеціалізацію." },
        { status: 400 }
      );
    }

    let requestId: string | null = null;
    if (kind === "part") {
      const user = await getCurrentUser();
      const created = await createRequest({
        car,
        vin,
        part,
        city,
        contact,
        ownerId: user?.id ?? null,
        conditionPref,
        budget,
        deliveryPref,
      });
      requestId = created.id;
    }

    const lines =
      kind === "partner"
        ? [
            "🏢 <b>Нова заявка партнера (СТО / Розборка)</b>",
            `Назва: ${escapeHtml(name)}`,
            `Місто: ${escapeHtml(city)}`,
            `Спеціалізація: ${escapeHtml(part)}`,
            `Контакт: ${escapeHtml(contact)}`,
          ]
        : [
            "🔎 <b>Нова заявка на запчастину — Автошук</b>",
            `Авто: ${escapeHtml(car)}`,
            `VIN: ${escapeHtml(vin || "—")}`,
            `Що потрібно: ${escapeHtml(part)}`,
            `Місто: ${escapeHtml(city)}`,
            `Контакт: ${escapeHtml(contact)}`,
            requestId ? `Дашборд: https://avtoshuk.com/zayavky/${encodeURIComponent(requestId)}` : "",
          ].filter(Boolean);

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    let deliveredToTelegram = false;

    if (token && chatId) {
      const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
        }),
      });
      deliveredToTelegram = tgRes.ok;
    }

    return NextResponse.json({
      ok: true,
      deliveredToTelegram,
      requestId,
      requestUrl: requestId ? `/zayavky/${requestId}` : null,
      message:
        kind === "partner"
          ? "Заявку партнера прийнято! Скоро зв'яжемося для підключення."
          : "Заявку опубліковано на дашборді! Постачальники вже можуть пропонувати ціни в коментарях.",
    });
  } catch {
    logSecurityEvent("malformed_lead_payload", { ip: getClientIp(req) });
    return NextResponse.json({ ok: false, error: "Не вдалося обробити заявку. Спробуйте ще раз." }, { status: 400 });
  }
}
