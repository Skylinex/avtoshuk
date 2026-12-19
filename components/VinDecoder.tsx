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

export default function VinDecoder({ initialVin = "" }: { initialVin?: string }) {
  const [vin, setVin] = useState(initialVin.toUpperCase());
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
      <form onSubmit={decode} className="bg-white border rounded-3xl p-5 flex flex-col sm:flex-row gap-3">
        <input
          value={vin}
          onChange={(e) => setVin(e.target.value.toUpperCase())}
          maxLength={17}
          placeholder="Введіть 17-значний VIN-код (напр. 1HGCM82633A004352)"
          className="flex-1 bg-[#F5F7FA] border rounded-xl px-4 py-3 text-sm tracking-wider font-mono outline-none focus:border-[#168FE0]/70"
        />
        <button
          disabled={loading}
          className="bg-[#168FE0] hover:bg-[#0f7cc7] disabled:opacity-60 text-white font-semibold rounded-xl px-7 py-3 whitespace-nowrap transition"
        >
          {loading ? "Перевіряємо…" : "Розшифрувати VIN"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 text-xs text-[#64748B]">
        <span>Приклад для тесту:</span>
        <button
          type="button"
          onClick={() => setVin("1HGCM82633A004352")}
          className="text-[#168FE0] underline font-mono"
        >
          1HGCM82633A004352
        </button>
        <button
          type="button"
          onClick={() => setVin("WV1ZZZ7HZ8H012345")}
          className="text-[#168FE0] underline font-mono"
        >
          WV1ZZZ7HZ8H012345
        </button>
      </div>

      {error && <p className="text-sm text-[#EF4444] bg-red-500/10 border border-red-500/30 rounded-2xl p-4">{error}</p>}

      {result && (
        <div className="space-y-4">
          <div className="bg-white border rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="text-xs text-[#168FE0] font-mono">{result.vin}</div>
                <h2 className="text-2xl font-bold mt-1">{carTitle}</h2>
              </div>
              <Link
                href={`/zapyt?car=${encodeURIComponent(carTitle)}&vin=${encodeURIComponent(result.vin)}`}
                className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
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
                <div key={label} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-xs text-[#64748B]">{label}</div>
                  <div className="font-semibold text-[#101C2C] mt-0.5">{val}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="bg-white border rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs text-[#168FE0] mb-1">Рекомендовано перед покупкою</div>
                <h3 className="font-semibold">Перевірити пробіг, ДТП та історію авто</h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Базова розшифровка показує лише комплектацію. Повний звіт показує скручений пробіг і страхові випадки.
                </p>
              </div>
              <Link
                href={`/zapyt?car=${encodeURIComponent(carTitle)}&vin=${encodeURIComponent(result.vin)}&part=${encodeURIComponent("Потрібна перевірка історії авто по VIN")}`}
                className="text-sm font-medium text-[#168FE0] hover:underline"
              >
                Замовити підбір / перевірку →
              </Link>
            </div>
            <div className="bg-white border rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs text-[#168FE0] mb-1">Економія для водіїв</div>
                <h3 className="font-semibold">Потрібна автоцивілка (ОСАГО)?</h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Скоро тут буде миттєве порівняння тарифів українських страхових компаній онлайн.
                </p>
              </div>
              <Link href="/instrumenty/to" className="text-sm font-medium text-[#334155] hover:text-[#101C2C]">
                Перевірити інтервали ТО →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
