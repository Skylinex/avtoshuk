import Link from "next/link";
import { brands, cities } from "@/lib/data";
import { obdCodes } from "@/lib/obd";
import { listRequests } from "@/lib/requests-store";
import LeadForm from "@/components/LeadForm";

export const dynamic = "force-dynamic";

const panel = "bg-white/[0.03] border border-white/10 rounded-2xl p-4";

export default async function Home() {
  const allRequests = await listRequests();
  const latestRequests = allRequests.slice(0, 5);
  const totalOffers = allRequests.reduce((s, r) => s + r.offers.length, 0);

  return (
    <div className="space-y-4">
      {/* Compact 2-column Hero: headline + stats left, form right */}
      <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] items-center py-2">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs bg-[#C6FF3D]/12 text-[#C6FF3D] border border-[#C6FF3D]/25 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF3D]" />
            Біржа заявок · Україна
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]">
            Одна заявка —{" "}
            <span className="text-[#C6FF3D]">найкращі ціни</span> від продавців
          </h1>

          <p className="text-zinc-400 text-sm sm:text-base max-w-xl leading-relaxed">
            Вкажи авто та деталь — розборки й магазини пропонують ціну прямо в коментарях. Зараз усі функції та контакти відкриті безкоштовно.
          </p>

          <div className="grid grid-cols-3 gap-2.5 max-w-md pt-1">
            <div className="bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2.5">
              <div className="text-lg font-extrabold text-white leading-none">{allRequests.length}</div>
              <div className="text-[11px] text-zinc-500 mt-1">заявок</div>
            </div>
            <div className="bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2.5">
              <div className="text-lg font-extrabold text-[#C6FF3D] leading-none">{totalOffers}</div>
              <div className="text-[11px] text-zinc-500 mt-1">пропозицій</div>
            </div>
            <div className="bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2.5">
              <div className="text-lg font-extrabold text-white leading-none">0%</div>
              <div className="text-[11px] text-zinc-500 mt-1">комісії</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/zayavky"
              className="text-xs font-medium px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white transition"
            >
              Дивитись усі заявки →
            </Link>
            <Link
              href="/instrumenty/vin"
              className="text-xs font-medium px-3.5 py-2 rounded-xl border border-white/10 hover:border-[#C6FF3D]/50 text-zinc-300 transition"
            >
              VIN-декодер
            </Link>
            <Link
              href="/pomylky"
              className="text-xs font-medium px-3.5 py-2 rounded-xl border border-white/10 hover:border-[#C6FF3D]/50 text-zinc-300 transition"
            >
              Помилки OBD-II
            </Link>
          </div>
        </div>

        <LeadForm compact />
      </section>

      {/* Main structured 2-column workspace: Live Feed + Tools */}
      <section className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className={`${panel} flex flex-col`}>
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-sm font-bold text-white">Свіжі заявки</h2>
            <Link href="/zayavky" className="text-xs text-[#C6FF3D] hover:underline">
              Усі заявки →
            </Link>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {latestRequests.map((r) => {
              const best = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
              return (
                <Link
                  key={r.id}
                  href={`/zayavky/${r.id}`}
                  className="py-2.5 px-2 -mx-2 rounded-xl hover:bg-white/[0.04] transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{r.part}</div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5 truncate">
                      <span className="text-zinc-300">{r.city}</span>
                      <span>·</span>
                      <span className="truncate">{r.car}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-[#C6FF3D] whitespace-nowrap">
                      {best !== null ? `від ${best.toLocaleString("uk-UA")} ₴` : "Очікує"}
                    </div>
                    <div className="text-[11px] text-zinc-500">{r.offers.length} проп.</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className={panel}>
            <h2 className="text-sm font-bold text-white mb-2.5">Інструменти водія</h2>
            <div className="divide-y divide-white/[0.07]">
              <Link href="/instrumenty/vin" className="py-2.5 flex items-center justify-between gap-3 hover:text-[#C6FF3D] transition">
                <div>
                  <div className="text-sm font-medium">Декодер VIN-коду</div>
                  <div className="text-xs text-zinc-500">Двигун, рік, привід через NHTSA API</div>
                </div>
                <span className="text-zinc-500 text-sm">→</span>
              </Link>
              <Link href="/pomylky" className="py-2.5 flex items-center justify-between gap-3 hover:text-[#C6FF3D] transition">
                <div>
                  <div className="text-sm font-medium">Розшифровка OBD-II</div>
                  <div className="text-xs text-zinc-500">30 кодів Check Engine + ціна ремонту</div>
                </div>
                <span className="text-zinc-500 text-sm">→</span>
              </Link>
              <Link href="/instrumenty/to" className="py-2.5 flex items-center justify-between gap-3 hover:text-[#C6FF3D] transition">
                <div>
                  <div className="text-sm font-medium">Калькулятор ТО</div>
                  <div className="text-xs text-zinc-500">Коли міняти масло, фільтри, ГРМ</div>
                </div>
                <span className="text-zinc-500 text-sm">→</span>
              </Link>
            </div>
          </div>

          <div className={panel}>
            <h2 className="text-sm font-bold text-white mb-2">Як це працює</h2>
            <ol className="space-y-1.5 text-xs text-zinc-400">
              <li><span className="text-[#C6FF3D] font-bold mr-1.5">1.</span>Залишаєш заявку безкоштовно за 20 сек.</li>
              <li><span className="text-[#C6FF3D] font-bold mr-1.5">2.</span>Продавці пропонують ціни в коментарях.</li>
              <li><span className="text-[#C6FF3D] font-bold mr-1.5">3.</span>Обираєш найкращу пропозицію й купуєш.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* Compact Directory Row */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className={panel}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white">Запчастини за марками</h2>
            <Link href="/zapchastyny" className="text-xs text-zinc-400 hover:text-white">
              Каталог →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {brands.map((b) => (
              <Link
                key={b.slug}
                href={`/zapchastyny/${b.slug}`}
                className="border border-white/10 rounded-xl py-2 px-2 text-center text-xs font-medium text-zinc-300 hover:border-[#C6FF3D]/60 hover:text-white transition truncate"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>

        <div className={`${panel} space-y-3`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-white">Коди помилок</h2>
              <Link href="/pomylky" className="text-xs text-zinc-400 hover:text-white">
                Усі 30 →
              </Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {obdCodes.slice(0, 8).map((c) => (
                <Link
                  key={c.code}
                  href={`/pomylky/${c.code.toLowerCase()}`}
                  className="px-2.5 py-1 bg-white/[0.06] hover:bg-[#C6FF3D] hover:text-black rounded-lg text-[11px] font-mono font-semibold transition"
                >
                  {c.code}
                </Link>
              ))}
            </div>
          </div>
          <div className="pt-2 border-t border-white/[0.07]">
            <div className="text-xs font-semibold text-zinc-400 mb-1.5">СТО за містами</div>
            <div className="flex flex-wrap gap-1.5">
              {cities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/sto/${c.slug}`}
                  className="px-2.5 py-1 bg-white/[0.06] hover:bg-white/15 rounded-lg text-xs text-zinc-300 transition"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Slim B2B strip */}
      <section className="bg-[#C6FF3D] text-black rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-extrabold text-base">Для магазинів, розборок і СТО:</span>{" "}
          <span className="text-sm opacity-80">на час запуску всі заявки й контакти покупців повністю безкоштовні.</span>
        </div>
        <Link
          href="/auth?mode=register&role=supplier"
          className="bg-black text-white hover:bg-zinc-900 text-xs font-semibold px-4 py-2 rounded-xl whitespace-nowrap transition"
        >
          Створити кабінет постачальника →
        </Link>
      </section>
    </div>
  );
}
