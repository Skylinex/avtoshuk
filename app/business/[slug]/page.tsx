import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { businesses, typeLabels } from "@/lib/data";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => businesses.map((b) => ({ slug: b.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const b = businesses.find((x) => x.slug === slug);
  if (!b) return {};
  return { title: `${b.name} — ${typeLabels[b.type]} в Україні`, description: b.description };
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const b = businesses.find((x) => x.slug === slug);
  if (!b) notFound();
  return (
    <div className="max-w-2xl space-y-5">
      <nav className="text-sm text-zinc-400">
        <Link className="hover:text-white" href="/agregatory">Агрегатори</Link> / {b.name}
      </nav>
      <div className="flex items-center gap-3">
        <h1 className="text-3xl font-bold">{b.name}</h1>
        <span className="text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] px-3 py-1 rounded-full">{typeLabels[b.type]}</span>
      </div>
      <div className="bg-white/[0.04] border rounded-2xl p-6 space-y-4">
        <p className="text-zinc-300 leading-relaxed">{b.description}</p>
        <a
          href={b.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-block bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold px-6 py-3 rounded-xl transition"
        >
          Відкрити {b.name} ↗
        </a>
      </div>
    </div>
  );
}
