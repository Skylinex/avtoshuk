import Link from "next/link";
import type { Listing } from "@/lib/listings";
import { brandBySlug, cityBySlug } from "@/lib/data";

export default function ListingCard({ l }: { l: Listing }) {
  const brand = brandBySlug(l.brand);
  const model = brand?.models.find((m) => m.slug === l.model);
  return (
    <Link href={`/ogoloshennia/${l.id}`} className="bg-white/[0.04] border rounded-2xl p-4 hover:border-[#C6FF3D]/60 block">
      {l.top && <span className="text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] px-2 py-0.5 rounded-full">ТОП</span>}
      <div className="font-semibold mt-1">{l.title}</div>
      <div className="text-[#C6FF3D] font-bold mt-1">{l.price.toLocaleString("uk-UA")} ₴</div>
      <div className="text-sm text-zinc-400 mt-1">{brand?.name} {model?.name} · {cityBySlug(l.city)?.name}</div>
    </Link>
  );
}
