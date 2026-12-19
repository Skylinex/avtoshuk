"use client";
import { useState } from "react";
import Link from "next/link";
import { cities } from "@/lib/data";

const field =
  "w-full bg-white/[0.06] border rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C6FF3D]/70 transition";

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
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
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
        body: JSON.stringify({ kind, name, car, vin, part, city, contact }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка відправки");
      setStatus("done");
      setMsg(data.message);
      setRequestUrl(data.requestUrl || null);
      setPart("");
      setContact("");
    } catch (err) {
      setStatus("error");
      setMsg(err instanceof Error ? err.message : "Помилка відправки");
    }
  }

  if (status === "done") {
    return (
      <div className="bg-[#C6FF3D]/10 border border-[#C6FF3D]/40 rounded-3xl p-6 text-center space-y-3">
        <div className="text-3xl">✅</div>
        <div className="font-bold text-lg text-[#C6FF3D]">Готово!</div>
        <p className="text-sm text-zinc-200">{msg}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {requestUrl && (
            <Link
              href={requestUrl}
              className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold text-sm px-5 py-2.5 rounded-xl transition"
            >
              Відкрити заявку на дашборді →
            </Link>
          )}
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="text-xs text-zinc-400 underline hover:text-white px-3 py-2"
          >
            Надіслати ще одну заявку
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`bg-white/[0.04] border rounded-3xl ${compact ? "p-4 md:p-5" : "p-6"} space-y-3`}>
      {kind === "partner" ? (
        <>
          <div className="grid gap-3 md:grid-cols-2">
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
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <input
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Телефон або @telegram"
              className={field}
            />
            <button
              disabled={status === "sending"}
              className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black font-semibold rounded-xl px-7 py-3 whitespace-nowrap transition"
            >
              {status === "sending" ? "Надсилаємо…" : "Підключитись"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            <input
              required
              value={car}
              onChange={(e) => setCar(e.target.value)}
              placeholder="Авто (напр. Skoda Octavia A7 2016)"
              className={field}
            />
            <input
              value={vin}
              onChange={(e) => setVin(e.target.value.toUpperCase())}
              placeholder="VIN-код (необов'язково, для точності)"
              maxLength={17}
              className={field}
            />
          </div>
          <input
            required
            value={part}
            onChange={(e) => setPart(e.target.value)}
            placeholder="Яка запчастина потрібна? (напр. передні гальмівні колодки, фара права)"
            className={field}
          />
          <div className="grid gap-3 md:grid-cols-[180px_1fr_auto]">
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
              placeholder="Ваш телефон або @telegram для пропозицій"
              className={field}
            />
            <button
              disabled={status === "sending"}
              className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black font-semibold rounded-xl px-7 py-3 whitespace-nowrap transition"
            >
              {status === "sending" ? "Публікуємо…" : "Отримати ціни"}
            </button>
          </div>
        </>
      )}
      {status === "error" && <p className="text-xs text-red-400">{msg}</p>}
      <p className="text-[11px] text-zinc-500">
        {kind === "partner"
          ? "Перші 5 заявок від водіїв — безкоштовно, щоб оцінити якість лідів."
          : "Заявка одразу потрапить на дашборд — продавці запропонують ціни прямо в коментарях."}
      </p>
    </form>
  );
}
