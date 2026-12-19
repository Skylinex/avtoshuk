import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands, brandBySlug, categories, categoryBySlug, cities } from "@/lib/data";
import { getListings } from "@/lib/listings";
import { mapsSearchUrl } from "@/lib/aggregators";
import ListingCard from "@/components/ListingCard";
import AggregatorLinks from "@/components/AggregatorLinks";

export const revalidate = 300;
type P = { params: Promise<{ brand: string; model: string; category: string }> };
export const generateStaticParams = () =>
  brands.flatMap((b) =>
    b.models.flatMap((m) => categories.map((c) => ({ brand: b.slug, model: m.slug, category: c.slug })))
  );

async function load(params: P["params"]) {
  const { brand, model, category } = await params;
  const b = brandBySlug(brand);
  const m = b?.models.find((x) => x.slug === model);
  const c = categoryBySlug(category);
  return b && m && c ? { b, m, c } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await load(params);
  if (!r) return {};
  return {
    title: `${r.c.name} ${r.b.name} ${r.m.name} — порівняти ціни, де купити`,
    description: `${r.c.name} для ${r.b.name} ${r.m.name} (${r.m.years}): пошук на Avtopro, EXIST, dok.ua, RIA, Prom, Rozetka та OLX. Орієнтовні ціни ${r.c.priceRange} і надійні бренди.`,
  };
}

export default async function Page({ params }: P) {
  const r = await load(params);
  if (!r) notFound();
  const { b, m, c } = r;
  const query = `${c.searchWord} ${b.name} ${m.name}`;
  const listings = (await getListings()).filter((l) => l.brand === b.slug && l.model === m.slug);

  const faq = [
    {
      q: `Скільки коштують ${c.name.toLowerCase()} на ${b.name} ${m.name}?`,
      a: `Орієнтовний діапазон цін в Україні: ${c.priceRange}. Точна ціна залежить від двигуна, року випуску (${m.years}) та виробника (${c.topBrands.slice(0, 3).join(", ")}).`,
    },
    {
      q: `Як вибрати ${c.name.toLowerCase()} для ${b.name} ${m.name}?`,
      a: `${c.tip} Перед покупкою звіряйте каталожний номер запчастини за VIN-кодом автомобіля.`,
    },
    {
      q: `Де купити ${c.name.toLowerCase()} для ${b.name} ${m.name} онлайн?`,
      a: "Порівняйте ціни одразу на Avtopro.ua, EXIST.UA, dok.ua, Запчастини RIA.com, Prom.ua, ROZETKA та OLX за посиланнями вище.",
    },
  ];

  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <div>
        <nav className="text-sm text-zinc-400 mb-3">
          <Link className="hover:text-white" href="/zapchastyny">Запчастини</Link> /{" "}
          <Link className="hover:text-white" href={`/zapchastyny/${b.slug}`}>{b.name}</Link> /{" "}
          <Link className="hover:text-white" href={`/zapchastyny/${b.slug}/${m.slug}`}>{m.name}</Link> / {c.name}
        </nav>
        <h1 className="text-3xl font-bold">
          {c.name} {b.name} {m.name}
        </h1>
        <p className="text-zinc-400 mt-2 max-w-3xl">
          Роки випуску: {m.years}. Орієнтовна ціна в Україні: <span className="text-[#C6FF3D] font-semibold">{c.priceRange}</span>.
        </p>
      </div>

      <AggregatorLinks
        query={query}
        title={`Де купити ${c.name.toLowerCase()} на ${b.name} ${m.name}`}
        subtitle="Прямий перехід до реального пошуку на найбільших українських майданчиках."
      />

      <section className="grid gap-4 md:grid-cols-2">
        <div className="bg-white/[0.04] border rounded-2xl p-5">
          <h2 className="font-semibold mb-3">Надійні виробники</h2>
          <div className="flex flex-wrap gap-2">
            {c.topBrands.map((tb) => (
              <span key={tb} className="px-3 py-1.5 bg-white/10 rounded-full text-sm">
                {tb}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-5">
          <h2 className="font-semibold mb-2">Порада перед покупкою</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">{c.tip}</p>
        </div>
      </section>

      <section className="bg-white/[0.04] border rounded-2xl p-5">
        <h2 className="font-semibold mb-3">Знайти СТО або розборку {b.name} на Google Картах</h2>
        <div className="flex flex-wrap gap-2">
          {cities.map((city) => (
            <a
              key={city.slug}
              href={mapsSearchUrl(`СТО ${b.name} ${city.name}`)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="px-3.5 py-2 bg-white/10 hover:bg-[#C6FF3D] hover:text-black rounded-full text-sm transition"
            >
              СТО {b.name} · {city.name} ↗
            </a>
          ))}
        </div>
      </section>

      {listings.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-3">Оголошення на Автошуку</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {listings.map((l) => (
              <ListingCard key={l.id} l={l} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-semibold mb-3">Часті питання</h2>
        <div className="space-y-2">
          {faq.map((f) => (
            <details key={f.q} className="bg-white/[0.04] border rounded-2xl p-4">
              <summary className="font-medium cursor-pointer">{f.q}</summary>
              <p className="mt-2 text-sm text-zinc-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
