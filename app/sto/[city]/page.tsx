import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, cityBySlug, services } from "@/lib/data";
import { mapsSearchUrl } from "@/lib/maps";
import { listRequests } from "@/lib/requests-store";
import LeadForm from "@/components/LeadForm";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cityBySlug((await params).city);
  if (!c) return {};
  return {
    title: `Запчастини, СТО та авторозборки ${c.in}`,
    description: `Заявки на підбір запчастин, авторозборки та СТО ${c.in}. Отримуйте ціни напряму від продавців без комісії.`,
  };
}

export default async function Page({ params }: P) {
  const { city } = await params;
  const c = cityBySlug(city);
  if (!c) notFound();

  const cityRequests = (await listRequests()).filter(
    (r) => r.city.toLowerCase() === c.name.toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Запчастини, СТО й розборки {c.in}</h1>
        <p className="text-zinc-400 text-sm">
          Залишай заявку на запчастину або знаходь автосервіси поруч. Власник СТО чи розборки?{" "}
          <Link className="text-[#C6FF3D] underline" href="/auth?mode=register&role=supplier">
            Підключайся безкоштовно
          </Link>
          .
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs">
        {cities.map((x) => (
          <Link
            key={x.slug}
            href={`/sto/${x.slug}`}
            className={`px-3 py-1.5 rounded-full transition ${
              x.slug === c.slug
                ? "bg-[#C6FF3D] text-black font-semibold"
                : "bg-white/[0.04] border border-white/10 hover:border-[#C6FF3D]/60 text-zinc-300"
            }`}
          >
            {x.name}
          </Link>
        ))}
      </div>

      <section className="space-y-2.5">
        <h2 className="text-lg font-bold">Залишити заявку на запчастину {c.in}</h2>
        <LeadForm compact />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Заявки водіїв {c.in} ({cityRequests.length})</h2>
          <Link href="/zayavky" className="text-xs text-[#C6FF3D] hover:underline">
            Усі міста →
          </Link>
        </div>
        {cityRequests.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {cityRequests.map((r) => {
              const best = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
              return (
                <Link
                  key={r.id}
                  href={`/zayavky/${r.id}`}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 hover:border-[#C6FF3D]/60 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{r.part}</div>
                    <div className="text-xs text-zinc-400 mt-0.5 truncate">{r.car}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-[#C6FF3D]">
                      {best !== null ? `від ${best.toLocaleString("uk-UA")} ₴` : "Очікує"}
                    </div>
                    <div className="text-[11px] text-zinc-500">{r.offers.length} проп.</div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 text-sm text-zinc-400">
            Заявок {c.in} поки немає — створіть першу вище.
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Знайти СТО {c.in} на Google Картах</h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <a
              key={s}
              href={mapsSearchUrl(`${s} ${c.name}`)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="bg-white/[0.03] border border-white/10 rounded-xl p-3.5 hover:border-[#C6FF3D]/60 transition flex items-center justify-between gap-2 text-sm"
            >
              <span className="font-medium">{s}</span>
              <span className="text-[#C6FF3D]">↗</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
