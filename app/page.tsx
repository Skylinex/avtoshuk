import Link from "next/link";
import { brands, cities, categories } from "@/lib/data";
import { aggregators } from "@/lib/aggregators";
import SearchBar from "@/components/SearchBar";

const card = "bg-white/[0.04] border rounded-3xl p-6";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="pt-8 pb-4">
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-5">
          7 реальних майданчиків України в одному пошуку
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05] max-w-3xl">
          Знайди запчастину <span className="text-[#C6FF3D]">за 10 секунд</span>
        </h1>
        <p className="mt-5 text-zinc-400 max-w-xl text-lg">
          Оберіть авто та місто: покажемо прямий пошук на Avtopro, EXIST, dok.ua, Запчастини RIA, ROZETKA, Prom і OLX плюс СТО на Картах.
        </p>
        <div className="mt-8">
          <SearchBar />
        </div>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="font-semibold text-lg">Реальні агрегатори та маркетплейси</h2>
            <p className="text-sm text-zinc-400">Миттєвий перехід до найбільших каталогів нових і б/у запчастин України.</p>
          </div>
          <Link href="/agregatory" className="text-sm text-[#C6FF3D]">
            Усі майданчики →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {aggregators.slice(0, 4).map((a) => (
            <a
              key={a.slug}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="border rounded-2xl p-4 hover:border-[#C6FF3D]/60 hover:bg-white/[0.04] transition flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{a.shortName}</span>
                  <span className="text-[11px] text-[#C6FF3D]">{a.focusLabel}</span>
                </div>
                <div className="text-xs text-zinc-400 mt-1">{a.catalogSize}</div>
              </div>
              <span className="text-xs text-zinc-300 mt-1">{a.badge} ↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className={`${card} md:col-span-2`}>
          <h2 className="font-semibold mb-4">Популярні марки в Україні</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {brands.map((b) => (
              <Link
                key={b.slug}
                href={`/zapchastyny/${b.slug}`}
                className="border rounded-2xl py-4 px-2 text-center text-sm font-medium hover:border-[#C6FF3D]/60 hover:bg-white/5 transition"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>
        <div className={card}>
          <h2 className="font-semibold mb-4">СТО й розборки на Картах</h2>
          <div className="flex flex-wrap gap-2">
            {cities.map((c) => (
              <Link
                key={c.slug}
                href={`/sto/${c.slug}`}
                className="px-3 py-2 bg-white/10 rounded-full text-sm hover:bg-[#C6FF3D] hover:text-black transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
          <Link href="/sto/kyiv" className="mt-5 inline-block text-sm text-[#C6FF3D]">
            Відкрити каталог СТО →
          </Link>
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
          <p className="text-sm mt-1 opacity-80">Подайте власне оголошення безкоштовно за хвилину.</p>
        </Link>
        <Link href="/dlia-biznesu" className={`${card} hover:border-[#C6FF3D]/60 transition`}>
          <div className="text-3xl mb-3">🏢</div>
          <h2 className="font-semibold">Для СТО й розборок</h2>
          <p className="text-sm text-zinc-400 mt-1">Додайте свою точку в каталог і отримуйте клієнтів із пошуку.</p>
        </Link>
      </section>

      <section className={card}>
        <h2 className="font-semibold mb-4">Швидкий підбір популярних запчастин</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/zapchastyny/skoda/octavia-a7/${c.slug}`}
              className="px-4 py-2 bg-white/10 rounded-full text-sm hover:bg-white/20 transition"
            >
              {c.name} · <span className="text-zinc-400">{c.priceRange}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
