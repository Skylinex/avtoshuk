import type { Metadata } from "next";
import Link from "next/link";
import ToCalc from "@/components/ToCalc";

export const metadata: Metadata = {
  title: "Калькулятор ТО: коли міняти масло, фільтри, ремінь ГРМ",
  description: "Безкоштовний калькулятор інтервалів технічного обслуговування авто: масло, фільтри, свічки, ГРМ, гальма.",
};

export default function Page() {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Калькулятор технічного обслуговування</h1>
      <ToCalc />
      <div className="bg-white/[0.04] border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-semibold">Час проходити ТО?</div>
          <p className="text-xs text-zinc-400 mt-0.5">Залиште заявку — продавці підберуть масло й фільтри точно під ваше авто.</p>
        </div>
        <Link
          href={`/zapyt?part=${encodeURIComponent("Комплект для ТО (масло + фільтри)")}`}
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-5 py-2.5 rounded-xl transition"
        >
          Підібрати комплект ТО →
        </Link>
      </div>
    </div>
  );
}
