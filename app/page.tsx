import Link from "next/link";
import { brands, cities, categories } from "@/lib/data";
import { getListings } from "@/lib/listings";
import ListingCard from "@/components/ListingCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const listings = (await getListings()).slice(0, 6);
  return (
    <div className="space-y-10">
      <section className="bg-gradient-to-br from-orange-500 to-orange-700 text-white rounded-2xl p-8 md:p-12">
        <h1 className="text-3xl md:text-4xl font-bold">Автозапчастини, розборки та СТО в Україні</h1>
        <p className="mt-3 text-orange-100 max-w-2xl">Знайдіть запчастину за маркою та моделлю, розборку чи СТО у вашому місті. Оголошення безкоштовні, без комісій.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/zapchastyny" className="bg-white text-orange-700 font-semibold px-5 py-3 rounded-lg">Шукати запчастини</Link>
          <Link href="/ogoloshennia/nove" className="bg-orange-900/40 border border-white/40 font-semibold px-5 py-3 rounded-lg">Продати запчастину</Link>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">Марки авто</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {brands.map((b) => (
            <Link key={b.slug} href={`/zapchastyny/${b.slug}`} className="bg-white border rounded-lg p-4 text-center font-medium hover:border-orange-500">{b.name}</Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">Нові оголошення</h2>
        <div className="grid md:grid-cols-3 gap-4">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        <Link href="/ogoloshennia" className="inline-block mt-4 text-orange-700 font-medium">Усі оголошення →</Link>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-5">
          <h2 className="text-lg font-semibold mb-3">СТО й розборки за містами</h2>
          <div className="flex flex-wrap gap-2">
            {cities.map((c) => <Link key={c.slug} href={`/sto/${c.slug}`} className="px-3 py-1.5 bg-slate-100 rounded-full text-sm hover:bg-orange-100">{c.name}</Link>)}
          </div>
        </div>
        <div className="bg-white border rounded-xl p-5">
          <h2 className="text-lg font-semibold mb-3">Популярні запчастини</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => <span key={c.slug} className="px-3 py-1.5 bg-slate-100 rounded-full text-sm">{c.name}</span>)}
          </div>
        </div>
      </section>
    </div>
  );
}
