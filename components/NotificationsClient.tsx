"use client";
import { useState } from "react";
import Link from "next/link";
import type { NotificationItem } from "@/lib/marketplace";

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("uk-UA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationsClient({
  initial,
}: {
  initial: NotificationItem[];
}) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState(false);

  const unreadCount = items.filter((n) => !n.isRead).length;

  async function markRead(ids?: string[]) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ids ? { ids } : {}),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((n) => (!ids || ids.includes(n.id) ? { ...n, isRead: true } : n))
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm text-[#64748B]">
          Непрочитаних:{" "}
          <strong className={unreadCount > 0 ? "text-[#168FE0]" : "text-[#101C2C]"}>
            {unreadCount}
          </strong>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => markRead()}
            className="min-h-[38px] px-3.5 rounded-[10px] border border-[#E2E8F0] bg-white hover:border-[#168FE0] text-xs font-semibold text-[#101C2C] disabled:opacity-50 transition"
          >
            Позначити всі як прочитані
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD5E1] rounded-2xl p-8 text-center space-y-2">
          <div className="text-sm font-semibold text-[#101C2C]">Сповіщень поки немає</div>
          <p className="text-xs text-[#64748B]">
            Тут зʼявлятимуться нові пропозиції продавців та оновлення статусу ваших заявок.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-4 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.isRead
                  ? "bg-white border-[#E2E8F0]"
                  : "bg-[#168FE0]/[0.05] border-[#168FE0]/35"
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#168FE0] shrink-0" aria-label="Непрочитане" />
                  )}
                  <span className="text-sm font-bold text-[#101C2C]">{n.title}</span>
                  <span className="text-[11px] text-[#64748B]">{formatDate(n.createdAt)}</span>
                </div>
                <p className="text-xs text-[#334155] leading-relaxed">{n.body}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => markRead([n.id])}
                    className="min-h-[36px] px-3 rounded-[10px] border border-[#E2E8F0] bg-white text-[11px] font-medium text-[#64748B] hover:text-[#101C2C]"
                  >
                    Прочитано
                  </button>
                )}
                <Link
                  href={n.href}
                  onClick={() => {
                    if (!n.isRead) void markRead([n.id]);
                  }}
                  className="inline-flex items-center min-h-[36px] px-3.5 rounded-[10px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Відкрити →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
