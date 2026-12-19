"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

export default function OfferDecisionButtons({
  requestId,
  offerId,
  status,
  canDecide,
  canWithdraw,
}: {
  requestId: string;
  offerId: string;
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  canDecide: boolean;
  canWithdraw: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  if (!canDecide && !canWithdraw) return null;
  if (status === "withdrawn") return null;

  async function decide(decision: "accept" | "reject") {
    if (busy) return;
    setBusy(decision);
    setError("");
    try {
      const res = await fetch(
        `/api/requests/${encodeURIComponent(requestId)}/offers/${encodeURIComponent(offerId)}/decision`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Не вдалося оновити статус.");
        return;
      }
      if (decision === "accept") {
        trackEvent("hero_cta_click", { location: "offer_accept" });
      }
      router.refresh();
    } catch {
      setError("Помилка мережі. Спробуйте ще раз.");
    } finally {
      setBusy(null);
    }
  }

  async function withdraw() {
    if (busy) return;
    setBusy("withdraw");
    setError("");
    try {
      const res = await fetch(
        `/api/requests/${encodeURIComponent(requestId)}/offers/${encodeURIComponent(offerId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Не вдалося відкликати пропозицію.");
        return;
      }
      router.refresh();
    } catch {
      setError("Помилка мережі. Спробуйте ще раз.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {canDecide && status === "pending" && (
          <>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => decide("accept")}
              className="min-h-[36px] px-3.5 rounded-[10px] bg-[#16B887] hover:bg-[#129b72] disabled:opacity-50 text-white text-xs font-semibold transition"
            >
              {busy === "accept" ? "Зберігаємо…" : "✓ Прийняти пропозицію"}
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => decide("reject")}
              className="min-h-[36px] px-3 rounded-[10px] border border-[#E2E8F0] hover:border-[#EF4444]/50 text-[#64748B] hover:text-[#EF4444] disabled:opacity-50 text-xs font-medium transition"
            >
              {busy === "reject" ? "…" : "Відхилити"}
            </button>
          </>
        )}
        {canWithdraw && status === "pending" && (
          <button
            type="button"
            disabled={busy !== null}
            onClick={withdraw}
            className="min-h-[36px] px-3 rounded-[10px] border border-[#E2E8F0] hover:border-[#EF4444]/50 text-[#64748B] hover:text-[#EF4444] disabled:opacity-50 text-xs font-medium transition"
          >
            {busy === "withdraw" ? "Відкликаємо…" : "Відкликати свою пропозицію"}
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-[#EF4444]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
