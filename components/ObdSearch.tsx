"use client";
import { useState } from "react";
import Link from "next/link";
import { obdCodes, severityMeta } from "@/lib/obd";

export default function ObdSearch() {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const filtered = needle
    ? obdCodes.filter(
        (c) =>
          c.code.toLowerCase().includes(needle) ||
          c.title.toLowerCase().includes(needle) ||
          c.system.toLowerCase().includes(needle) ||
          c.parts.some((p) => p.toLowerCase().includes(needle))
      )
    : obdCodes;

  return (
    <div className="space-y-5">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Введіть код або симптом (напр. P0420, каталізатор, троїть, термостат)..."
        className="w-full bg-white/[0.06] border rounded-2xl px-4 py-3.5 text-sm outline-none focus:border-[#C6FF3D]/70"
      />
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((c) => {
          const s = severityMeta[c.severity];
          return (
            <Link
              key={c.code}
              href={`/pomylky/${c.code.toLowerCase()}`}
              className="bg-white/[0.04] border rounded-2xl p-5 hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-lg text-[#C6FF3D]">{c.code}</span>
                <span className={`text-[11px] px-2.5 py-0.5 rounded-full ${s.badge}`}>{s.label}</span>
              </div>
              <div className="font-semibold text-sm">{c.title}</div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mt-1">
                <span>{c.system}</span>
                <span className="text-zinc-300">{c.costRange}</span>
              </div>
            </Link>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="bg-white/[0.04] border rounded-2xl p-6 text-center space-y-2">
          <p className="text-sm text-zinc-300">Не знайшли код «{q}» у швидкому довіднику.</p>
          <Link
            href={`/zapyt?part=${encodeURIComponent(`Потрібна діагностика / деталь по помилці ${q}`)}`}
            className="inline-block text-sm text-[#C6FF3D] font-medium hover:underline"
          >
            Запитати підбір у продавців і СТО →
          </Link>
        </div>
      )}
    </div>
  );
}
