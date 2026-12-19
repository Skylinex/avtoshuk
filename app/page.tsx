import Link from "next/link";
import { brands, cities } from "@/lib/data";
import { obdCodes } from "@/lib/obd";
import { listRequests } from "@/lib/requests-store";
import LeadForm from "@/components/LeadForm";

export const dynamic = "force-dynamic";

const card = "bg-white/[0.04] border rounded-3xl p-6";

export default async function Home() {
  const latestRequests = (await listRequests()).slice(0, 3);
  return (
    <div className="space-y-8">
      <section className="pt-8 pb-2 space-y-6">
        <div className="space-y-4">
          <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1">
            Безкоштовний підбір запчастин по всій Україні
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05] max-w-4xl">
            Одна заявка —{" "}
            <span className="text-[#C6FF3D]">найкращі ціни від продавців</span>
          </h1>
          <p className="text-zinc-400 max-w-2xl text-lg">
            Залиш 1 заявку за 20 секунд: вкажи авто, потрібну деталь або VIN. Продавці й розборки запропонують ціну — нові або б/у.
          </p>
        </div>

        <LeadForm compact />
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="font-semibold text-lg">Свіжі заявки на дашборді</h2>
            <p className="text-xs text-zinc-400">Постачальники вже пропонують ціни прямо в коментарях.</p>
          </div>
          <Link href="/zayavky" className="text-sm text-[#C6FF3D] font-medium">
            Усі заявки →
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {latestRequests.map((r) => {
            const best = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
            return (
              <Link
                key={r.id}
                href={`/zayavky/${r.id}`}
                className="bg-white/[0.03] border rounded-2xl p-4 hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#C6FF3D]">{r.city}</span>
                    <span className="text-zinc-500">{r.offers.length} проп.</span>
                  </div>
                  <div className="font-semibold text-sm mt-1.5 line-clamp-2">{r.part}</div>
                  <div className="text-xs text-zinc-400 mt-1">{r.car}</div>
                </div>
                <div className="text-xs font-semibold text-[#C6FF3D] pt-1">
                  {best !== null ? `від ${best.toLocaleString("uk-UA")} ₴ →` : "Запропонувати ціну →"}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/instrumenty/vin" className={`${card} hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-3`}>
          <div>
            <div className="text-xs text-[#C6FF3D] mb-2 font-medium">Живий API · Безкоштовно</div>
            <h2 className="font-bold text-xl">Декодер VIN-коду</h2>
            <p className="text-sm text-zinc-400 mt-1.5">
              Миттєво дізнайся модель, рік, двигун, привід і підбери запчастини точно під своє авто.
            </p>
          </div>
          <span className="text-sm font-medium text-[#C6FF3D]">Розшифрувати VIN →</span>
        </Link>

        <Link href="/pomylky" className={`${card} hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-3`}>
          <div>
            <div className="text-xs text-[#C6FF3D] mb-2 font-medium">30 найчастіших кодів</div>
            <h2 className="font-bold text-xl">Помилки OBD-II</h2>
            <p className="text-sm text-zinc-400 mt-1.5">
              Загорівся Check Engine? Перевір код (P0420, P0300, P0171…): чи можна їхати й скільки коштує ремонт.
            </p>
          </div>
          <span className="text-sm font-medium text-[#C6FF3D]">Перевірити код →</span>
        </Link>

        <Link href="/instrumenty/to" className={`${card} hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-3`}>
          <div>
            <div className="text-xs text-[#C6FF3D] mb-2 font-medium">Інструмент водія</div>
            <h2 className="font-bold text-xl">Калькулятор ТО</h2>
            <p className="text-sm text-zinc-400 mt-1.5">
              Введи пробіг і дізнайся, коли міняти масло, фільтри, свічки, гальма та ремінь ГРМ.
            </p>
          </div>
          <span className="text-sm font-medium text-[#C6FF3D]">Розрахувати ТО →</span>
        </Link>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <h2 className="font-semibold text-lg">Як це працює</h2>
          <span className="text-xs text-zinc-500">Замість 5 вкладок і помилок із номерами деталей</span>
        </div>
        <div className="grid gap-4 md:grid-cols-3 text-sm">
          <div className="bg-white/[0.03] border rounded-2xl p-4">
            <div className="text-[#C6FF3D] font-bold text-base mb-1">01 · Залишаєш заявку</div>
            <p className="text-zinc-400">Описуєш деталь простими словами — навіть якщо не знаєш її артикула.</p>
          </div>
          <div className="bg-white/[0.03] border rounded-2xl p-4">
            <div className="text-[#C6FF3D] font-bold text-base mb-1">02 · Отримуєш ціни</div>
            <p className="text-zinc-400">Перевірені розборки та магазини відповідають із наявністю й цінами.</p>
          </div>
          <div className="bg-white/[0.03] border rounded-2xl p-4">
            <div className="text-[#C6FF3D] font-bold text-base mb-1">03 · Купуєш вигідніше</div>
            <p className="text-zinc-400">Порівнюєш пропозиції, домовляєшся напряму та забираєш на Новій пошті.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className={`${card} md:col-span-2`}>
          <h2 className="font-semibold mb-4">Популярні коди Check Engine</h2>
          <div className="flex flex-wrap gap-2">
            {obdCodes.slice(0, 12).map((c) => (
              <Link
                key={c.code}
                href={`/pomylky/${c.code.toLowerCase()}`}
                className="px-3.5 py-2 bg-white/10 hover:bg-[#C6FF3D] hover:text-black rounded-full text-xs font-mono font-semibold transition"
              >
                {c.code}
              </Link>
            ))}
            <Link href="/pomylky" className="px-3.5 py-2 text-xs text-[#C6FF3D] font-medium">
              Усі 30 кодів →
            </Link>
          </div>
        </div>

        <div className={card}>
          <h2 className="font-semibold mb-4">СТО й розборки за містами</h2>
          <div className="flex flex-wrap gap-2">
            {cities.map((c) => (
              <Link
                key={c.slug}
                href={`/sto/${c.slug}`}
                className="px-3 py-1.5 bg-white/10 rounded-full text-sm hover:bg-[#C6FF3D] hover:text-black transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={card}>
        <h2 className="font-semibold mb-4">Підбір за маркою авто</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {brands.map((b) => (
            <Link
              key={b.slug}
              href={`/zapchastyny/${b.slug}`}
              className="border rounded-2xl py-3.5 px-2 text-center text-sm font-medium hover:border-[#C6FF3D]/60 hover:bg-white/5 transition"
            >
              {b.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#C6FF3D] text-black rounded-3xl p-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">Ти продаєш запчастини або маєш СТО?</h2>
          <p className="text-sm mt-1 opacity-80">
            Отримуй гарячі заявки від водіїв прямо в Telegram. Перші 5 лідів — безкоштовно.
          </p>
        </div>
        <Link
          href="/dlia-biznesu"
          className="bg-black text-white hover:bg-zinc-900 font-semibold px-6 py-3 rounded-xl text-sm transition"
        >
          Підключити бізнес →
        </Link>
      </section>
    </div>
  );
}
