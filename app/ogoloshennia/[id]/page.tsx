import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getListings } from "@/lib/listings";
import { brandBySlug, cityBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const l = (await getListings()).find((x) => x.id === id);
  return l ? { title: l.title, description: l.description.slice(0, 150) } : {};
}

export default async function Page({ params }: P) {
  const { id } = await params;
  const l = (await getListings()).find((x) => x.id === id);
  if (!l) notFound();
  const b = brandBySlug(l.brand);
  const m = b?.models.find((x) => x.slug === l.model);
  return (
    <div className="max-w-2xl space-y-3">
      <nav className="text-sm text-slate-500"><Link href="/ogoloshennia">Оголошення</Link> / {l.title}</nav>
      <h1 className="text-2xl font-bold">{l.title}</h1>
      <div className="text-2xl font-bold text-orange-700">{l.price.toLocaleString("uk-UA")} ₴</div>
      <div className="bg-white border rounded-xl p-5 space-y-2">
        <p>{l.description || "Без опису."}</p>
        <p><b>Авто:</b> {b?.name} {m?.name}</p>
        <p><b>Місто:</b> {cityBySlug(l.city)?.name}</p>
        <p><b>Телефон:</b> <a className="text-orange-700" href={`tel:${l.phone.replace(/\s/g, "")}`}>{l.phone}</a></p>
      </div>
      <p className="text-xs text-slate-500">Остерігайтеся шахраїв: не платіть наперед незнайомцям, перевіряйте запчастину при отриманні.</p>
    </div>
  );
}
