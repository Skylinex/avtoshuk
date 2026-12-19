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

      <nav className="text-xs text-[#64748B]">
        <Link className="hover:text-[#101C2C]" href="/blog">Блог</Link> / {p.title}
      </nav>

      <header className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-[#168FE0]/15 text-[#168FE0] font-medium">
            {p.category}
          </span>
          <span className="text-[#64748B]">{p.readTime} читання</span>
          <span className="text-[#64748B]">{p.publishedAt}</span>
          <ViewTracker slug={p.slug} initialViews={initialViews} />
        </div>
        <h1 className="text-3xl font-extrabold leading-tight">{p.title}</h1>
        <p className="text-[#64748B] text-base leading-relaxed">{p.description}</p>
      </header>

      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-6">
        {p.sections.map((s, i) => (
          <section key={i} className="space-y-2.5">
            {s.heading && <h2 className="text-lg sm:text-xl font-bold text-[#101C2C]">{s.heading}</h2>}
            <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">{s.text}</p>
            {s.bullets && s.bullets.length > 0 && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#334155] leading-relaxed">
                {s.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            )}
            {s.tip && (
              <div className="bg-[#168FE0]/[0.08] border border-[#168FE0]/25 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                <span className="font-semibold text-[#168FE0]">Порада: </span>
                {s.tip}
              </div>
            )}
          </section>
        ))}
      </div>

      <div className="bg-[#168FE0]/10 border border-[#168FE0]/35 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold text-[#101C2C] text-sm">Потрібна деталь під твоє авто?</div>
          <p className="text-xs text-[#334155] mt-0.5">
            Залиш заявку — продавці та розборки самі запропонують ціни без комісії.
          </p>
        </div>
        <Link
          href={`/zapyt?part=${encodeURIComponent(p.ctaPart)}`}
          className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap transition"
        >
          {p.ctaLabel} →
        </Link>
      </div>

      <section className="space-y-2.5 pt-2">
        <h2 className="text-base font-bold text-[#101C2C]">Читайте також</h2>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {related.map((r) => (
            <Link
              key={r.slug}
              href={`/blog/${r.slug}`}
              className="bg-white border border-[#E2E8F0] rounded-xl p-3 hover:border-[#168FE0]/60 transition"
            >
              <div className="text-[11px] text-[#64748B] mb-1">{r.category}</div>
              <div className="text-xs font-semibold text-[#101C2C] line-clamp-2">{r.title}</div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
