"use client";
import { useState } from "react";
import Link from "next/link";

type DecodedCar = {
  vin: string;
  make: string;
  model: string;
  year: string;
  body: string;
  engine: string;
  fuel: string;
  drive: string;
  transmission: string;
  country: string;
};

export default function VinDecoder() {
  const [vin, setVin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DecodedCar | null>(null);

  async function decode(e: React.FormEvent) {
    e.preventDefault();
    const clean = vin.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length !== 17) {
      setError("VIN-код має складатися рівно з 17 символів (латинські літери та цифри).");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(
        `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${clean}?format=json`
      );
      if (!res.ok) throw new Error("Сервіс тимчасово недоступний");
      const json = await res.json();
      const r = json?.Results?.[0];
      if (!r || (!r.Make && !r.Model)) {
        setError("Не вдалося розшифрувати цей VIN. Перевірте правильність символів (без I, O, Q).");
        return;
      }
      const disp = r.DisplacementL ? `${Number(r.DisplacementL).toFixed(1)} л` : "";
      const cyl = r.EngineCylinders ? `${r.EngineCylinders} цил.` : "";
      setResult({
        vin: clean,
        make: r.Make || "—",
        model: r.Model || "—",
        year: r.ModelYear || "—",
        body: r.BodyClass || "—",
        engine: [disp, cyl].filter(Boolean).join(" · ") || "—",
        fuel: r.FuelTypePrimary || "—",
        drive: r.DriveType || "—",
        transmission: r.TransmissionStyle || "—",
        country: r.PlantCountry || "—",
      });
    } catch {
      setError("Помилка запиту. Спробуйте ще раз за кілька секунд.");
    } finally {
      setLoading(false);
    }
  }

  const carTitle = result ? `${result.make} ${result.model} ${result.year !== "—" ? result.year : ""}`.trim() : "";

  return (
    <div className="space-y-6">
      <form onSubmit={decode} className="bg-white/[0.04] border rounded-3xl p-5 flex flex-col sm:flex-row gap-3">
        <input
          value={vin}
          onChange={(e) => setVin(e.target.value.toUpperCase())}
          maxLength={17}
          placeholder="Введіть 17-значний VIN-код (напр. 1HGCM82633A004352)"
          className="flex-1 bg-white/[0.06] border rounded-xl px-4 py-3 text-sm tracking-wider font-mono outline-none focus:border-[#C6FF3D]/70"
        />
        <button
          disabled={loading}
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black font-semibold rounded-xl px-7 py-3 whitespace-nowrap transition"
        >
          {loading ? "Перевіряємо…" : "Розшифрувати VIN"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 text-xs text-zinc-400">
        <span>Приклад для тесту:</span>
        <button
          type="button"
          onClick={() => setVin("1HGCM82633A004352")}
          className="text-[#C6FF3D] underline font-mono"
        >
          1HGCM82633A004352
        </button>
        <button
          type="button"
          onClick={() => setVin("WV1ZZZ7HZ8H012345")}
          className="text-[#C6FF3D] underline font-mono"
        >
          WV1ZZZ7HZ8H012345
        </button>
      </div>

      {error && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-2xl p-4">{error}</p>}

      {result && (
        <div className="space-y-4">
          <div className="bg-white/[0.04] border rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="text-xs text-[#C6FF3D] font-mono">{result.vin}</div>
                <h2 className="text-2xl font-bold mt-1">{carTitle}</h2>
              </div>
              <Link
                href={`/zapyt?car=${encodeURIComponent(carTitle)}&vin=${encodeURIComponent(result.vin)}`}
                className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-5 py-2.5 rounded-xl transition"
              >
                Підібрати запчастини по VIN →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              {[
                ["Марка", result.make],
                ["Модель", result.model],
                ["Рік", result.year],
                ["Кузов", result.body],
                ["Двигун", result.engine],
                ["Паливо", result.fuel],
                ["Привід", result.drive],
                ["Коробка", result.transmission],
                ["Країна збірки", result.country],
              ].map(([label, val]) => (
                <div key={label} className="bg-white/[0.04] border rounded-xl p-3">
                  <div className="text-xs text-zinc-500">{label}</div>
                  <div className="font-medium mt-0.5">{val}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="bg-white/[0.04] border rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs text-[#C6FF3D] mb-1">Рекомендовано перед покупкою</div>
                <h3 className="font-semibold">Перевірити пробіг, ДТП та історію авто</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Базова розшифровка показує лише комплектацію. Повний звіт показує скручений пробіг і страхові випадки.
                </p>
              </div>
              <Link
                href={`/zapyt?car=${encodeURIComponent(carTitle)}&vin=${encodeURIComponent(result.vin)}&part=${encodeURIComponent("Потрібна перевірка історії авто по VIN")}`}
                className="text-sm font-medium text-[#C6FF3D] hover:underline"
              >
                Замовити підбір / перевірку →
              </Link>
            </div>
            <div className="bg-white/[0.04] border rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs text-[#C6FF3D] mb-1">Економія для водіїв</div>
                <h3 className="font-semibold">Потрібна автоцивілка (ОСАГО)?</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Скоро тут буде миттєве порівняння тарифів українських страхових компаній онлайн.
                </p>
              </div>
              <Link href="/instrumenty/to" className="text-sm font-medium text-zinc-300 hover:text-white">
                Перевірити інтервали ТО →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
