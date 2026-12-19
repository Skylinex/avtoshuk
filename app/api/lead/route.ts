import { NextResponse } from "next/server";
import { createRequest } from "@/lib/requests-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const kind = body?.kind === "partner" ? "partner" : "part";
    const contact = String(body?.contact ?? "").trim().slice(0, 120);
    const city = String(body?.city ?? "Київ").trim().slice(0, 80);

    if (!contact) {
      return NextResponse.json({ ok: false, error: "Вкажіть телефон або Telegram для відповіді." }, { status: 400 });
    }

    let requestId: string | null = null;
    if (kind === "part") {
      const car = String(body?.car ?? "").trim() || "Не вказано";
      const part = String(body?.part ?? "").trim() || "Запчастина";
      const vin = String(body?.vin ?? "").trim();
      const created = await createRequest({ car, vin, part, city, contact });
      requestId = created.id;
    }

    const lines =
      kind === "partner"
        ? [
            "🏢 <b>Нова заявка партнера (СТО / Розборка)</b>",
            `Назва: ${String(body?.name ?? "—").slice(0, 120)}`,
            `Місто: ${city || "—"}`,
            `Спеціалізація: ${String(body?.part ?? "—").slice(0, 200)}`,
            `Контакт: ${contact}`,
          ]
        : [
            "🔎 <b>Нова заявка на запчастину — Автошук</b>",
            `Авто: ${String(body?.car ?? "—").slice(0, 120)}`,
            `VIN: ${String(body?.vin ?? "—").slice(0, 32)}`,
            `Що потрібно: ${String(body?.part ?? "—").slice(0, 300)}`,
            `Місто: ${city || "—"}`,
            `Контакт: ${contact}`,
            requestId ? `Дашборд: https://avtoshuk.com/zayavky/${requestId}` : "",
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
    return NextResponse.json({ ok: false, error: "Не вдалося обробити заявку. Спробуйте ще раз." }, { status: 500 });
  }
}
