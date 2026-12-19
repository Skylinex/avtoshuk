"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubscriptionBox({ active }: { active: boolean }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function activate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch("/api/subscription/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка активації");
      setMsg(data.message);
      setCode("");
      router.refresh();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Помилка активації");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/subscription/logout", { method: "POST" });
    router.refresh();
  }

  if (active) {
    return (
      <div className="bg-[#168FE0]/10 border border-[#168FE0]/40 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#168FE0]">✓ Ваша бізнес-підписка активна</div>
          <p className="text-xs text-[#334155] mt-0.5">Усі контакти покупців на дашборді заявок відкриті для цього браузера.</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="text-xs text-[#334155] border rounded-xl px-4 py-2 hover:bg-[#F1F5F9] transition"
        >
          Вийти з підписки
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={activate} className="bg-white border rounded-3xl p-5 space-y-3">
      <div className="font-semibold">Вже маєте оплачену підписку?</div>
      <p className="text-xs text-[#64748B]">Введіть отриманий код доступу, щоб відкрити контакти покупців на всіх заявках.</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Введіть код доступу"
          className="flex-1 bg-[#F5F7FA] border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#168FE0]/70"
        />
        <button
          disabled={loading}
          className="bg-[#168FE0] hover:bg-[#0f7cc7] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl whitespace-nowrap transition"
        >
          {loading ? "Перевіряємо…" : "Активувати доступ"}
        </button>
      </div>
      {msg && <p className="text-xs text-[#168FE0]">{msg}</p>}
      {err && <p className="text-xs text-[#EF4444]">{err}</p>}
    </form>
  );
}
