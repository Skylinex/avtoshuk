"use client";
import { useState } from "react";

const items = [
  { name: "Моторне масло й масляний фільтр", km: 10000, months: 12 },
  { name: "Повітряний фільтр", km: 20000, months: 24 },
  { name: "Салонний фільтр", km: 15000, months: 12 },
  { name: "Свічки запалювання", km: 30000, months: 36 },
  { name: "Гальмівна рідина", km: 40000, months: 24 },
  { name: "Ремінь ГРМ (комплект з помпою)", km: 80000, months: 60 },
  { name: "Гальмівні колодки (перевірка)", km: 30000, months: 24 },
];

export default function ToCalc() {
  const [last, setLast] = useState(0);
  const [now, setNow] = useState(0);
  const driven = Math.max(0, now - last);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 max-w-md mb-5">
        <label className="text-sm">Пробіг на останньому ТО, км
          <input type="number" min="0" value={last || ""} onChange={(e) => setLast(+e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-white/[0.04] mt-1" /></label>
        <label className="text-sm">Пробіг зараз, км
          <input type="number" min="0" value={now || ""} onChange={(e) => setNow(+e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-white/[0.04] mt-1" /></label>
      </div>
      <p className="mb-3 text-zinc-400">З останнього ТО проїхано: <b>{driven.toLocaleString("uk-UA")} км</b></p>
      <ul className="space-y-2">
        {items.map((i) => {
          const left = i.km - driven;
          return (
            <li key={i.name} className="bg-white/[0.04] border rounded-lg p-3 flex justify-between gap-3">
              <span>{i.name}<span className="block text-xs text-zinc-400">кожні {i.km.toLocaleString("uk-UA")} км або {i.months} міс.</span></span>
              <span className={left <= 0 ? "text-red-600 font-semibold" : "text-[#C6FF3D]"}>{left <= 0 ? "Пора міняти" : `ще ${left.toLocaleString("uk-UA")} км`}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-zinc-400 mt-3">Орієнтовні інтервали. Точні значення дивіться в сервісній книжці вашого авто.</p>
    </div>
  );
}
