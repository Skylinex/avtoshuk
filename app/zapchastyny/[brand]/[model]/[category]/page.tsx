import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands, brandBySlug, categories, categoryBySlug, businesses, cities } from "@/lib/data";
import { getListings } from "@/lib/listings";
import ListingCard from "@/components/ListingCard";

export const revalidate = 300;
type P = { params: Promise<{ brand: string; model: string; category: string }> };
export const generateStaticParams = () =>
  brands.flatMap((b) => b.models.flatMap((m) => categories.map((c) => ({ brand: b.slug, model: m.slug, category: c.slug }))));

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
  return { title: `${r.c.name} ${r.b.name} ${r.m.name} — купити, б/у, ціни`, description: `${r.c.name} для ${r.b.name} ${r.m.name} (${r.m.years}): поради з вибору, оголошення, розборки та СТО.` };
}

export default async function Page({ params }: P) {
  const r = await load(params);
  if (!r) notFound();
  const { b, m, c } = r;
  const listings = (await getListings()).filter((l) => l.brand === b.slug && l.model === m.slug);
  const shops = businesses.filter((x) => x.brands.includes(b.slug));
  const faq = [
    { q: `Як вибрати ${c.name.toLowerCase()} для ${b.name} ${m.name}?`, a: `${c.tip} Перед покупкою звіряйте номер запчастини з VIN-кодом автомобіля.` },
    { q: `Де купити б/у ${c.name.toLowerCase()} для ${b.name} ${m.name}?`, a: "У розборках і в оголошеннях на Автошуку. Просіть фото й гарантію повернення." },
  ];
  const ld = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="text-sm text-zinc-400"><Link href="/zapchastyny">Запчастини</Link> / <Link href={`/zapchastyny/${b.slug}`}>{b.name}</Link> / <Link href={`/zapchastyny/${b.slug}/${m.slug}`}>{m.name}</Link> / {c.name}</nav>
      <h1 className="text-2xl font-bold">{c.name} {b.name} {m.name}</h1>
      <p className="text-zinc-400">{c.tip}</p>

      <section>
        <h2 className="text-lg font-semibold mb-3">Оголошення</h2>
        {listings.length ? (
          <div className="grid md:grid-cols-3 gap-4">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        ) : (
          <div className="bg-white/[0.04] border rounded-2xl p-5 text-zinc-400">
            Поки що немає оголошень. <Link href="/ogoloshennia/nove" className="text-[#C6FF3D] font-medium">Подайте перше безкоштовно →</Link>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Розборки, СТО й магазини {b.name}</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {shops.map((s) => (
            <Link key={s.slug} href={`/business/${s.slug}`} className="bg-white/[0.04] border rounded-2xl p-4 hover:border-[#C6FF3D]/60">
              <div className="font-semibold">{s.name}</div>
              <div className="text-sm text-zinc-400">{cities.find((x) => x.slug === s.city)?.name}</div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">Часті питання</h2>
        {faq.map((f) => (
          <details key={f.q} className="bg-white/[0.04] border rounded-lg p-3 mb-2"><summary className="font-medium cursor-pointer">{f.q}</summary><p className="mt-2 text-zinc-400">{f.a}</p></details>
        ))}
      </section>
    </div>
  );
}
