import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands, brandBySlug, categories } from "@/lib/data";
import AggregatorLinks from "@/components/AggregatorLinks";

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
    title: `Запчастини ${r.b.name} ${r.m.name} (${r.m.years}) — каталог і ціни`,
    description: `Автозапчастини для ${r.b.name} ${r.m.name}: гальма, підвіска, фільтри, ГРМ, акумулятори, свічки. Порівняння на українських агрегаторах.`,
  };
}

export default async function Page({ params }: P) {
  const r = await load(params);
  if (!r) notFound();
  const { b, m } = r;
  return (
    <div className="space-y-8">
      <div>
        <nav className="text-sm text-zinc-400 mb-3">
          <Link className="hover:text-white" href="/zapchastyny">Запчастини</Link> /{" "}
          <Link className="hover:text-white" href={`/zapchastyny/${b.slug}`}>{b.name}</Link> / {m.name}
        </nav>
        <h1 className="text-3xl font-bold mb-1">
          Запчастини {b.name} {m.name}
        </h1>
        <p className="text-zinc-400">Роки випуску: {m.years}. Оберіть категорію запчастин або шукайте одразу по всіх майданчиках.</p>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/zapchastyny/${b.slug}/${m.slug}/${c.slug}`}
            className="bg-white/[0.04] border rounded-2xl p-5 hover:border-[#C6FF3D]/60 transition"
          >
            <div className="font-semibold text-lg">{c.name}</div>
            <div className="text-sm text-[#C6FF3D] mt-1">{c.priceRange}</div>
            <div className="text-xs text-zinc-400 mt-2">{c.topBrands.slice(0, 4).join(" · ")}</div>
          </Link>
        ))}
      </div>

      <AggregatorLinks
        query={`запчастини ${b.name} ${m.name}`}
        title={`Усі запчастини на ${b.name} ${m.name} на майданчиках України`}
      />
    </div>
  );
}
