import type { Metadata } from "next";
import Link from "next/link";
import { aggregators } from "@/lib/aggregators";

export const metadata: Metadata = {
  title: "Агрегатори та маркетплейси автозапчастин в Україні",
  description:
    "Порівняння найбільших українських агрегаторів і магазинів автозапчастин: Avtopro, EXIST.UA, dok.ua, Запчастини RIA.com, ROZETKA, Prom.ua та OLX.",
};

export default function Page() {
  return (
    <div className="space-y-8">
      <div>
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-3">
          Перевірені українські майданчики
        </span>
        <h1 className="text-3xl font-bold">Агрегатори автозапчастин України</h1>
        <p className="text-zinc-400 mt-2 max-w-2xl">
          Ми зібрали найбільші реальні каталоги нових і б/у запчастин, де можна порівняти ціни, перевірити сумісність за VIN-кодом і замовити доставку Новою поштою.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {aggregators.map((a) => (
          <div key={a.slug} className="bg-white/[0.04] border rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold">{a.name}</h2>
                <div className="flex gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#C6FF3D]/15 text-[#C6FF3D]">{a.badge}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-zinc-300">{a.focusLabel}</span>
                </div>
              </div>
              <div className="text-sm text-zinc-300 mt-2 font-medium">{a.catalogSize}</div>
              <p className="text-sm text-zinc-400 mt-2 leading-relaxed">{a.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {a.features.map((f) => (
                  <span key={f} className="text-xs px-2.5 py-1 rounded-lg bg-white/[0.06] text-zinc-300">
                    ✓ {f}
                  </span>
                ))}
              </div>
            </div>
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-block bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-5 py-2.5 rounded-xl text-center transition"
            >
              Перейти на {a.shortName} ↗
            </a>
          </div>
        ))}
      </div>

      <div className="bg-white/[0.04] border rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-lg">Потрібна конкретна деталь?</h2>
          <p className="text-sm text-zinc-400 mt-1">Оберіть марку й модель — згенеруємо пошук одразу по всіх майданчиках.</p>
        </div>
        <Link href="/zapchastyny" className="bg-white/10 hover:bg-white/20 px-5 py-2.5 rounded-xl text-sm font-medium transition">
          Обрати авто →
        </Link>
      </div>
    </div>
  );
}
