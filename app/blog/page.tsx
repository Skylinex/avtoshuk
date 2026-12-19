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
          <p className="text-sm text-[#64748B] mt-1">
            Догляд за авто, зимові лайфхаки, поради щодо ремонту й вибору запчастин.
          </p>
        </div>
        <Link
          href="/zapyt"
          className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold px-4 py-2.5 rounded-xl whitespace-nowrap transition"
        >
          Залишити заявку на деталь →
        </Link>
      </div>

      {/* Real view statistics bar */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Статей у блозі</div>
          <div className="text-2xl font-extrabold text-[#101C2C] mt-0.5">{enriched.length}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Переглядів загалом</div>
          <div className="text-2xl font-extrabold text-[#168FE0] mt-0.5">
            {totalViews.toLocaleString("uk-UA")}
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 min-w-0">
          <div className="text-xs text-[#64748B]">Топ стаття</div>
          <div className="text-sm font-semibold text-[#101C2C] mt-1 truncate">
            {topPost ? topPost.title : "—"}
          </div>
          {topPost && (
            <div className="text-[11px] text-[#64748B]">{topPost.views.toLocaleString("uk-UA")} перегл.</div>
          )}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {enriched.map((p) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}`}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-4 hover:border-[#168FE0]/60 transition flex flex-col justify-between gap-2.5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-white/[0.07] text-[#334155] font-medium">
                  {p.category}
                </span>
                <span className="text-[#64748B]">
                  {p.readTime} · 👁 {p.views.toLocaleString("uk-UA")}
                </span>
              </div>
              <h2 className="font-bold text-base text-[#101C2C] leading-snug">{p.title}</h2>
              <p className="text-xs text-[#64748B] line-clamp-2">{p.description}</p>
            </div>
            <span className="text-xs font-medium text-[#168FE0]">Читати →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
