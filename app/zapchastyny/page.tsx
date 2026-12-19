import type { Metadata } from "next";
import Link from "next/link";
import { brands } from "@/lib/data";

export const metadata: Metadata = {
  title: `Автозапчастини за марками авто (${brands.length} марок України)`,
  description: "Оберіть марку автомобіля, щоб знайти запчастини, ціни та залишити заявку продавцям по всій Україні.",
};

export default function Page() {
  const sorted = [...brands].sort((a, b) => a.name.localeCompare(b.name, "en"));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold">Автозапчастини за марками</h1>
        <p className="text-sm text-zinc-400 mt-1">
          {brands.length} найпопулярніших марок в Україні — оберіть авто для підбору деталей або залиште заявку.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sorted.map((b) => (
          <div key={b.slug} className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 hover:border-[#C6FF3D]/50 transition">
            <Link href={`/zapchastyny/${b.slug}`} className="font-bold text-base text-[#C6FF3D] hover:underline">
              {b.name}
            </Link>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
              {b.models.map((m) => (
                <Link
                  key={m.slug}
                  href={`/zapchastyny/${b.slug}/${m.slug}`}
                  className="px-2.5 py-1 bg-white/[0.07] hover:bg-white/15 rounded-lg text-zinc-200 transition"
                >
                  {m.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
