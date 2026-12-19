import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { businesses, cities, brandBySlug, typeLabels } from "@/lib/data";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => businesses.map((b) => ({ slug: b.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const b = businesses.find((x) => x.slug === slug);
  if (!b) return {};
  const city = cities.find((c) => c.slug === b.city)!;
  return { title: `${b.name} — ${typeLabels[b.type]} ${city.in}`, description: `${b.name}: ${b.address}, ${city.name}. Телефон, послуги, марки авто.` };
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const b = businesses.find((x) => x.slug === slug);
  if (!b) notFound();
  const city = cities.find((c) => c.slug === b.city)!;
  const ld = {
    "@context": "https://schema.org", "@type": "AutoRepair", name: b.name,
    address: { "@type": "PostalAddress", streetAddress: b.address, addressLocality: city.name, addressCountry: "UA" },
    telephone: b.phone,
  };
  return (
    <div className="max-w-2xl space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="text-sm text-zinc-400"><Link href={`/sto/${city.slug}`}>{typeLabels[b.type]} {city.in}</Link> / {b.name}</nav>
      <h1 className="text-2xl font-bold">{b.name}</h1>
      <div className="bg-white/[0.04] border rounded-2xl p-5 space-y-2">
        <p>{b.description}</p>
        <p><b>Адреса:</b> {b.address}, {city.name}</p>
        {b.premium ? <p><b>Телефон:</b> <a className="text-[#C6FF3D]" href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a></p>
          : <p className="text-sm text-zinc-400">Телефон доступний у платній картці.</p>}
        {b.services.length > 0 && <p><b>Послуги:</b> {b.services.join(", ")}</p>}
        {b.brands.length > 0 && <p><b>Марки:</b> {b.brands.map((s) => brandBySlug(s)?.name).join(", ")}</p>}
      </div>
    </div>
  );
}
