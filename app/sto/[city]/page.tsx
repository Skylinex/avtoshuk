import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, cityBySlug, businesses, services, typeLabels } from "@/lib/data";
import { mapsSearchUrl } from "@/lib/aggregators";

type P = { params: Promise<{ city: string }> };
export const generateStaticParams = () => cities.map((c) => ({ city: c.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = cityBySlug((await params).city);
  if (!c) return {};
  return {
    title: `СТО, авторозборки та запчастини ${c.in}`,
    description: `Швидкий пошук автосервісів, розборок і магазинів запчастин ${c.in} на Google Картах, Запчастини RIA.com, Avtopro та EXIST.UA.`,
  };
}

export default async function Page({ params }: P) {
  const c = cityBySlug((await params).city);
  if (!c) notFound();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">СТО, розборки та запчастини {c.in}</h1>
        <p className="text-zinc-400">
          Реальні сервіси на Google Картах і перевірені всеукраїнські платформи з доставкою {c.in}. Власник СТО?{" "}
          <Link className="text-[#C6FF3D] underline" href="/dlia-biznesu">Додайте свою картку</Link>.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        {cities.map((x) => (
          <Link
            key={x.slug}
            href={`/sto/${x.slug}`}
            className={`px-4 py-2 rounded-full transition ${
              x.slug === c.slug ? "bg-[#C6FF3D] text-black font-semibold" : "bg-white/[0.04] border hover:border-[#C6FF3D]/60"
            }`}
          >
            {x.name}
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Знайти реальні СТО й розборки {c.in} на Картах</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <a
              key={s}
              href={mapsSearchUrl(`${s} ${c.name}`)}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="bg-white/[0.04] border rounded-2xl p-4 hover:border-[#C6FF3D]/60 transition flex items-center justify-between gap-2"
            >
              <span className="font-medium text-sm">{s}</span>
              <span className="text-[#C6FF3D] text-sm">↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Перевірені майданчики запчастин {c.in}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <a
            href={`https://zapchasti.ria.com/uk/c/legkovye/${c.riaSlug}/`}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="bg-white/[0.04] border rounded-2xl p-5 hover:border-[#C6FF3D]/60 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-lg">Запчастини RIA.com · {c.name}</span>
              <span className="text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] px-2.5 py-0.5 rounded-full">Розборки й нові</span>
            </div>
            <p className="text-sm text-zinc-400 mt-2">Оголошення про нові та б/у автозапчастини від продавців {c.in}.</p>
          </a>
          {businesses.filter((b) => b.slug !== "ria-zapchastyny").map((b) => (
            <a
              key={b.slug}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="bg-white/[0.04] border rounded-2xl p-5 hover:border-[#C6FF3D]/60 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-lg">{b.name}</span>
                <span className="text-xs bg-white/10 text-zinc-300 px-2.5 py-0.5 rounded-full">{typeLabels[b.type]}</span>
              </div>
              <p className="text-sm text-zinc-400 mt-2">{b.description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
