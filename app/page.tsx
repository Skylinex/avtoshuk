import Link from "next/link";
import { brands, cities, categories } from "@/lib/data";
import { getListings } from "@/lib/listings";
import ListingCard from "@/components/ListingCard";
import SearchBar from "@/components/SearchBar";

export const dynamic = "force-dynamic";

const card = "bg-white/[0.04] border rounded-3xl p-6";

export default async function Home() {
  const listings = (await getListings()).slice(0, 3);
  return (
    <div className="space-y-6 -mt-6">
      <section className="glow pt-16 pb-6">
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-5">Каталог запчастин, розборок і СТО України</span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05] max-w-3xl">
          Знайди запчастину <span className="text-[#C6FF3D]">за 10 секунд</span>
        </h1>
        <p className="mt-5 text-zinc-400 max-w-xl text-lg">Оберіть авто та місто: покажемо оголошення, розборки й СТО поруч. Безкоштовно, без комісій.</p>
        <div className="mt-8"><SearchBar /></div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className={`${card} md:col-span-2`}>
          <h2 className="font-semibold mb-4">Популярні марки</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {brands.map((b) => (
              <Link key={b.slug} href={`/zapchastyny/${b.slug}`} className="border rounded-2xl py-5 text-center font-medium hover:border-[#C6FF3D]/60 hover:bg-white/5 transition">{b.name}</Link>
            ))}
          </div>
        </div>
        <div className={card}>
          <h2 className="font-semibold mb-4">СТО поруч</h2>
          <div className="flex flex-wrap gap-2">
            {cities.map((c) => <Link key={c.slug} href={`/sto/${c.slug}`} className="px-3 py-2 bg-white/10 rounded-full text-sm hover:bg-[#C6FF3D] hover:text-black transition">{c.name}</Link>)}
          </div>
          <Link href="/sto/kyiv" className="mt-5 inline-block text-sm text-[#C6FF3D]">Усі автосервіси →</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/instrumenty/to" className={`${card} hover:border-[#C6FF3D]/60 transition`}>
          <div className="text-3xl mb-3">🛠️</div>
          <h2 className="font-semibold">Калькулятор ТО</h2>
          <p className="text-sm text-zinc-400 mt-1">Коли міняти масло, фільтри, ремінь ГРМ та колодки.</p>
        </Link>
        <Link href="/ogoloshennia/nove" className="bg-[#C6FF3D] text-black rounded-3xl p-6 hover:bg-[#d8ff6e] transition">
          <div className="text-3xl mb-3">➕</div>
          <h2 className="font-semibold">Продати запчастину</h2>
          <p className="text-sm mt-1 opacity-80">Подайте оголошення безкоштовно за хвилину.</p>
        </Link>
        <Link href="/dlia-biznesu" className={`${card} hover:border-[#C6FF3D]/60 transition`}>
          <div className="text-3xl mb-3">🏢</div>
          <h2 className="font-semibold">Для СТО й розборок</h2>
          <p className="text-sm text-zinc-400 mt-1">Картка в каталозі та клієнти з пошуку.</p>
        </Link>
      </section>

      <section>
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-xl font-semibold">Нові оголошення</h2>
          <Link href="/ogoloshennia" className="text-sm text-[#C6FF3D]">Усі →</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
      </section>

      <section className={card}>
        <h2 className="font-semibold mb-4">Популярні запчастини</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => <Link key={c.slug} href={`/zapchastyny/skoda/octavia-a7/${c.slug}`} className="px-4 py-2 bg-white/10 rounded-full text-sm hover:bg-white/20">{c.name}</Link>)}
        </div>
      </section>
    </div>
  );
}
