import type { Metadata } from "next";
import Link from "next/link";
import { brands } from "@/lib/data";

export const metadata: Metadata = {
  title: "Автозапчастини за марками авто",
  description: "Оберіть марку автомобіля, щоб знайти запчастини, розборки та СТО.",
};

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Автозапчастини за марками</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {brands.map((b) => (
          <div key={b.slug} className="bg-white/[0.04] border rounded-2xl p-4">
            <Link href={`/zapchastyny/${b.slug}`} className="font-semibold text-lg text-[#C6FF3D]">{b.name}</Link>
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              {b.models.map((m) => <Link key={m.slug} href={`/zapchastyny/${b.slug}/${m.slug}`} className="px-2 py-1 bg-white/10 rounded">{m.name}</Link>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
