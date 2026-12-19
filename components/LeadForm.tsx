"use client";
import { useState } from "react";
import Link from "next/link";
import { cities } from "@/lib/data";

const field =
  "w-full bg-white/[0.06] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]/70 transition";

export default function LeadForm({
  kind = "part",
  defaultCar = "",
  defaultVin = "",
  defaultPart = "",
  compact = false,
}: {
  kind?: "part" | "partner";
  defaultCar?: string;
  defaultVin?: string;
  defaultPart?: string;
  compact?: boolean;
}) {
  const [name, setName] = useState("");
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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
          car,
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
      setPart("");
      setContact("");
      setBudget("");
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Помилка відправки");
    }
  }

  if (status === "done") {
    return (
      <div className="bg-[#C6FF3D]/10 border border-[#C6FF3D]/40 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="font-bold text-base text-[#C6FF3D]">
            ✓ Заявку створено{createdId ? ` · № ${createdId}` : ""}
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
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
              className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold text-xs px-4 py-2 rounded-xl transition"
            >
              Переглянути заявку →
            </Link>
          )}
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="text-xs text-zinc-400 underline hover:text-white px-2 py-2"
          >
            Створити ще одну
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className={`bg-white/[0.04] border border-white/10 rounded-2xl ${compact ? "p-4 space-y-2.5" : "p-5 space-y-3"}`}
    >
      {kind === "partner" ? (
        <>
          <div className="grid gap-2.5 md:grid-cols-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Назва СТО / розборки / магазину"
              className={field}
            />
            <select value={city} onChange={(e) => setCity(e.target.value)} className={field}>
              {cities.map((c) => (
                <option key={c.slug} value={c.name}>{c.name}</option>
              ))}
              <option value="Інше місто">Інше місто</option>
            </select>
          </div>
          <input
            required
            value={part}
            onChange={(e) => setPart(e.target.value)}
            placeholder="Які марки або послуги (напр. VAG розборка, ремонт підвіски)"
            className={field}
          />
          <div className="grid gap-2.5 md:grid-cols-[1fr_auto]">
            <input
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Телефон або @telegram"
              className={field}
            />
            <button
              disabled={status === "sending"}
              className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black text-sm font-semibold rounded-xl px-6 py-2.5 whitespace-nowrap transition"
            >
              {status === "sending" ? "Надсилаємо…" : "Підключитись"}
            </button>
          </div>
        </>
      ) : (
        <>
          {compact && (
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Швидка заявка</span>
              <span className="text-[11px] text-[#C6FF3D]">Безкоштовно · без реєстрації</span>
            </div>
          )}

          <div className={compact ? "space-y-2.5" : "grid gap-2.5 md:grid-cols-2"}>
            <input
              required
              value={car}
              onChange={(e) => setCar(e.target.value)}
              placeholder="Яке авто? (напр. VW Passat B7 2013 2.0 TDI)"
              className={field}
            />
            <input
              value={vin}
              onChange={(e) => setVin(e.target.value.toUpperCase())}
              placeholder="VIN-код (необовʼязково)"
              maxLength={17}
              className={`${field} font-mono text-xs`}
            />
          </div>

          <div className="space-y-1.5">
            <input
              required
              value={part}
              onChange={(e) => setPart(e.target.value)}
              placeholder="Яка запчастина потрібна? (напр. передня права фара)"
              className={field}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  if (!part) setPart("Не знаю точну назву — опишу проблему: ");
                }}
                className="text-zinc-400 hover:text-[#C6FF3D] underline transition"
              >
                Не знаю точну назву деталі
              </button>
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                className="text-[#C6FF3D] hover:underline"
              >
                {showMore ? "Сховати деталі ▲" : "Уточнити стан / бюджет ▼"}
              </button>
            </div>
          </div>

          {showMore && (
            <div className="grid gap-2 sm:grid-cols-3 pt-1 border-t border-white/[0.07]">
              <select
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
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Бюджет (необовʼязково)"
                className={`${field} text-xs`}
              />
              <select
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

          <div className={compact ? "grid gap-2.5 grid-cols-[130px_1fr]" : "grid gap-2.5 md:grid-cols-[170px_1fr_auto]"}>
            <select value={city} onChange={(e) => setCity(e.target.value)} className={field}>
              {cities.map((c) => (
                <option key={c.slug} value={c.name}>{c.name}</option>
              ))}
              <option value="Вся Україна">Вся Україна</option>
            </select>
            <input
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Телефон або @telegram"
              className={field}
            />
            {!compact && (
              <button
                disabled={status === "sending"}
                className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black text-sm font-semibold rounded-xl px-6 py-2.5 whitespace-nowrap transition"
              >
                {status === "sending" ? "Публікуємо…" : "Отримати пропозиції →"}
              </button>
            )}
          </div>

          {compact && (
            <button
              disabled={status === "sending"}
              className="w-full bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black text-sm font-semibold rounded-xl py-2.5 transition"
            >
              {status === "sending" ? "Публікуємо…" : "Отримати пропозиції продавців →"}
            </button>
          )}
        </>
      )}

      {status === "error" && <p className="text-xs text-red-400">{msg}</p>}
      <p className="text-[11px] text-zinc-500">
        {kind === "partner"
          ? "Зараз усі заявки та контакти відкриті безкоштовно для перших партнерів."
          : "Безкоштовно · Без зобовʼязань купувати."}
      </p>
    </form>
  );
}
