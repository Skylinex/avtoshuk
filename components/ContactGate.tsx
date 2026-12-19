"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ContactGate({
  contact,
  unlocked,
  freeMode = false,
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
      <div className="bg-[#C6FF3D]/10 border border-[#C6FF3D]/40 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#C6FF3D] font-medium">
            {freeMode ? "✓ Контакт покупця (безкоштовно)" : "✓ Контакт відкрито (підписка активна)"}
          </span>
          {!freeMode && (
            <button
              type="button"
              onClick={logout}
              className="text-[11px] text-zinc-400 underline hover:text-white"
            >
              Вийти
            </button>
          )}
        </div>
        <a
          href={href}
          target={isTg ? "_blank" : undefined}
          rel={isTg ? "noopener noreferrer" : undefined}
          className="inline-block text-lg font-bold text-white hover:text-[#C6FF3D] transition"
        >
          {contact} ↗
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white/[0.04] border rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs text-zinc-400">🔒 Контакт покупця приховано</div>
          <div className="font-mono text-base font-semibold text-zinc-300 mt-0.5 select-none">
            {contact}
          </div>
        </div>
        <Link
          href="/dlia-biznesu"
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-xs font-semibold px-4 py-2 rounded-xl whitespace-nowrap transition"
        >
          Відкрити з підпискою
        </Link>
      </div>

      <p className="text-xs text-zinc-400">
        Пропонувати ціну в коментарях можна безкоштовно, але прямий контакт покупця доступний лише бізнесам із активною підпискою.
      </p>

      {!showCode ? (
        <button
          type="button"
          onClick={() => setShowCode(true)}
          className="text-xs text-[#C6FF3D] underline hover:opacity-80"
        >
          Вже купили підписку? Ввести код доступу
        </button>
      ) : (
        <form onSubmit={activate} className="space-y-2 pt-1">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Код доступу бізнесу"
              className="flex-1 bg-white/[0.06] border rounded-xl px-3 py-2 text-sm outline-none focus:border-[#C6FF3D]/70"
            />
            <button
              disabled={loading}
              className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black text-xs font-semibold px-4 py-2 rounded-xl whitespace-nowrap transition"
            >
              {loading ? "Перевіряємо…" : "Активувати"}
            </button>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </form>
      )}
    </div>
  );
}
