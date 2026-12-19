import type { Metadata } from "next";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import { getListings } from "@/lib/listings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Оголошення про автозапчастини — б/у та нові",
  description: "Оголошення про автозапчастини від приватних продавців і розборок по всій Україні.",
};

export default async function Page() {
  const list = await getListings();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Оголошення про автозапчастини</h1>
        <div className="flex gap-2">
          <Link
            href="/zapyt"
            className="border border-white/15 hover:bg-white/10 text-sm font-medium px-4 py-2 rounded-xl"
          >
            Залишити заявку
          </Link>
          <Link
            href="/ogoloshennia/nove"
            className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-4 py-2 rounded-xl"
          >
            + Подати оголошення
          </Link>
        </div>
      </div>

      {list.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-4">
          {list.map((l) => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
      ) : (
        <p className="text-zinc-400">Поки що немає оголошень — додайте перше безкоштовно.</p>
      )}

      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-semibold">Не знайшли потрібну деталь?</div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Перейдіть у живу стрічку заявок — там продавці самі пропонують ціни в коментарях.
          </p>
        </div>
        <Link
          href="/zayavky"
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-xs font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap"
        >
          Відкрити дашборд заявок →
        </Link>
      </div>
    </div>
  );
}
