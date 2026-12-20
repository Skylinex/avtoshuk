import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands, brandBySlug, categories, categoryBySlug, cities } from "@/lib/data";
import { mapsSearchUrl } from "@/lib/maps";
import { safeJsonLd } from "@/lib/security";
import LeadForm from "@/components/LeadForm";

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
    title: `${r.c.name} ${r.b.name} ${r.m.name} — ціна в Україні та підбір за VIN`,
    description: `${r.c.name} на ${r.b.name} ${r.m.name} (${r.m.years}): орієнтовна ціна ${r.c.priceRange}, найкращі бренди (${r.c.topBrands.slice(0, 3).join(", ")}), швидка заявка продавцям.`,
    robots: { index: false, follow: true },
    alternates: { canonical: `/zapchastyny/${r.b.slug}/${r.m.slug}` },
  };
}

export default async function Page({ params }: P) {
  const r = await load(params);
  if (!r) notFound();
  const { b, m, c } = r;

  const faq = [
    {
      q: `Скільки коштують ${c.name.toLowerCase()} на ${b.name} ${m.name}?`,
      a: `Орієнтовний діапазон цін в Україні: ${c.priceRange}. Точна ціна залежить від двигуна, року випуску (${m.years}) та виробника (${c.topBrands.slice(0, 3).join(", ")}).`,
    },
    {
      q: `Як не помилитися при покупці ${c.name.toLowerCase()} для ${b.name} ${m.name}?`,
      a: `${c.tip} Найкраще — перевірити сумісність за VIN-кодом перед оплатою.`,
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(ld) }} />

      <div>
        <nav className="text-sm text-[#64748B] mb-3">
          <Link className="hover:text-[#101C2C]" href="/zapchastyny">Запчастини</Link> /{" "}
          <Link className="hover:text-[#101C2C]" href={`/zapchastyny/${b.slug}`}>{b.name}</Link> /{" "}
          <Link className="hover:text-[#101C2C]" href={`/zapchastyny/${b.slug}/${m.slug}`}>{m.name}</Link> / {c.name}
        </nav>
        <h1 className="text-3xl font-bold">
          {c.name} {b.name} {m.name}
        </h1>
        <p className="text-[#64748B] mt-2 max-w-3xl">
          Роки випуску: {m.years}. Орієнтовна ціна в Україні:{" "}
          <span className="text-[#168FE0] font-semibold">{c.priceRange}</span>.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Отримати ціну від продавців за 1 заявку</h2>
        <LeadForm
          compact
          defaultCar={`${b.name} ${m.name} (${m.years})`}
          defaultPart={c.name}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="bg-white border rounded-2xl p-5">
          <h2 className="font-semibold mb-3">Надійні виробники</h2>
          <div className="flex flex-wrap gap-2">
            {c.topBrands.map((tb) => (
              <span key={tb} className="px-3 py-1.5 bg-[#F1F5F9] rounded-full text-sm">
                {tb}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-white border rounded-2xl p-5">
          <h2 className="font-semibold mb-2">Порада перед покупкою</h2>
          <p className="text-sm text-[#334155] leading-relaxed">{c.tip}</p>
        </div>
      </section>

      <section className="bg-white border rounded-2xl p-5">
        <h2 className="font-semibold mb-3">СТО для {b.name} на Google Картах</h2>
        <div className="flex flex-wrap gap-2">
          {cities.map((city) => (
            <a
              key={city.slug}
              href={mapsSearchUrl(`СТО ${b.name} ${city.name}`)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="px-3.5 py-2 bg-[#F1F5F9] hover:bg-[#168FE0] hover:text-white rounded-full text-sm transition"
            >
              СТО {b.name} · {city.name} ↗
            </a>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Часті питання</h2>
        {faq.map((f) => (
          <details key={f.q} className="bg-white border rounded-2xl p-4">
            <summary className="font-medium cursor-pointer text-sm">{f.q}</summary>
            <p className="mt-2 text-sm text-[#334155] leading-relaxed">{f.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
