"use client";
import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { brands, cities } from "@/lib/data";
import { trackEvent } from "@/lib/analytics";

const field =
  "w-full min-h-[44px] bg-white/[0.06] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]/70 focus-visible:outline-2 focus-visible:outline-[#C6FF3D]/40 transition";

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => String(currentYear - i));

export default function LeadForm({
  id,
  kind = "part",
  defaultCar = "",
  defaultVin = "",
  defaultPart = "",
  compact = false,
}: {
  id?: string;
  kind?: "part" | "partner";
  defaultCar?: string;
  defaultVin?: string;
  defaultPart?: string;
  compact?: boolean;
}) {
  const startedRef = useRef(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [manualCar, setManualCar] = useState(Boolean(defaultCar));
  const [brandSlug, setBrandSlug] = useState("");
  const [modelName, setModelName] = useState("");
  const [year, setYear] = useState("");
  const [car, setCar] = useState(defaultCar);
  const [vin, setVin] = useState(defaultVin);
  const [part, setPart] = useState(defaultPart);
  const [city, setCity] = useState("Київ");
  const [contact, setContact] = useState("");
  const [conditionPref, setConditionPref] = useState("any");
  const [budget, setBudget] = useState("");
  const [deliveryPref, setDeliveryPref] = useState("Нова пошта");
  const [showMore, setShowMore] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [requestUrl, setRequestUrl] = useState<string | null>(null);

  const selectedBrand = useMemo(
    () => brands.find((b) => b.slug === brandSlug) || null,
    [brandSlug]
  );

  function markStarted() {
    if (!startedRef.current && kind === "part") {
      startedRef.current = true;
      trackEvent("request_form_start", { form: compact ? "hero_compact" : "full" });
    }
  }

  function composedCar(): string {
    if (manualCar) return car.trim();
    const parts = [selectedBrand?.name, modelName, year].filter(Boolean);
    return parts.join(" ").trim();
  }

  function goToStep2() {
    const finalCar = composedCar();
    if (!finalCar) {
      setStatus("error");
      setMsg("Оберіть марку й модель авто або введіть їх вручну.");
      return;
    }
    if (!part.trim() || part.trim().length < 2) {
      setStatus("error");
      setMsg("Опишіть, яка запчастина потрібна.");
      return;
    }
    setStatus("idle");
    setMsg("");
    setStep(2);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (kind === "part" && step === 1) {
      goToStep2();
      return;
    }
    const finalCar = kind === "partner" ? "" : composedCar();
    if (kind === "part" && !finalCar) {
      setStatus("error");
      setMsg("Оберіть марку й модель авто або введіть їх вручну.");
      setStep(1);
      return;
    }

    setStatus("sending");
    setMsg("");
    setRequestUrl(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name,
          car: finalCar,
          vin,
          part,
          city,
          contact,
          conditionPref,
          budget,
          deliveryPref,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка відправки");
      setStatus("done");
      setMsg(data.message);
      setCreatedId(data.requestId || null);
      setRequestUrl(data.requestUrl || null);
      if (kind === "part") {
        // Never send VIN, contacts, or personal data to analytics
        trackEvent("request_form_submit", {
          form: compact ? "hero_compact" : "full",
          has_vin: vin.trim().length >= 5 ? 1 : 0,
        });
      }
      setPart("");
      setContact("");
      setBudget("");
      setStep(1);
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Помилка відправки");
    }
  }

  if (status === "done") {
    return (
      <div
        id={id}
        className="bg-[#C6FF3D]/10 border border-[#C6FF3D]/40 rounded-2xl p-5 space-y-3"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-base text-[#C6FF3D]">
            ✓ Заявку створено{createdId ? ` · № ${createdId}` : ""}
          </div>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
            Очікує пропозицій
          </span>
        </div>
        <p className="text-xs text-zinc-200 leading-relaxed">{msg}</p>
        <ul className="text-xs text-zinc-400 space-y-1">
          <li>• <span className="text-zinc-200">Наступний крок:</span> продавці надсилають ціни, стан і гарантію в коментарях.</li>
          <li>• <span className="text-zinc-200">Порада:</span> порівнюйте не лише ціну, а й гарантію та умови перевірки на пошті.</li>
        </ul>
        <div className="flex flex-wrap gap-2 pt-1">
          {requestUrl && (
            <Link
              href={requestUrl}
              className="inline-flex items-center min-h-[44px] bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold text-xs px-4 py-2 rounded-xl transition"
            >
              Переглянути заявку →
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              startedRef.current = false;
              setStatus("idle");
            }}
            className="min-h-[44px] text-xs text-zinc-400 underline hover:text-white px-2 py-2"
          >
            Створити ще одну
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id={id}
      onSubmit={submit}
      onFocusCapture={markStarted}
      className={`bg-white/[0.04] border border-white/10 rounded-2xl ${compact ? "p-4 sm:p-5 space-y-2.5" : "p-5 space-y-3"}`}
    >
      {kind === "partner" ? (
        <>
          <div className="grid gap-2.5 md:grid-cols-2">
            <input
              required
              aria-label="Назва СТО, розборки або магазину"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Назва СТО / розборки / магазину"
              className={field}
            />
            <select aria-label="Місто" value={city} onChange={(e) => setCity(e.target.value)} className={field}>
              {cities.map((c) => (
                <option key={c.slug} value={c.name}>{c.name}</option>
              ))}
              <option value="Інше місто">Інше місто</option>
            </select>
          </div>
          <input
            required
            aria-label="Спеціалізація або марки авто"
            value={part}
            onChange={(e) => setPart(e.target.value)}
            placeholder="Які марки або послуги (напр. VAG розборка, ремонт підвіски)"
            className={field}
          />
          <div className="grid gap-2.5 md:grid-cols-[1fr_auto]">
            <input
              required
              aria-label="Телефон або Telegram"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Телефон або @telegram"
              className={field}
            />
            <button
              disabled={status === "sending"}
              className="min-h-[44px] bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black text-sm font-semibold rounded-xl px-6 py-2.5 whitespace-nowrap transition"
            >
              {status === "sending" ? "Надсилаємо…" : "Підключитись"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 pb-0.5">
            <span className="text-sm font-semibold text-white">
              {compact ? "Швидка заявка" : "Дані заявки"}
            </span>
            <span className="text-[11px] font-medium text-[#C6FF3D]">
              Крок {step} з 2 · {step === 1 ? "авто і деталь" : "контакт"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5" aria-hidden="true">
            <div className="h-1 rounded-full bg-[#C6FF3D]" />
            <div className={`h-1 rounded-full transition ${step === 2 ? "bg-[#C6FF3D]" : "bg-white/15"}`} />
          </div>

          {step === 1 ? (
            <>
              {!manualCar ? (
                <div className="space-y-1.5">
                  <div className="grid gap-2 grid-cols-2 sm:grid-cols-[1fr_1fr_92px]">
                    <select
                      required
                      aria-label="Марка автомобіля"
                      value={brandSlug}
                      onChange={(e) => {
                        const next = e.target.value;
                        if (next === "__manual__") {
                          setManualCar(true);
                          return;
                        }
                        setBrandSlug(next);
                        setModelName("");
                      }}
                      className={field}
                    >
                      <option value="">Марка авто *</option>
                      {brands.map((b) => (
                        <option key={b.slug} value={b.slug}>{b.name}</option>
                      ))}
                      <option value="__manual__">Інша марка…</option>
                    </select>

                    <select
                      required
                      aria-label="Модель автомобіля"
                      disabled={!selectedBrand}
                      value={modelName}
                      onChange={(e) => {
                        if (e.target.value === "__manual__") {
                          setCar(selectedBrand ? `${selectedBrand.name} ` : "");
                          setManualCar(true);
                          return;
                        }
                        setModelName(e.target.value);
                      }}
                      className={`${field} disabled:opacity-50`}
                    >
                      <option value="">{selectedBrand ? "Модель *" : "Спочатку марка"}</option>
                      {selectedBrand?.models.map((m) => (
                        <option key={m.slug} value={m.name}>{m.name}</option>
                      ))}
                      {selectedBrand && <option value="__manual__">Інша модель…</option>}
                    </select>

                    <select
                      aria-label="Рік випуску"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className={`${field} col-span-2 sm:col-span-1`}
                    >
                      <option value="">Рік</option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManualCar(true)}
                    className="text-[11px] text-zinc-400 hover:text-[#C6FF3D] underline transition"
                  >
                    Не знайшли марку чи модель? Ввести вручну
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <input
                    required
                    aria-label="Марка, модель і рік автомобіля"
                    value={car}
                    onChange={(e) => setCar(e.target.value)}
                    placeholder="Яке авто? (напр. VW Passat B7 2013 2.0 TDI)"
                    className={field}
                  />
                  <button
                    type="button"
                    onClick={() => setManualCar(false)}
                    className="text-[11px] text-zinc-400 hover:text-[#C6FF3D] underline transition"
                  >
                    Обрати зі списку марок
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                <input
                  required
                  aria-label="Назва запчастини"
                  value={part}
                  onChange={(e) => setPart(e.target.value)}
                  placeholder="Яка запчастина потрібна? (напр. передня права фара) *"
                  className={field}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      if (!part) setPart("Не знаю точну назву — опишу проблему: ");
                    }}
                    className="text-zinc-400 hover:text-[#C6FF3D] underline transition py-0.5"
                  >
                    Не знаю точну назву деталі
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMore((v) => !v)}
                    className="text-[#C6FF3D] hover:underline py-0.5"
                  >
                    {showMore ? "Сховати деталі ▲" : "Уточнити стан / бюджет ▼"}
                  </button>
                </div>
              </div>

              <input
                aria-label="VIN-код (необовʼязково)"
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase())}
                placeholder="VIN-код (необовʼязково — для точного підбору)"
                maxLength={17}
                className={`${field} font-mono text-xs`}
              />

              {showMore && (
                <div className="grid gap-2 sm:grid-cols-3 pt-2 border-t border-white/[0.07]">
                  <select
                    aria-label="Бажаний стан запчастини"
                    value={conditionPref}
                    onChange={(e) => setConditionPref(e.target.value)}
                    className={`${field} text-xs`}
                  >
                    <option value="any">Стан: будь-який</option>
                    <option value="new">Тільки нова</option>
                    <option value="used">Б/у (оригінал)</option>
                    <option value="restored">Відновлена</option>
                  </select>
                  <input
                    aria-label="Орієнтовний бюджет"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="Бюджет (необовʼязково)"
                    className={`${field} text-xs`}
                  />
                  <select
                    aria-label="Спосіб доставки"
                    value={deliveryPref}
                    onChange={(e) => setDeliveryPref(e.target.value)}
                    className={`${field} text-xs`}
                  >
                    <option value="Нова пошта">Нова пошта</option>
                    <option value="Самовивіз">Самовивіз</option>
                    <option value="Будь-яка">Будь-яка доставка</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold rounded-xl py-2.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF3D]"
              >
                Далі — вказати контакт →
              </button>
            </>
          ) : (
            <>
              <div className="bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{part}</div>
                  <div className="text-zinc-400 truncate">
                    {composedCar()}
                    {vin.trim() ? ` · VIN ${vin.trim()}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[#C6FF3D] hover:underline shrink-0"
                >
                  Змінити
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-[140px_1fr]">
                <select aria-label="Місто" value={city} onChange={(e) => setCity(e.target.value)} className={field}>
                  {cities.map((c) => (
                    <option key={c.slug} value={c.name}>{c.name}</option>
                  ))}
                  <option value="Вся Україна">Вся Україна</option>
                </select>
                <input
                  required
                  aria-label="Телефон або Telegram для звʼязку"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Телефон або @telegram *"
                  className={field}
                />
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Ваш контакт побачать продавці, які відповідають на заявку, щоб запропонувати ціну та наявність.
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] border border-white/15 hover:border-white/30 text-zinc-300 hover:text-white text-sm font-medium rounded-xl px-4 transition"
                >
                  ← Назад
                </button>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="flex-1 min-h-[44px] bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black text-sm font-semibold rounded-xl py-2.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF3D]"
                >
                  {status === "sending" ? "Публікуємо…" : "Надіслати заявку →"}
                </button>
              </div>
            </>
          )}
        </>
      )}

      {status === "error" && (
        <p className="text-xs text-red-400" role="alert">
          {msg}
        </p>
      )}
      <p className="text-[11px] text-zinc-500">
        {kind === "partner"
          ? "Зараз усі заявки та контакти відкриті безкоштовно для перших партнерів."
          : "Безкоштовно · Без реєстрації · Без зобовʼязань купувати."}
      </p>
    </form>
  );
}
