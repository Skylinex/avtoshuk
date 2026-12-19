import type { Metadata } from "next";
import { hasActiveSubscription } from "@/lib/subscription";
import LeadForm from "@/components/LeadForm";
import SubscriptionBox from "@/components/SubscriptionBox";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Для бізнесу: відкрийте контакти покупців запчастин",
  description: "Купіть підписку, щоб бачити телефони й Telegram покупців на дашборді заявок Автошук.",
};

const plans = [
  {
    name: "Тест-драйв",
    price: "0 ₴",
    note: "залишати ціни в коментарях",
    items: [
      "Перегляд усіх заявок на дашборді",
      "Можна публікувати свої ціни в коментарях",
      "Контакти покупців приховані",
    ],
  },
  {
    name: "Базовий",
    price: "500 ₴ / міс",
    note: "повний доступ до контактів",
    items: [
      "Відкриті телефони й Telegram покупців",
      "Код доступу одразу після оплати",
      "Без комісії з продажів",
    ],
    highlight: true,
  },
  {
    name: "Профі",
    price: "1 200 ₴ / міс",
    note: "пріоритет + Telegram-сповіщення",
    items: [
      "Усе з тарифу «Базовий»",
      "Миттєві сповіщення про нові заявки в Telegram",
      "Виділена картка партнера на сайті",
    ],
  },
];

export default async function Page() {
  const isPro = await hasActiveSubscription();
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-3">
          Для авторозборок, магазинів і СТО
        </span>
        <h1 className="text-3xl md:text-4xl font-bold">
          Відкрийте <span className="text-[#C6FF3D]">контакти покупців</span> з підпискою
        </h1>
        <p className="text-zinc-400 mt-2 max-w-2xl">
          Усі заявки на дашборді видно безкоштовно, але телефони й Telegram водіїв приховані — вони відкриваються лише бізнесам із активною підпискою.
        </p>
      </div>

      <SubscriptionBox active={isPro} />

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`rounded-3xl p-6 border ${
              p.highlight ? "bg-[#C6FF3D]/10 border-[#C6FF3D]/60" : "bg-white/[0.04]"
            }`}
          >
            <div className="font-semibold text-lg">{p.name}</div>
            <div className="text-[#C6FF3D] font-extrabold text-2xl mt-2">{p.price}</div>
            <div className="text-xs text-zinc-400 mb-4">{p.note}</div>
            <ul className="space-y-2 text-sm text-zinc-300">
              {p.items.map((i) => (
                <li key={i}>✓ {i}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Оформити підписку / отримати код доступу</h2>
        <LeadForm kind="partner" />
      </section>
    </div>
  );
}
