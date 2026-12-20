"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ContactGate({
  contact,
  unlocked,
  freeMode = true,
}: {
  contact: string;
  unlocked: boolean;
  freeMode?: boolean;
}) {
  const router = useRouter();
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function activate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/subscription/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка активації");
      setCode("");
      setShowCode(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Невірний код");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/subscription/logout", { method: "POST" });
    router.refresh();
  }

  if (unlocked) {
    const isTg = contact.trim().startsWith("@");
    const href = isTg
      ? `https://t.me/${contact.trim().slice(1)}`
      : `tel:${contact.replace(/\s+/g, "")}`;
    return (
      <div className="bg-[#16B887]/10 border border-[#16B887]/35 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#0E8763] font-semibold">
            ✓ Контакт покупця {freeMode ? "(безкоштовно для продавців)" : "відкрито"}
          </span>
          {!freeMode && (
            <button
              type="button"
              onClick={logout}
              className="text-[11px] text-[#64748B] underline hover:text-[#101C2C]"
            >
              Вийти
            </button>
          )}
        </div>
        <a
          href={href}
          target={isTg ? "_blank" : undefined}
          rel={isTg ? "noopener noreferrer" : undefined}
          className="inline-block text-lg font-bold text-[#101C2C] hover:text-[#168FE0] transition"
        >
          {contact} ↗
        </a>
      </div>
    );
  }

  // Growth / free launch mode: hide all PRO/subscription UI, require free supplier login for privacy
  if (freeMode) {
    return (
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#64748B]">
              🔒 Контакт захищено від спаму й ботів
            </div>
            <div className="font-mono text-base font-semibold text-[#334155] mt-0.5 select-none">
              {contact}
            </div>
          </div>
          <Link
            href="/auth?mode=register&role=supplier"
            className="inline-flex items-center min-h-[42px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold px-4 py-2 rounded-[10px] whitespace-nowrap transition"
          >
            Відкрити безкоштовно →
          </Link>
        </div>
        <p className="text-xs text-[#64748B]">
          Авторизовані продавці бачать контакти покупців безкоштовно. Відповідати на заявку в коментарях можна одразу.
        </p>
      </div>
    );
  }

  // Future paywall mode (only when PRO_GATE_ENABLED=true)
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs text-[#64748B]">🔒 Контакт покупця приховано</div>
          <div className="font-mono text-base font-semibold text-[#334155] mt-0.5 select-none">
            {contact}
          </div>
        </div>
        <Link
          href="/dlia-biznesu"
          className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold px-4 py-2 rounded-[10px] whitespace-nowrap transition"
        >
          Відкрити доступ
        </Link>
      </div>

      {!showCode ? (
        <button
          type="button"
          onClick={() => setShowCode(true)}
          className="text-xs text-[#168FE0] underline hover:opacity-80"
        >
          Ввести код доступу
        </button>
      ) : (
        <form onSubmit={activate} className="space-y-2 pt-1">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Код доступу бізнесу"
              className="flex-1 bg-[#F5F7FA] border border-[#E2E8F0] rounded-[10px] px-3 py-2 text-sm outline-none focus:border-[#168FE0]"
            />
            <button
              disabled={loading}
              className="bg-[#168FE0] hover:bg-[#0f7cc7] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2 rounded-[10px] whitespace-nowrap transition"
            >
              {loading ? "Перевіряємо…" : "Активувати"}
            </button>
          </div>
          {error && <p className="text-xs text-[#EF4444]">{error}</p>}
        </form>
      )}
    </div>
  );
}
