import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "@/lib/posts";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.description } : {};
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <article className="max-w-2xl space-y-3">
      <nav className="text-sm text-slate-500"><Link href="/blog">Блог</Link> / {p.title}</nav>
      <h1 className="text-2xl font-bold">{p.title}</h1>
      {p.body.map((t, i) => <p key={i} className="text-slate-800 leading-relaxed">{t}</p>)}
    </article>
  );
}
