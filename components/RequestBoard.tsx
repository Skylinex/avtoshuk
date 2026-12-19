"use client";
import { useState } from "react";
import Link from "next/link";
import type { PartRequest } from "@/lib/requests-store";

function timeAgo(iso: string) {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} хв тому`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h} год тому`;
  return `${Math.floor(h / 24)} дн. тому`;
}

export default function RequestBoard({ initial }: { initial: PartRequest[] }) {
  const [city, setCity] = useState("Всі");
  const [q, setQ] = useState("");

  const cities = ["Всі", ...Array.from(new Set(initial.map((r) => r.city)))];
  const needle = q.trim().toLowerCase();

  const filtered = initial.filter((r) => {
    const matchCity = city === "Всі" || r.city === city;
    const matchQ =
      !needle ||
      r.car.toLowerCase().includes(needle) ||
      r.part.toLowerCase().includes(needle) ||
      r.vin.toLowerCase().includes(needle);
    return matchCity && matchQ;
  });

  const totalOffers = initial.reduce((sum, r) => sum + r.offers.length, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Активних заявок</div>
          <div className="text-2xl font-extrabold text-white mt-1">{initial.length}</div>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Пропозицій від продавців</div>
          <div className="text-2xl font-extrabold text-[#C6FF3D] mt-1">{totalOffers}</div>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Без комісії</div>
          <div className="text-2xl font-extrabold text-white mt-1">0%</div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Пошук за авто, деталлю або VIN..."
          className="flex-1 bg-white/[0.06] border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#C6FF3D]/70"
        />
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium transition ${
                city === c
                  ? "bg-[#C6FF3D] text-black font-semibold"
                  : "bg-white/[0.06] text-zinc-300 hover:bg-white/15"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((r) => {
          const bestPrice = r.offers.length
            ? Math.min(...r.offers.map((o) => o.price))
            : null;
          return (
            <Link
              key={r.id}
              href={`/zayavky/${r.id}`}
              className="block bg-white/[0.04] border rounded-2xl p-5 hover:border-[#C6FF3D]/60 transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C6FF3D]/15 text-[#C6FF3D] font-medium">
                      {r.city}
                    </span>
                    <span className="text-zinc-500">{timeAgo(r.createdAt)}</span>
                    {r.isDemo && (
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-zinc-400">
                        Приклад
                      </span>
                    )}
                    {r.vin && (
                      <span className="font-mono text-zinc-400 bg-white/[0.05] px-2 py-0.5 rounded">
                        VIN: {r.vin}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-white">{r.part}</h2>
                  <p className="text-sm text-zinc-400">{r.car}</p>
                </div>

                <div className="text-right shrink-0">
                  {bestPrice !== null ? (
                    <>
                      <div className="text-xs text-zinc-400">від</div>
                      <div className="text-xl font-extrabold text-[#C6FF3D]">
                        {bestPrice.toLocaleString("uk-UA")} ₴
                      </div>
                    </>
                  ) : (
                    <div className="text-xs px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300">
                      Чекає пропозицій
                    </div>
                  )}
                  <div className="text-xs text-zinc-400 mt-1">
                    {r.offers.length}{" "}
                    {r.offers.length === 1
                      ? "відповідь"
                      : r.offers.length >= 2 && r.offers.length <= 4
                      ? "відповіді"
                      : "відповідей"}{" "}
                    →
                  </div>
                </div>
              </div>
            </Link>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white/[0.04] border rounded-2xl p-8 text-center text-sm text-zinc-400">
            За цим фільтром заявок поки немає.
          </div>
        )}
      </div>
    </div>
  );
}
