import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obdCodes, obdByCode, severityMeta } from "@/lib/obd";
import { safeJsonLd } from "@/lib/security";

type P = { params: Promise<{ code: string }> };
export const generateStaticParams = () => obdCodes.map((c) => ({ code: c.code.toLowerCase() }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { code } = await params;
  const c = obdByCode(code);
  if (!c) return {};
  return {
    title: `Помилка ${c.code}: ${c.title} — причини, чи можна їхати, ремонт`,
    description: `Розшифровка помилки ${c.code} українською: ${c.summary} Орієнтовна вартість ремонту ${c.costRange}.`,
  };
}

export default async function Page({ params }: P) {
  const { code } = await params;
  const c = obdByCode(code);
  if (!c) notFound();
  const s = severityMeta[c.severity];

  const faq = [
    { q: `Чи можна їхати з помилкою ${c.code}?`, a: `${s.label}. ${s.advice}` },
    { q: `Які запчастини найчастіше потрібні при ${c.code}?`, a: c.parts.join(", ") + "." },
    { q: `Скільки коштує усунути ${c.code} в Україні?`, a: `Орієнтовно ${c.costRange} залежно від марки авто та ціни роботи на СТО.` },
  ];

  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(ld) }} />
      <nav className="text-sm text-zinc-400">
        <Link className="hover:text-white" href="/pomylky">Помилки OBD-II</Link> / {c.code}
      </nav>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold font-mono text-[#C6FF3D]">{c.code}</h1>
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${s.badge}`}>{s.label}</span>
        <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-zinc-300">{c.system}</span>
      </div>

      <h2 className="text-xl font-semibold -mt-3">{c.title}</h2>
      <p className="text-zinc-300 leading-relaxed">{c.summary}</p>

      <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl px-4 py-3 text-xs text-amber-200 leading-relaxed">
        <b>Важливо:</b> код помилки не є остаточним діагнозом. Один і той самий код може мати різні причини та рівень небезпеки. Якщо двигун стукає, димить, перегрівається або блимає Check Engine — зупиніться та зверніться на СТО.
      </div>

      <div className="bg-white/[0.04] border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-zinc-400">Орієнтовний бюджет ремонту в Україні</div>
          <div className="text-2xl font-bold text-[#C6FF3D] mt-0.5">{c.costRange}</div>
        </div>
        <Link
          href={`/zapyt?part=${encodeURIComponent(`Запчастина для усунення помилки ${c.code}: ${c.parts[0]}`)}`}
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold px-5 py-3 rounded-xl text-sm transition"
        >
          Знайти запчастину →
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="bg-white/[0.04] border rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Симптоми</h3>
          <ul className="list-disc pl-5 text-sm text-zinc-300 space-y-1.5">
            {c.symptoms.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </section>
        <section className="bg-white/[0.04] border rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Ймовірні причини</h3>
          <ul className="list-disc pl-5 text-sm text-zinc-300 space-y-1.5">
            {c.causes.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </section>
      </div>

      <section className="bg-white/[0.04] border rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold">Що найчастіше доводиться міняти</h3>
        <div className="flex flex-wrap gap-2">
          {c.parts.map((p) => (
            <Link
              key={p}
              href={`/zapyt?part=${encodeURIComponent(p)}`}
              className="px-3.5 py-2 bg-white/10 hover:bg-[#C6FF3D] hover:text-black rounded-full text-sm transition"
            >
              {p} ↗
            </Link>
          ))}
        </div>
        <p className="text-xs text-zinc-500">{s.advice}</p>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">Часті питання</h3>
        {faq.map((f) => (
          <details key={f.q} className="bg-white/[0.04] border rounded-2xl p-4">
            <summary className="font-medium cursor-pointer text-sm">{f.q}</summary>
            <p className="mt-2 text-sm text-zinc-300">{f.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
