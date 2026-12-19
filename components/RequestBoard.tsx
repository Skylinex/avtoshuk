"use client";
import { useState } from "react";
import Link from "next/link";
import { brands } from "@/lib/data";
import type { PartRequest } from "@/lib/requests-store";

type SortMode = "newest" | "brand" | "offers" | "price";
type TabMode = "all" | "no_offers" | "has_offers" | "open" | "closed";

function detectBrand(carText: string): string | null {
  const s = carText.toLowerCase();
  if (s.includes("vw") || s.includes("volkswagen") || s.includes("passat") || s.includes("golf") || s.includes("tiguan") || s.includes("jetta")) return "Volkswagen";
  if (s.includes("skoda") || s.includes("octavia") || s.includes("fabia") || s.includes("superb") || s.includes("kodiaq")) return "Skoda";
  if (s.includes("mercedes") || s.includes("мерседес") || s.includes("sprinter")) return "Mercedes-Benz";
  if (s.includes("citroën") || s.includes("citroen") || s.includes("berlingo")) return "Citroën";
  if (s.includes("daewoo") || s.includes("заз") || s.includes("lanos") || s.includes("sens")) return "Daewoo / ЗАЗ";
  for (const b of brands) {
    if (s.includes(b.name.toLowerCase()) || s.includes(b.slug.toLowerCase())) {
      return b.name;
    }
  }
  return null;
}

function timeAgo(iso: string) {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} хв тому`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h} год тому`;
  return `${Math.floor(h / 24)} дн. тому`;
}

export default function RequestBoard({ initial }: { initial: PartRequest[] }) {
  const [city, setCity] = useState("Всі");
  const [brand, setBrand] = useState("Всі");
  const [sort, setSort] = useState<SortMode>("newest");
  const [tab, setTab] = useState<TabMode>("all");
  const [q, setQ] = useState("");

  const cities = ["Всі", ...Array.from(new Set(initial.map((r) => r.city)))];
  const needle = q.trim().toLowerCase();

  const filtered = initial
    .filter((r) => {
      if (tab === "no_offers" && r.offers.length > 0) return false;
      if (tab === "has_offers" && r.offers.length === 0) return false;
      if (tab === "open" && r.status !== "open") return false;
      if (tab === "closed" && r.status !== "closed") return false;
      const matchCity = city === "Всі" || r.city === city;
      const detected = detectBrand(r.car);
      const matchBrand =
        brand === "Всі" ||
        detected === brand ||
        r.car.toLowerCase().includes(brand.toLowerCase());
      const matchQ =
        !needle ||
        r.car.toLowerCase().includes(needle) ||
        r.part.toLowerCase().includes(needle) ||
        r.vin.toLowerCase().includes(needle);
      return matchCity && matchBrand && matchQ;
    })
    .sort((a, b) => {
      if (sort === "brand") {
        const ba = detectBrand(a.car) || a.car;
        const bb = detectBrand(b.car) || b.car;
        return ba.localeCompare(bb, "uk");
      }
      if (sort === "offers") {
        return b.offers.length - a.offers.length;
      }
      if (sort === "price") {
        const pa = a.offers.length ? Math.min(...a.offers.map((o) => o.price)) : Infinity;
        const pb = b.offers.length ? Math.min(...b.offers.map((o) => o.price)) : Infinity;
        return pa - pb;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

  const realRequests = initial.filter((r) => !r.isDemo);
  const demoCount = initial.length - realRequests.length;
  const realOffers = realRequests.reduce((sum, r) => sum + r.offers.length, 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-3">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-[0_1px_3px_rgba(16,28,44,0.04)]">
          <div className="text-xs text-[#64748B]">Реальних заявок</div>
          <div className="text-2xl font-extrabold text-[#101C2C] mt-0.5">{realRequests.length}</div>
          {demoCount > 0 && (
            <div className="text-[11px] text-[#64748B] mt-0.5">+ {demoCount} прикладів у стрічці</div>
          )}
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-[0_1px_3px_rgba(16,28,44,0.04)]">
          <div className="text-xs text-[#64748B]">Пропозицій (реальних)</div>
          <div className="text-2xl font-extrabold text-[#168FE0] mt-0.5">{realOffers}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-[0_1px_3px_rgba(16,28,44,0.04)]">
          <div className="text-xs text-[#64748B]">Марок у базі</div>
          <div className="text-2xl font-extrabold text-[#101C2C] mt-0.5">{brands.length}</div>
        </div>
      </div>

      {/* Quick status tabs */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        {(
          [
            ["all", `Усі (${initial.length})`],
            ["no_offers", `Без пропозицій (${initial.filter((r) => r.offers.length === 0).length})`],
            ["has_offers", `Є пропозиції (${initial.filter((r) => r.offers.length > 0).length})`],
            ["open", `Відкриті (${initial.filter((r) => r.status === "open").length})`],
            ["closed", `Закриті (${initial.filter((r) => r.status === "closed").length})`],
          ] as [TabMode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3 py-1.5 rounded-full transition ${
              tab === key
                ? "bg-[#168FE0] text-white font-semibold"
                : "bg-[#F5F7FA] text-[#334155] hover:bg-[#E2E8F0]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filters & sorting bar */}
      <div className="grid gap-2.5 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Пошук за авто, деталлю або VIN..."
          className="bg-[#F5F7FA] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#168FE0]/70"
        />
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="bg-[#F5F7FA] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#168FE0]/70"
        >
          <option value="Всі">Усі марки ({brands.length})</option>
          {[...brands]
            .sort((a, b) => a.name.localeCompare(b.name, "en"))
            .map((b) => (
              <option key={b.slug} value={b.name}>
                {b.name}
              </option>
            ))}
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="bg-[#F5F7FA] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#168FE0]/70"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c === "Всі" ? "Усі міста" : c}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortMode)}
          className="bg-[#F5F7FA] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#168FE0]/70"
        >
          <option value="newest">Спочатку нові</option>
          <option value="brand">За маркою (А–Я)</option>
          <option value="offers">За пропозиціями</option>
          <option value="price">За найнижчою ціною</option>
        </select>
      </div>

      <div className="space-y-2.5">
        {filtered.map((r) => {
          const bestPrice = r.offers.length
            ? Math.min(...r.offers.map((o) => o.price))
            : null;
          const bLabel = detectBrand(r.car);
          return (
            <Link
              key={r.id}
              href={`/zayavky/${r.id}`}
              className="block bg-white border border-[#E2E8F0] rounded-2xl p-4 hover:border-[#168FE0]/60 transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-[#168FE0]/15 text-[#168FE0] font-medium">
                      {r.city}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${
                        r.status === "closed"
                          ? "bg-[#F1F5F9] text-[#64748B]"
                          : r.offers.length > 0
                            ? "bg-[#16B887]/12 text-[#0E8763]"
                            : "bg-[#168FE0]/12 text-[#0f7cc7]"
                      }`}
                    >
                      {r.status === "closed"
                        ? "Закрита"
                        : r.offers.length > 0
                          ? "Є пропозиції"
                          : "Очікує пропозицій"}
                    </span>
                    {bLabel && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#1E293B] font-medium">
                        {bLabel}
                      </span>
                    )}
                    {r.conditionPref && r.conditionPref !== "any" && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F7FA] text-[#334155]">
                        {r.conditionPref === "new"
                          ? "Тільки нова"
                          : r.conditionPref === "used"
                            ? "Б/у оригінал"
                            : "Відновлена"}
                      </span>
                    )}
                    {r.deliveryPref && (
                      <span className="px-2 py-0.5 rounded-full bg-white text-[#64748B]">
                        {r.deliveryPref}
                      </span>
                    )}
                    <span className="text-[#64748B]">{timeAgo(r.createdAt)}</span>
                    {r.isDemo && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B]">
                        Приклад
                      </span>
                    )}
                    {r.vin && (
                      <span className="font-mono text-[#64748B] bg-[#F5F7FA] px-1.5 py-0.5 rounded">
                        VIN: {r.vin}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-[#101C2C]">{r.part}</h2>
                  <p className="text-xs text-[#64748B]">{r.car}</p>
                </div>

                <div className="text-right shrink-0">
                  {bestPrice !== null ? (
                    <>
                      <div className="text-[11px] text-[#64748B]">від</div>
                      <div className="text-lg font-extrabold text-[#168FE0]">
                        {bestPrice.toLocaleString("uk-UA")} ₴
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                      Чекає пропозицій
                    </div>
                  )}
                  <div className="text-xs text-[#64748B] mt-0.5">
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
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center text-sm text-[#64748B]">
            За цим фільтром заявок поки немає.
          </div>
        )}
      </div>
    </div>
  );
}
