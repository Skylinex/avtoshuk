import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands, brandBySlug, categories } from "@/lib/data";
import LeadForm from "@/components/LeadForm";

type P = { params: Promise<{ brand: string; model: string }> };
export const generateStaticParams = () =>
  brands.flatMap((b) => b.models.map((m) => ({ brand: b.slug, model: m.slug })));

async function load(params: P["params"]) {
  const { brand, model } = await params;
  const b = brandBySlug(brand);
  const m = b?.models.find((x) => x.slug === model);
  return b && m ? { b, m } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await load(params);
  if (!r) return {};
  return {
    title: `Запчастини ${r.b.name} ${r.m.name} (${r.m.years}) — підбір і ціни`,
    description: `Автозапчастини для ${r.b.name} ${r.m.name}: гальма, підвіска, фільтри, ГРМ, акумулятори, свічки. Залиште заявку й отримайте ціни від продавців.`,
    alternates: { canonical: `/zapchastyny/${r.b.slug}/${r.m.slug}` },
  };
}

export default async function Page({ params }: P) {
  const r = await load(params);
  if (!r) notFound();
  const { b, m } = r;
  return (
    <div className="space-y-6">
      <div>
        <nav className="text-sm text-[#64748B] mb-2">
          <Link className="hover:text-[#101C2C]" href="/zapchastyny">Запчастини</Link> /{" "}
          <Link className="hover:text-[#101C2C]" href={`/zapchastyny/${b.slug}`}>{b.name}</Link> / {m.name}
        </nav>
        <h1 className="text-3xl font-bold mb-1">
          Запчастини {b.name} {m.name}
        </h1>
        <p className="text-[#64748B] text-sm">
          Роки випуску: {m.years}. Оберіть категорію або залиште заявку на потрібну деталь.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/zapchastyny/${b.slug}/${m.slug}/${c.slug}`}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-4 hover:border-[#168FE0]/60 transition"
          >
            <div className="font-semibold text-base">{c.name}</div>
            <div className="text-sm text-[#168FE0] mt-1">{c.priceRange}</div>
            <div className="text-xs text-[#64748B] mt-1.5">{c.topBrands.slice(0, 4).join(" · ")}</div>
          </Link>
        ))}
      </div>

      <section className="space-y-2.5">
        <h2 className="text-lg font-bold">Швидка заявка на {b.name} {m.name}</h2>
        <LeadForm compact defaultCar={`${b.name} ${m.name} (${m.years})`} />
      </section>
    </div>
  );
}
