import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, cityBySlug, businesses, typeLabels } from "@/lib/data";

type P = { params: Promise<{ city: string }> };
export const generateStaticParams = () => cities.map((c) => ({ city: c.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cityBySlug((await params).city);
  if (!c) return {};
  return { title: `СТО та розборки ${c.in} — каталог автосервісів`, description: `Автосервіси, розборки й магазини запчастин ${c.in}: контакти, послуги, марки авто.` };
}

export default async function Page({ params }: P) {
  const c = cityBySlug((await params).city);
  if (!c) notFound();
  const list = businesses.filter((b) => b.city === c.slug).sort((a, b) => Number(b.premium) - Number(a.premium));
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">СТО, розборки та магазини {c.in}</h1>
      <p className="text-zinc-400 mb-4">Каталог автосервісів і продавців запчастин. Власник? <Link className="text-[#C6FF3D]" href="/dlia-biznesu">Додайте свою картку</Link>.</p>
      <div className="flex gap-2 mb-5 text-sm">
        {cities.map((x) => <Link key={x.slug} href={`/sto/${x.slug}`} className={`px-3 py-1 rounded-full ${x.slug === c.slug ? "bg-[#C6FF3D] text-black" : "bg-white/[0.04] border"}`}>{x.name}</Link>)}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {list.map((b) => (
          <Link key={b.slug} href={`/business/${b.slug}`} className={`bg-white/[0.04] border rounded-2xl p-4 hover:border-[#C6FF3D]/60 ${b.premium ? "ring-2 ring-[#C6FF3D]/40" : ""}`}>
            <div className="flex items-center gap-2"><span className="font-semibold">{b.name}</span>
              <span className="text-xs bg-white/10 px-2 py-0.5 rounded">{typeLabels[b.type]}</span>
              {b.premium && <span className="text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] px-2 py-0.5 rounded">Рекомендуємо</span>}</div>
            <div className="text-sm text-zinc-400 mt-1">{b.address}</div>
          </Link>
        ))}
        {!list.length && <p className="text-zinc-400">Поки що немає записів.</p>}
      </div>
    </div>
  );
}
