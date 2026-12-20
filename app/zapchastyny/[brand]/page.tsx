import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands, brandBySlug } from "@/lib/data";

type P = { params: Promise<{ brand: string }> };
export const generateStaticParams = () => brands.map((b) => ({ brand: b.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const b = brandBySlug((await params).brand);
  if (!b) return {};
  return {
    title: `Запчастини ${b.name} — моделі, розборки, СТО`,
    description: `Автозапчастини ${b.name}: оберіть модель, знайдіть розборки та СТО в Україні.`,
    alternates: { canonical: `/zapchastyny/${b.slug}` },
  };
}

export default async function Page({ params }: P) {
  const b = brandBySlug((await params).brand);
  if (!b) notFound();
  return (
    <div>
      <nav className="text-sm text-[#64748B] mb-3"><Link href="/zapchastyny">Запчастини</Link> / {b.name}</nav>
      <h1 className="text-2xl font-bold mb-4">Запчастини {b.name}</h1>
      <div className="grid md:grid-cols-3 gap-4">
        {b.models.map((m) => (
          <Link key={m.slug} href={`/zapchastyny/${b.slug}/${m.slug}`} className="bg-white border rounded-2xl p-4 hover:border-[#168FE0]/60">
            <div className="font-semibold">{b.name} {m.name}</div>
            <div className="text-sm text-[#64748B]">{m.years}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
