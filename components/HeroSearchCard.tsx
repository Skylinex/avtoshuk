"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { brands } from "@/lib/data";
import { trackEvent } from "@/lib/analytics";
import LeadForm from "@/components/LeadForm";

type Tab = "part" | "vin" | "brand";

const field =
  "w-full min-h-[44px] bg-[#F5F7FA] border border-[#E2E8F0] rounded-[10px] px-3.5 py-2.5 text-sm text-[#14263B] outline-none focus:border-[#168FE0] focus-visible:outline-2 focus-visible:outline-[#168FE0]/30 transition";

export default function HeroSearchCard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("part");
  const [vin, setVin] = useState("");
  const [brandSlug, setBrandSlug] = useState("");
  const [modelSlug, setModelSlug] = useState("");

  const selectedBrand = useMemo(
    () => brands.find((b) => b.slug === brandSlug) || null,
    [brandSlug]
  );

  function goVin(e: React.FormEvent) {
    e.preventDefault();
    const clean = vin.trim().toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, "");
    if (!clean) return;
    trackEvent("tool_click", { tool: "vin_hero_tab", location: "hero" });
    router.push(`/instrumenty/vin?vin=${encodeURIComponent(clean)}`);
  }

  function goBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!brandSlug) return;
    trackEvent("category_click", { category: `brand_${brandSlug}` });
    if (modelSlug) {
      router.push(`/zapchastyny/${brandSlug}/${modelSlug}`);
    } else {
      router.push(`/zapchastyny/${brandSlug}`);
    }
  }

  return (
    <div id="quick-request" className="bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_6px_24px_rgba(16,28,44,0.06)] overflow-hidden">
      {/* Mode tabs per PDF §4.1 */}
      <div
        role="tablist"
        aria-label="Режим пошуку"
        className="grid grid-cols-3 border-b border-[#E2E8F0] bg-[#F8FAFC]"
      >
        {(
          [
            ["part", "Заявка"],
            ["vin", "За VIN"],
            ["brand", "За маркою"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-[44px] text-xs sm:text-sm font-semibold transition border-b-2 ${
              tab === key
                ? "border-[#168FE0] text-[#168FE0] bg-white"
                : "border-transparent text-[#64748B] hover:text-[#101C2C]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "part" && (
        <div className="[&>form]:border-0 [&>form]:shadow-none [&>form]:rounded-none">
          <LeadForm compact />
        </div>
      )}

      {tab === "vin" && (
        <form onSubmit={goVin} className="p-5 space-y-3">
          <div>
            <div className="text-sm font-semibold text-[#101C2C]">Швидка перевірка за VIN-кодом</div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Розшифруємо марку, модель, рік і двигун через NHTSA API. Для європейських авто дані можуть бути неповними.
            </p>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#334155]">VIN-код (17 символів)</span>
            <input
              required
              minLength={5}
              maxLength={17}
              value={vin}
              onChange={(e) => setVin(e.target.value.toUpperCase())}
              placeholder="Напр. 1VWBP7A35DC000000"
              className={`${field} font-mono`}
            />
          </label>
          <button
            type="submit"
            className="w-full min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold rounded-[10px] py-2.5 transition"
          >
            Розшифрувати VIN →
          </button>
          <button
            type="button"
            onClick={() => setTab("part")}
            className="text-xs text-[#168FE0] hover:underline"
          >
            Або створіть заявку без VIN
          </button>
        </form>
      )}

      {tab === "brand" && (
        <form onSubmit={goBrand} className="p-5 space-y-3">
          <div>
            <div className="text-sm font-semibold text-[#101C2C]">Перейти до каталогу за маркою</div>
            <p className="text-xs text-[#64748B] mt-0.5">
              {brands.length} популярних марок в Україні — оберіть авто для швидкого підбору категорій.
            </p>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#334155]">Марка автомобіля</span>
            <select
              required
              value={brandSlug}
              onChange={(e) => {
                setBrandSlug(e.target.value);
                setModelSlug("");
              }}
              className={field}
            >
              <option value="">Оберіть марку…</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#334155]">Модель (необовʼязково)</span>
            <select
              disabled={!selectedBrand}
              value={modelSlug}
              onChange={(e) => setModelSlug(e.target.value)}
              className={`${field} disabled:opacity-50`}
            >
              <option value="">{selectedBrand ? "Усі моделі" : "Спочатку оберіть марку"}</option>
              {selectedBrand?.models.map((m) => (
                <option key={m.slug} value={m.slug}>{m.name} ({m.years})</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={!brandSlug}
            className="w-full min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] disabled:opacity-50 text-white text-sm font-semibold rounded-[10px] py-2.5 transition"
          >
            Відкрити каталог →
          </button>
        </form>
      )}
    </div>
  );
}
