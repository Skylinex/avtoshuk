import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { postBySlug, posts } from "@/lib/posts";
import { getBlogViews } from "@/lib/blog-views";
import { safeJsonLd } from "@/lib/security";
import ViewTracker from "@/components/ViewTracker";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = postBySlug(slug);
  return p ? { title: p.title, description: p.description } : {};
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const p = postBySlug(slug);
  if (!p) notFound();

  const initialViews = await getBlogViews(p.slug);
  const related = posts.filter((x) => x.slug !== p.slug).slice(0, 3);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    datePublished: p.publishedAt,
    inLanguage: "uk",
    publisher: {
      "@type": "Organization",
      name: "Автошук",
      url: "https://avtoshuk.com",
    },
  };

  return (
    <article className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(ld) }} />

      <nav className="text-xs text-zinc-400">
        <Link className="hover:text-white" href="/blog">Блог</Link> / {p.title}
      </nav>

      <header className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-[#C6FF3D]/15 text-[#C6FF3D] font-medium">
            {p.category}
          </span>
          <span className="text-zinc-500">{p.readTime} читання</span>
          <span className="text-zinc-500">{p.publishedAt}</span>
          <ViewTracker slug={p.slug} initialViews={initialViews} />
        </div>
        <h1 className="text-3xl font-extrabold leading-tight">{p.title}</h1>
        <p className="text-zinc-400 text-base leading-relaxed">{p.description}</p>
      </header>

      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-6">
        {p.sections.map((s, i) => (
          <section key={i} className="space-y-2.5">
            {s.heading && <h2 className="text-lg sm:text-xl font-bold text-white">{s.heading}</h2>}
            <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">{s.text}</p>
            {s.bullets && s.bullets.length > 0 && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-300 leading-relaxed">
                {s.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            )}
            {s.tip && (
              <div className="bg-[#C6FF3D]/[0.08] border border-[#C6FF3D]/25 rounded-xl px-4 py-3 text-xs sm:text-sm text-zinc-200 leading-relaxed">
                <span className="font-semibold text-[#C6FF3D]">Порада: </span>
                {s.tip}
              </div>
            )}
          </section>
        ))}
      </div>

      <div className="bg-[#C6FF3D]/10 border border-[#C6FF3D]/35 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold text-white text-sm">Потрібна деталь під твоє авто?</div>
          <p className="text-xs text-zinc-300 mt-0.5">
            Залиш заявку — продавці та розборки самі запропонують ціни без комісії.
          </p>
        </div>
        <Link
          href={`/zapyt?part=${encodeURIComponent(p.ctaPart)}`}
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-xs font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap transition"
        >
          {p.ctaLabel} →
        </Link>
      </div>

      <section className="space-y-2.5 pt-2">
        <h2 className="text-base font-bold text-white">Читайте також</h2>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {related.map((r) => (
            <Link
              key={r.slug}
              href={`/blog/${r.slug}`}
              className="bg-white/[0.03] border border-white/10 rounded-xl p-3 hover:border-[#C6FF3D]/60 transition"
            >
              <div className="text-[11px] text-zinc-500 mb-1">{r.category}</div>
              <div className="text-xs font-semibold text-white line-clamp-2">{r.title}</div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
