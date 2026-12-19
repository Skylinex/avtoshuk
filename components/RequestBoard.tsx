"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { brands, cities } from "@/lib/data";
import type { PartRequest } from "@/lib/requests-store";

type TabMode = "all" | "no_offers" | "has_offers" | "open" | "closed";
type ConditionFilter = "all" | "new" | "used" | "restored";

function detectBrand(car: string): string | null {
  const s = car.toLowerCase();
  if (/\bvw\b|volkswagen|фольксваген/i.test(s)) return "volkswagen";
  if (/mercedes|мерседес|\bmb\b/i.test(s)) return "mercedes-benz";
  for (const b of brands) {
    if (s.includes(b.name.toLowerCase()) || s.includes(b.slug.replace(/-/g, " "))) {
      return b.slug;
    }
  }
  return null;
}

function timeAgo(iso: string) {
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diff < 1) return "щойно";
  if (diff < 60) return `${diff} хв тому`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h} год тому`;
  const d = Math.floor(h / 24);
  return `${d} дн тому`;
}

export default function RequestBoard({ initial }: { initial: PartRequest[] }) {
  const [city, setCity] = useState("all");
  const [brand, setBrand] = useState("all");
  const [condition, setCondition] = useState<ConditionFilter>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"newest" | "brand" | "offers" | "price">("newest");
  const [tab, setTab] = useState<TabMode>("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const brandCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of initial) {
      const b = detectBrand(r.car);
      if (b) counts.set(b, (counts.get(b) ?? 0) + 1);
    }
    return counts;
  }, [initial]);

  const realRequests = initial.filter((r) => !r.isDemo);
  const demoCount = initial.length - realRequests.length;
  const realOffers = realRequests.reduce((sum, r) => sum + r.offers.length, 0);

  const activeFiltersCount =
    (city !== "all" ? 1 : 0) +
    (brand !== "all" ? 1 : 0) +
    (condition !== "all" ? 1 : 0) +
    (tab !== "all" ? 1 : 0) +
    (q.trim() ? 1 : 0);

  function resetFilters() {
    setCity("all");
    setBrand("all");
    setCondition("all");
    setQ("");
    setTab("all");
    setSort("newest");
  }

  const filtered = initial
    .filter((r) => {
      if (tab === "no_offers" && r.offers.length > 0) return false;
      if (tab === "has_offers" && r.offers.length === 0) return false;
      if (tab === "open" && r.status !== "open") return false;
      if (tab === "closed" && r.status !== "closed") return false;
      const matchCity = city === "all" || r.city === city;
      const matchBrand = brand === "all" || detectBrand(r.car) === brand;
      const matchCond = condition === "all" || (r.conditionPref ?? "any") === condition;
      const s = q.trim().toLowerCase();
      const matchQ =
        !s ||
        r.car.toLowerCase().includes(s) ||
        r.part.toLowerCase().includes(s) ||
        r.vin.toLowerCase().includes(s) ||
        r.city.toLowerCase().includes(s);
      return matchCity && matchBrand && matchCond && matchQ;
    })
    .sort((a, b) => {
      if (sort === "brand") {
        const ba = detectBrand(a.car) || a.car;
        const bb = detectBrand(b.car) || b.car;
        return ba.localeCompare(bb, "uk");
      }
      if (sort === "offers") return b.offers.length - a.offers.length;
      if (sort === "price") {
        const pa = a.offers.length ? Math.min(...a.offers.map((o) => o.price)) : Infinity;
        const pb = b.offers.length ? Math.min(...b.offers.map((o) => o.price)) : Infinity;
        return pa - pb;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

  const selectClass =
    "w-full min-h-[42px] bg-[#F5F7FA] border border-[#E2E8F0] rounded-[10px] px-3 py-2 text-sm text-[#14263B] outline-none focus:border-[#168FE0] transition";

  const filterControls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#334155]" htmlFor="filter-q">
          Пошук
        </label>
        <input
          id="filter-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Деталь, авто або VIN…"
          className={selectClass}
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#334155]" htmlFor="filter-city">
          Місто
        </label>
        <select id="filter-city" value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
          <option value="all">Усі міста ({cities.length})</option>
          {cities.map((c) => (
            <option key={c.slug} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#334155]" htmlFor="filter-brand">
          Марка авто
        </label>
        <select id="filter-brand" value={brand} onChange={(e) => setBrand(e.target.value)} className={selectClass}>
          <option value="all">Усі марки ({brands.length})</option>
          {brands.map((b) => {
            const cnt = brandCounts.get(b.slug) ?? 0;
            return (
              <option key={b.slug} value={b.slug}>
                {b.name}{cnt > 0 ? ` (${cnt})` : ""}
              </option>
            );
          })}
        </select>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-[#334155]">Стан деталі</span>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {(
            [
              ["all", "Будь-який"],
              ["new", "Нова"],
              ["used", "Б/у"],
              ["restored", "Відновлена"],
            ] as [ConditionFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCondition(key)}
              className={`min-h-[36px] rounded-[10px] border transition ${
                condition === key
                  ? "bg-[#168FE0]/10 border-[#168FE0] text-[#168FE0] font-semibold"
                  : "bg-white border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-[#334155]">Статус заявки</span>
        <div className="flex flex-col gap-1 text-xs">
          {(
            [
              ["all", `Усі (${initial.length})`],
              ["no_offers", `Очікує пропозицій (${initial.filter((r) => r.offers.length === 0).length})`],
              ["has_offers", `Є пропозиції (${initial.filter((r) => r.offers.length > 0).length})`],
              ["open", `Відкриті (${initial.filter((r) => r.status === "open").length})`],
              ["closed", `Закриті (${initial.filter((r) => r.status === "closed").length})`],
            ] as [TabMode, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`text-left px-3 py-2 rounded-[10px] transition ${
                tab === key
                  ? "bg-[#168FE0] text-white font-semibold"
                  : "text-[#334155] hover:bg-[#F5F7FA]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full min-h-[40px] rounded-[10px] border border-[#E2E8F0] text-xs font-medium text-[#64748B] hover:text-[#101C2C] hover:border-[#94A3B8] transition"
        >
          Очистити фільтри ({activeFiltersCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Consistent honest stats bar */}
      <div className="grid gap-3 sm:grid-cols-3">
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

      {/* 2-column Desktop Sidebar + Request Feed per PDF §4.2 */}
      <div className="grid gap-5 lg:grid-cols-[270px_1fr] items-start">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Фільтри заявок"
          className="hidden lg:block bg-white border border-[#E2E8F0] rounded-2xl p-4 sticky top-20 shadow-[0_1px_3px_rgba(16,28,44,0.04)]"
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#101C2C]">Фільтри</h2>
            {activeFiltersCount > 0 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#168FE0]/12 text-[#168FE0]">
                {activeFiltersCount}
              </span>
            )}
          </div>
          {filterControls}
        </aside>

        {/* Main feed column */}
        <div className="space-y-3 min-w-0">
          {/* Toolbar above list */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F5F7FA] text-xs font-semibold text-[#101C2C]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                Фільтри{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
              </button>
              <span className="text-xs text-[#64748B]">
                Знайдено: <strong className="text-[#101C2C]">{filtered.length}</strong>
              </span>
            </div>

            <select
              aria-label="Сортування заявок"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="min-h-[40px] bg-[#F5F7FA] border border-[#E2E8F0] rounded-[10px] px-3 text-xs font-medium text-[#14263B] outline-none focus:border-[#168FE0]"
            >
              <option value="newest">Спочатку нові</option>
              <option value="offers">Більше пропозицій</option>
              <option value="price">Найнижча ціна</option>
              <option value="brand">За маркою (А–Я)</option>
            </select>
          </div>

          {/* Cards */}
          <div className="space-y-3">
            {filtered.map((r) => {
              const bestPrice = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
              const bSlug = detectBrand(r.car);
              const bLabel = bSlug ? brands.find((b) => b.slug === bSlug)?.name : null;
              return (
                <Link
                  key={r.id}
                  href={`/zayavky/${r.id}`}
                  className="block bg-white border border-[#E2E8F0] hover:border-[#168FE0]/60 rounded-2xl p-4 sm:p-5 transition shadow-[0_1px_3px_rgba(16,28,44,0.03)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-full bg-[#168FE0]/12 text-[#0f7cc7] font-medium">
                          {r.city}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${
                            r.status === "closed"
                              ? "bg-[#F1F5F9] text-[#64748B]"
                              : r.offers.length > 0
                                ? "bg-[#16B887]/12 text-[#0E8763]"
                                : "bg-amber-50 text-amber-700"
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
                        {r.isDemo && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            Приклад
                          </span>
                        )}
                      </div>

                      <h2 className="text-base font-bold text-[#101C2C] leading-snug">{r.part}</h2>
                      <p className="text-xs text-[#64748B]">
                        {r.car}
                        {r.deliveryPref ? ` · ${r.deliveryPref}` : ""}
                        {r.budget ? ` · Бюджет: ${r.budget}` : ""}
                        {` · ${timeAgo(r.createdAt)}`}
                      </p>
                      {r.vin && (
                        <span className="inline-block font-mono text-[11px] text-[#64748B] bg-[#F5F7FA] px-2 py-0.5 rounded">
                          VIN: {r.vin}
                        </span>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0] shrink-0">
                      <div className="sm:text-right">
                        {bestPrice !== null ? (
                          <>
                            <div className="text-[11px] text-[#64748B]">від</div>
                            <div className="text-lg font-extrabold text-[#168FE0] leading-none">
                              {bestPrice.toLocaleString("uk-UA")} ₴
                            </div>
                          </>
                        ) : (
                          <div className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                            Без пропозицій
                          </div>
                        )}
                      </div>
                      <span className="inline-flex items-center min-h-[36px] px-3.5 rounded-[10px] bg-[#168FE0] text-white text-xs font-semibold whitespace-nowrap">
                        {r.offers.length}{" "}
                        {r.offers.length === 1
                          ? "пропозиція"
                          : r.offers.length >= 2 && r.offers.length <= 4
                            ? "пропозиції"
                            : "пропозицій"}{" "}
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}

            {filtered.length === 0 && (
              <div className="bg-white border border-dashed border-[#CBD5E1] rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm text-[#334155]">За обраними фільтрами заявок не знайдено.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[40px] px-4 rounded-[10px] border border-[#E2E8F0] text-xs font-semibold text-[#101C2C] hover:bg-[#F5F7FA]"
                  >
                    Скинути фільтри
                  </button>
                  <Link
                    href="/zapyt"
                    className="inline-flex items-center min-h-[40px] px-4 rounded-[10px] bg-[#168FE0] text-white text-xs font-semibold hover:bg-[#0f7cc7]"
                  >
                    Створити заявку →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet Filters per PDF §4.2 & §6 */}
      {mobileFiltersOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Закрити фільтри"
            onClick={() => setMobileFiltersOpen(false)}
            className="flex-1 bg-[#101C2C]/45 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Фільтри заявок"
            className="bg-white rounded-t-[20px] p-5 max-h-[82vh] overflow-y-auto space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h2 className="text-base font-bold text-[#101C2C]">Фільтри</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F5F7FA] text-[#101C2C] flex items-center justify-center"
                aria-label="Закрити"
              >
                ✕
              </button>
            </div>
            {filterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold rounded-[10px]"
            >
              Показати заявки ({filtered.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
