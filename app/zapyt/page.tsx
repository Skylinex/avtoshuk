import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = {
  title: "Залишити заявку на підбір запчастини",
  description: "Опишіть авто й потрібну деталь — отримайте пропозиції з цінами від розборок і магазинів без зайвих пошуків.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ car?: string; vin?: string; part?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-3">
          Безкоштовний підбір
        </span>
        <h1 className="text-3xl font-bold">Заявка на автозапчастину</h1>
        <p className="text-zinc-400 mt-2">
          Не потрібно знати каталожний номер або шукати по десятку сайтів. Заповніть форму за 20 секунд — продавці самі запропонують ціну та наявність.
        </p>
      </div>

      <LeadForm defaultCar={sp.car ?? ""} defaultVin={sp.vin ?? ""} defaultPart={sp.part ?? ""} />

      <div className="grid gap-3 sm:grid-cols-3 text-sm">
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-[#C6FF3D] font-bold mb-1">1. Заявка</div>
          <p className="text-xs text-zinc-400">Вказуєте авто, потрібну деталь або VIN-код.</p>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-[#C6FF3D] font-bold mb-1">2. Пропозиції</div>
          <p className="text-xs text-zinc-400">Заявка летить продавцям — ви отримуєте ціни й варіанти (нові або б/у).</p>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-[#C6FF3D] font-bold mb-1">3. Вибір</div>
          <p className="text-xs text-zinc-400">Обираєте найкращу ціну й доставку Новою поштою.</p>
        </div>
      </div>
    </div>
  );
}
