import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "@/lib/posts";
import { getAllBlogViews } from "@/lib/blog-views";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Блог: догляд за авто, лайфхаки та вибір запчастин",
  description:
    "Практичні статті та лайфхаки для водіїв України: підготовка до зими, акумулятор, економія палива, перевірка б/у запчастин та інтервали ТО.",
};

export default async function Page() {
  const viewsMap = await getAllBlogViews();
  const enriched = posts
    .map((p) => ({ ...p, views: viewsMap[p.slug] ?? 0 }))
    .sort((a, b) => b.views - a.views || b.publishedAt.localeCompare(a.publishedAt));

  const totalViews = enriched.reduce((sum, p) => sum + p.views, 0);
  const topPost = enriched[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Блог для водіїв</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Догляд за авто, зимові лайфхаки, поради щодо ремонту й вибору запчастин.
          </p>
        </div>
        <Link
          href="/zapyt"
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-xs font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap transition"
        >
          Залишити заявку на деталь →
        </Link>
      </div>

      {/* Real view statistics bar */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-zinc-500">Статей у блозі</div>
          <div className="text-2xl font-extrabold text-white mt-0.5">{enriched.length}</div>
        </div>
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-zinc-500">Переглядів загалом</div>
          <div className="text-2xl font-extrabold text-[#C6FF3D] mt-0.5">
            {totalViews.toLocaleString("uk-UA")}
          </div>
        </div>
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 min-w-0">
          <div className="text-xs text-zinc-500">Топ стаття</div>
          <div className="text-sm font-semibold text-white mt-1 truncate">
            {topPost ? topPost.title : "—"}
          </div>
          {topPost && (
            <div className="text-[11px] text-zinc-400">{topPost.views.toLocaleString("uk-UA")} перегл.</div>
          )}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {enriched.map((p) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}`}
            className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-2.5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-white/[0.07] text-zinc-300 font-medium">
                  {p.category}
                </span>
                <span className="text-zinc-500">
                  {p.readTime} · 👁 {p.views.toLocaleString("uk-UA")}
                </span>
              </div>
              <h2 className="font-bold text-base text-white leading-snug">{p.title}</h2>
              <p className="text-xs text-zinc-400 line-clamp-2">{p.description}</p>
            </div>
            <span className="text-xs font-medium text-[#C6FF3D]">Читати →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
