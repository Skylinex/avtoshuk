import type { Metadata } from "next";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import AggregatorLinks from "@/components/AggregatorLinks";
import { getListings } from "@/lib/listings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Оголошення про автозапчастини — б/у та нові",
  description: "Оголошення про автозапчастини від приватних продавців і швидкий перехід до розборок на Avtopro, Запчастини RIA та OLX.",
};

export default async function Page() {
  const list = await getListings();
  return (
    <div className="space-y-10">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h1 className="text-3xl font-bold">Оголошення про автозапчастини</h1>
          <Link
            href="/ogoloshennia/nove"
            className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-4 py-2 rounded-xl"
          >
            + Подати оголошення
          </Link>
        </div>
        {list.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-4">
            {list.map((l) => (
              <ListingCard key={l.id} l={l} />
            ))}
          </div>
        ) : (
          <p className="text-zinc-400">Поки що немає власних оголошень — додайте перше безкоштовно.</p>
        )}
      </div>

      <AggregatorLinks
        query="автозапчастини бу"
        title="Тисячі живих оголошень на українських майданчиках"
        subtitle="Поки власна база оголошень наповнюється, шукайте серед мільйонів реальних позицій."
      />
    </div>
  );
}
