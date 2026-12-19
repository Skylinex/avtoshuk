import type { Metadata } from "next";
import ListingCard from "@/components/ListingCard";
import { getListings } from "@/lib/listings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Оголошення про автозапчастини", description: "Б/у та нові автозапчастини від розборок і приватних продавців по всій Україні." };

export default async function Page() {
  const list = await getListings();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Оголошення про автозапчастини</h1>
      <div className="grid md:grid-cols-3 gap-4">{list.map((l) => <ListingCard key={l.id} l={l} />)}</div>
    </div>
  );
}
