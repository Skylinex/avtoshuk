"use client";
import { useState } from "react";

const REASONS = [
  "Шахрайство",
  "Неправильний опис",
  "Неіснуючий товар",
  "Невідповідність фото",
  "Неякісна комунікація",
  "Інше",
];

export default function ReportButton({
  targetType,
  targetId,
}: {
  targetType: "request" | "offer";
  targetId: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, comment }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка відправки");
      setStatus("done");
      setMsg(data.message);
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Помилка");
    }
  }

  if (status === "done") {
    return <span className="text-[11px] text-emerald-300">✓ {msg}</span>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[11px] text-zinc-500 hover:text-red-400 underline transition"
      >
        Поскаржитися
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-2 bg-white/[0.04] border border-red-500/30 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-red-300">Поскаржитися</span>
        <button type="button" onClick={() => setOpen(false)} className="text-zinc-500 hover:text-white">
          ✕
        </button>
      </div>
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs"
      >
        {REASONS.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <input
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Коротко опишіть проблему (необовʼязково)"
        className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs"
      />
      <button
        disabled={status === "sending"}
        className="bg-red-500/80 hover:bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
      >
        {status === "sending" ? "Надсилаємо…" : "Надіслати скаргу"}
      </button>
      {status === "error" && <p className="text-[11px] text-red-400">{msg}</p>}
    </form>
  );
}
