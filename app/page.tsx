import type { Metadata } from "next";
import Link from "next/link";
import { SITE, brands, cities } from "@/lib/data";
import { obdCodes } from "@/lib/obd";
import { listRequests } from "@/lib/requests-store";
import { safeJsonLd } from "@/lib/security";
import HeroSearchCard from "@/components/HeroSearchCard";
import TrackedLink from "@/components/TrackedLink";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Автошук — шукай автозапчастини безкоштовно, порівнюй пропозиції",
  description:
    "Одна заявка — пропозиції від магазинів та авторозборок України. Шукай безкоштовно. Знаходь вигідно. VIN-декодер, OBD-II та калькулятор ТО.",
  alternates: { canonical: "/" },
};

const panel = "bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5";

function formatShortDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfDay) / 86400000);
  if (diffDays === 0) return "Сьогодні";
  if (diffDays === 1) return "Вчора";
  return d.toLocaleDateString("uk-UA", { day: "numeric", month: "short" });
}

const benefits = [
  {
    title: "Безкоштовно",
    desc: "Створюй заявки без оплати та комісії.",
    icon: (
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    ),
  },
  {
    title: "Різні продавці",
    desc: "Отримуй кілька пропозицій від магазинів і розборок.",
    icon: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    title: "Порівняння",
    desc: "Обирай за ціною, станом, гарантією та умовами.",
    icon: (
      <>
        <path d="M12 3v18M3 7h18M6 7l-3 7h6l-3-7ZM18 7l-3 7h6l-3-7Z" />
      </>
    ),
  },
  {
    title: "Вся Україна",
    desc: "Шукай пропозиції з різних міст і з доставкою.",
    icon: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </>
    ),
  },
];

const steps = [
  {
    num: "1",
    title: "Залишаєш заявку",
    desc: "Обери марку й модель авто та напиши потрібну деталь. VIN — за бажанням.",
    icon: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z M14 2v6h6 M8 13h8 M8 17h5" />,
  },
  {
    num: "2",
    title: "Продавці надсилають пропозиції",
    desc: "Магазини та розборки відповідають із ціною, станом і строком доставки.",
    icon: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  },
  {
    num: "3",
    title: "Порівнюєш ціни та умови",
    desc: "Дивись усі пропозиції на одній сторінці — без обдзвону десятка сайтів.",
    icon: <path d="M3 3v18h18 M7 16l4-4 4 4 6-6" />,
  },
  {
    num: "4",
    title: "Обираєш продавця",
    desc: "Уточнюєш сумісність і домовляєшся про доставку чи самовивіз напряму.",
    icon: <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4 12 14.01l-3-3" />,
  },
];

const partCategories = [
  {
    name: "Двигун",
    query: "Запчастина двигуна",
    desc: "ГРМ, прокладки, датчики, навісне",
    icon: (
      <>
        <rect x="4" y="8" width="16" height="10" rx="2" />
        <path d="M9 8V5h6v3M2 12h2M20 12h2M8 18v2M16 18v2" />
      </>
    ),
  },
  {
    name: "Ходова",
    query: "Запчастина ходової / підвіски",
    desc: "Амортизатори, важелі, сайлентблоки",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 4v5M12 15v5M4 12h5M15 12h5" />
      </>
    ),
  },
  {
    name: "Оптика",
    query: "Фара / ліхтар",
    desc: "Фари, ліхтарі, ПТФ, поворотники",
    icon: (
      <>
        <path d="M10 6C6 6 4 9 4 12s2 6 6 6h2V6h-2Z" />
        <path d="M15 8h5M15 12h6M15 16h5" />
      </>
    ),
  },
  {
    name: "Гальмівна система",
    query: "Гальмівні колодки / диски",
    desc: "Колодки, диски, супорти, шланги",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <path d="M16 4.5a9 9 0 0 1 3.5 7.5" />
      </>
    ),
  },
  {
    name: "КПП",
    query: "Запчастина КПП / зчеплення",
    desc: "Коробки, комплекти зчеплення, подушки",
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="12" cy="6" r="2" />
        <circle cx="18" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="12" cy="18" r="2" />
        <path d="M6 8v8M12 8v8M18 8v4H6" />
      </>
    ),
  },
  {
    name: "Кузовні деталі",
    query: "Кузовна деталь (бампер / крило / двері)",
    desc: "Бампери, крила, капоти, дзеркала",
    icon: (
      <>
        <path d="M3 16v-3l2.5-5h13L21 13v3a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1Z" />
        <path d="M6 12h12" />
      </>
    ),
  },
];

const faqs = [
  {
    q: "Чи безкоштовно залишати заявку?",
    a: "Так, створення заявок для покупців повністю безкоштовне й без комісії.",
  },
  {
    q: "Як отримати пропозиції від продавців?",
    a: "Заповніть коротку форму — марку, модель, потрібну деталь і контакт. Після публікації заявка зʼявляється в каталозі заявок, де продавці можуть залишати свої ціни, стан та умови доставки.",
  },
  {
    q: "Чи потрібно реєструватися, щоб створити заявку?",
    a: "Ні, заявку можна залишити без реєстрації. Особистий кабінет потрібен лише якщо ви хочете зручно керувати статусом своїх заявок або відповідати як продавець.",
  },
  {
    q: "Чи можна шукати б/у запчастини?",
    a: "Так. У блоці «Уточнити стан / бюджет» виберіть «Б/у (оригінал)», «Тільки нова» або «Будь-який» — продавці врахують це у пропозиціях.",
  },
  {
    q: "Як перевірити продавця перед покупкою?",
    a: "Просіть реальні фото деталі та VIN-сумісність, уточнюйте гарантію на перевірку й віддавайте перевагу відправці з можливістю огляду на пошті. У разі підозрілої пропозиції скористайтеся кнопкою «Поскаржитися» на сторінці заявки.",
  },
  {
    q: "Чи працює Автошук по всій Україні?",
    a: "Так. Ви можете вказати одне з 20 обласних міст або «Вся Україна» — більшість продавців відправляють запчастини Новою поштою.",
  },
];

export default async function Home() {
  const allRequests = await listRequests();
  const realRequests = allRequests.filter((r) => !r.isDemo);
  const demoCount = allRequests.length - realRequests.length;
  const realOffers = realRequests.reduce((s, r) => s + r.offers.length, 0);
  const latestRequests = allRequests.slice(0, 6);

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/icon.png`,
  };
  const webSiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    inLanguage: "uk",
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(orgLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(webSiteLd) }} />
      {/* 1. Hero Section with QuickRequestForm */}
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] items-center pt-1 sm:pt-3">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium bg-[#168FE0]/12 text-[#168FE0] border border-[#168FE0]/25 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#168FE0]" />
            Шукай безкоштовно. Знаходь вигідно.
          </div>

          <h1 className="text-[28px] sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.1]">
            Знайди потрібну автозапчастину.{" "}
            <span className="text-[#168FE0]">Порівняй пропозиції.</span>{" "}
            Заощаджуй.
          </h1>

          <p className="text-[#64748B] text-sm sm:text-base max-w-xl leading-relaxed">
            Одна заявка — пропозиції від магазинів, автошротів та постачальників з усієї України. Безкоштовно для покупців.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <TrackedLink
              href="#quick-request"
              eventName="hero_cta_click"
              eventParams={{ location: "hero_primary" }}
              className="inline-flex items-center justify-center min-h-[44px] text-sm font-semibold px-5 py-2.5 rounded-xl bg-[#168FE0] hover:bg-[#0f7cc7] text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168FE0]"
            >
              Знайти запчастину
            </TrackedLink>
            <TrackedLink
              href="/auth?mode=register&role=supplier"
              eventName="seller_cta_click"
              eventParams={{ location: "hero_secondary" }}
              className="inline-flex items-center justify-center min-h-[44px] text-sm font-medium px-5 py-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#168FE0]/60 text-[#1E293B] hover:text-[#101C2C] transition focus-visible:outline-2 focus-visible:outline-[#168FE0]"
            >
              Я продавець
            </TrackedLink>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#64748B]">
            <span>
              <strong className="text-[#101C2C] font-semibold">{realRequests.length}</strong>{" "}
              {realRequests.length === 1 ? "реальна заявка" : "реальних заявок"}
            </span>
            <span>
              <strong className="text-[#168FE0] font-semibold">{realOffers}</strong>{" "}
              пропозицій
            </span>
            <span>
              <strong className="text-[#101C2C] font-semibold">0%</strong> комісії
            </span>
            {demoCount > 0 && (
              <span className="text-[#64748B]">
                (+ {demoCount} прикладів у стрічці)
              </span>
            )}
          </div>
        </div>

        <HeroSearchCard />
      </section>

      {/* 2. Benefits Section (4 equal-sized cards) */}
      <section aria-labelledby="benefits-heading" className="space-y-3">
        <h2 id="benefits-heading" className="sr-only">Переваги Автошуку</h2>
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-[#168FE0]/12 text-[#168FE0] flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {b.icon}
                </svg>
              </div>
              <div className="text-sm font-bold text-[#101C2C]">{b.title}</div>
              <p className="text-xs text-[#64748B] leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How It Works (4 steps) */}
      <section aria-labelledby="how-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 id="how-heading" className="text-xl sm:text-2xl font-bold text-[#101C2C]">
            Як працює сервіс
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div
              key={s.num}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#168FE0] text-white text-sm font-extrabold">
                  {s.num}
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[#64748B]" aria-hidden="true">
                  {s.icon}
                </svg>
              </div>
              <div className="text-sm font-bold text-[#101C2C]">{s.title}</div>
              <p className="text-xs text-[#64748B] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Recent Requests (real DB data + proper empty state) */}
      <section aria-labelledby="recent-heading" className={panel}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 id="recent-heading" className="text-lg sm:text-xl font-bold text-[#101C2C]">
              Свіжі заявки покупців
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Актуальні запити з бази даних. Позначка «Приклад» означає демонстраційну заявку.
            </p>
          </div>
          <Link href="/zayavky" className="text-xs font-medium text-[#168FE0] hover:underline whitespace-nowrap shrink-0">
            Усі заявки →
          </Link>
        </div>

        {latestRequests.length === 0 ? (
          <div className="border border-dashed border-[#CBD5E1] rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm text-[#334155]">
              Поки що немає нових заявок. Будьте першим — опишіть, яку запчастину шукаєте.
            </p>
            <Link
              href="/zapyt"
              className="inline-flex items-center min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-5 py-2 rounded-xl transition"
            >
              Створити заявку
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {latestRequests.map((r) => {
              const best = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
              return (
                <Link
                  key={r.id}
                  href={`/zayavky/${r.id}`}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 hover:border-[#168FE0]/50 transition flex flex-col gap-2 min-w-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-[#101C2C] line-clamp-2 min-w-0">
                      {r.part}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {r.isDemo && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-500/25">
                          Приклад
                        </span>
                      )}
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap ${
                          r.status === "closed"
                            ? "bg-[#F1F5F9] text-[#64748B]"
                            : r.offers.length > 0
                              ? "bg-[#16B887]/12 text-[#0E8763]"
                              : "bg-[#168FE0]/12 text-[#0f7cc7]"
                        }`}
                      >
                        {r.status === "closed"
                          ? "Закрита"
                          : r.offers.length > 0
                            ? "Є пропозиції"
                            : "Очікує пропозицій"}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-[#64748B] truncate">
                    {r.car}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-[#E2E8F0]">
                    <div className="text-[#64748B] truncate">
                      {r.city} · {formatShortDate(r.createdAt)}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[#64748B]">
                        {r.offers.length === 0
                          ? "0 відповідей"
                          : r.offers.length === 1
                            ? "1 продавець"
                            : `${r.offers.length} продавці`}
                      </span>
                      {best !== null && (
                        <span className="font-bold text-[#168FE0] whitespace-nowrap">
                          від {best.toLocaleString("uk-UA")} ₴
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Popular Part Categories (6 cards) */}
      <section aria-labelledby="categories-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 id="categories-heading" className="text-xl sm:text-2xl font-bold text-[#101C2C]">
            Популярні категорії запчастин
          </h2>
          <Link href="/zapchastyny" className="text-xs text-[#168FE0] hover:underline whitespace-nowrap shrink-0">
            Каталог марок →
          </Link>
        </div>
        <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
          {partCategories.map((cat) => (
            <TrackedLink
              key={cat.name}
              href={`/zapyt?part=${encodeURIComponent(cat.query)}`}
              eventName="category_click"
              eventParams={{ category: cat.name }}
              className="bg-white border border-[#E2E8F0] hover:border-[#168FE0]/60 rounded-2xl p-4 transition flex flex-col gap-2 min-w-0"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F5F7FA] text-[#168FE0] flex items-center justify-center shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {cat.icon}
                </svg>
              </div>
              <div className="text-sm font-bold text-[#101C2C]">{cat.name}</div>
              <p className="text-xs text-[#64748B] leading-relaxed">{cat.desc}</p>
            </TrackedLink>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-[#64748B] mr-1">Марки:</span>
          {brands.slice(0, 12).map((b) => (
            <Link
              key={b.slug}
              href={`/zapchastyny/${b.slug}`}
              className="px-2.5 py-1 bg-white border border-[#E2E8F0] hover:border-[#168FE0]/50 rounded-lg text-xs text-[#334155] hover:text-[#101C2C] transition"
            >
              {b.name}
            </Link>
          ))}
          <Link href="/zapchastyny" className="px-2.5 py-1 text-xs text-[#168FE0] hover:underline">
            Усі {brands.length} →
          </Link>
        </div>
      </section>

      {/* 6. Driver Tools (3 secondary cards) */}
      <section aria-labelledby="tools-heading" className={panel}>
        <div className="flex items-center justify-between mb-3">
          <h2 id="tools-heading" className="text-lg font-bold text-[#1E293B]">
            Інструменти автомобіліста
          </h2>
          <span className="text-[11px] text-[#64748B]">Допоміжні сервіси</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <TrackedLink
            href="/instrumenty/vin"
            eventName="tool_click"
            eventParams={{ tool: "vin_decoder", location: "home" }}
            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 hover:border-[#168FE0]/50 transition flex items-start justify-between gap-3"
          >
            <div>
              <div className="text-sm font-semibold text-[#101C2C]">VIN-декодер</div>
              <p className="text-xs text-[#64748B] mt-1">
                Дізнайся основні характеристики автомобіля за VIN.
              </p>
            </div>
            <span className="text-[#168FE0] text-sm shrink-0">→</span>
          </TrackedLink>
          <TrackedLink
            href="/pomylky"
            eventName="tool_click"
            eventParams={{ tool: "obd2", location: "home" }}
            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 hover:border-[#168FE0]/50 transition flex items-start justify-between gap-3"
          >
            <div>
              <div className="text-sm font-semibold text-[#101C2C]">OBD-II довідник</div>
              <p className="text-xs text-[#64748B] mt-1">
                Розшифруй код помилки та дізнайся про можливі причини.
              </p>
            </div>
            <span className="text-[#168FE0] text-sm shrink-0">→</span>
          </TrackedLink>
          <TrackedLink
            href="/instrumenty/to"
            eventName="tool_click"
            eventParams={{ tool: "to_calculator", location: "home" }}
            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 hover:border-[#168FE0]/50 transition flex items-start justify-between gap-3"
          >
            <div>
              <div className="text-sm font-semibold text-[#101C2C]">Калькулятор ТО</div>
              <p className="text-xs text-[#64748B] mt-1">
                Склади план обслуговування автомобіля.
              </p>
            </div>
            <span className="text-[#168FE0] text-sm shrink-0">→</span>
          </TrackedLink>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-[#E2E8F0]">
          <span className="text-[11px] text-[#64748B] mr-1">Часті коди:</span>
          {obdCodes.slice(0, 8).map((c) => (
            <Link
              key={c.code}
              href={`/pomylky/${c.code.toLowerCase()}`}
              className="px-2 py-0.5 bg-[#F5F7FA] hover:bg-[#168FE0] hover:text-white rounded-md text-[11px] font-mono text-[#334155] transition"
            >
              {c.code}
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Sellers Section */}
      <section className="bg-[#101C2C] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-lg sm:text-xl font-extrabold leading-snug text-white">
            Продаєш автозапчастини? Знаходь нових клієнтів разом з Автошуком.
          </h2>
          <p className="text-sm text-slate-300">
            Отримуй заявки від покупців, пропонуй свої запчастини та розвивай бізнес на автомобільному маркетплейсі.
          </p>
        </div>
        <TrackedLink
          href="/auth?mode=register&role=supplier"
          eventName="seller_cta_click"
          eventParams={{ location: "sellers_section" }}
          className="inline-flex items-center justify-center min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-5 py-2.5 rounded-[10px] whitespace-nowrap transition shrink-0"
        >
          Стати продавцем →
        </TrackedLink>
      </section>

      {/* 8. FAQ Section */}
      <section aria-labelledby="faq-heading" className="space-y-3">
        <h2 id="faq-heading" className="text-xl sm:text-2xl font-bold text-[#101C2C]">
          Поширені запитання
        </h2>
        <div className="grid gap-2.5 md:grid-cols-2">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group bg-white border border-[#E2E8F0] rounded-2xl px-4 py-3 open:border-[#168FE0]/40 transition"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-semibold text-[#101C2C] min-h-[32px]">
                <span>{item.q}</span>
                <span className="text-[#168FE0] text-lg leading-none shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-xs text-[#64748B] leading-relaxed pt-2.5 mt-2 border-t border-[#E2E8F0]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#101C2C] max-w-2xl mx-auto leading-tight">
          Не витрачай час на нескінченний пошук. Знайди свою запчастину на Автошуку.
        </h2>
        <div>
          <TrackedLink
            href="/zapyt"
            eventName="hero_cta_click"
            eventParams={{ location: "final_cta" }}
            className="inline-flex items-center justify-center min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-6 py-3 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168FE0]"
          >
            Залишити заявку безкоштовно →
          </TrackedLink>
        </div>
      </section>

      {/* Cities SEO directory */}
      <section className={panel}>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-[#101C2C]">СТО й розборки за містами ({cities.length})</h2>
          <Link href="/sto/kyiv" className="text-xs text-[#64748B] hover:text-[#101C2C]">
            Каталог СТО →
          </Link>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {cities.map((c) => (
            <Link
              key={c.slug}
              href={`/sto/${c.slug}`}
              className="px-2.5 py-1 bg-[#F5F7FA] hover:bg-[#168FE0] hover:text-white rounded-lg text-xs text-[#334155] transition"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
