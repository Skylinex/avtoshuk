import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";

export const metadata: Metadata = {
  title: "Для бізнесу: отримуйте заявки на запчастини в Telegram",
  description: "Підключіть авторозборку, магазин запчастин або СТО до потоку гарячих заявок від водіїв України.",
};

const plans = [
  {
    name: "Тест-драйв",
    price: "0 ₴",
    note: "перші 5 заявок",
    items: ["Заявки по вашим маркам у Telegram", "Без прив'язки картки", "Перевіряєте якість лідів"],
  },
  {
    name: "Базовий",
    price: "500 ₴ / міс",
    note: "1 місто або до 3 марок",
    items: ["Заявки з контактом водія в реальному часі", "Фото/VIN (коли вказані)", "Прямий продаж без комісії"],
    highlight: true,
  },
  {
    name: "Профі",
    price: "1 200 ₴ / міс",
    note: "уся Україна, усі марки",
    items: ["Необмежені заявки з усіх розділів", "Пріоритетна картка на сторінці СТО", "Персональна підтримка"],
  },
];

export default function Page() {
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-3">
          Для авторозборок, магазинів і СТО
        </span>
        <h1 className="text-3xl md:text-4xl font-bold">
          Отримуйте <span className="text-[#C6FF3D]">гарячі заявки</span> прямо в Telegram
        </h1>
        <p className="text-zinc-400 mt-2 max-w-2xl">
          Водій уже знає, що йому потрібно, і залишає заявку з авто й контактом. Ви просто відповідаєте ціною — без витрат на дорогу рекламу.
        </p>
      </div>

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
        <h2 className="text-xl font-semibold">Підключити розборку, магазин чи СТО</h2>
        <LeadForm kind="partner" />
      </section>
    </div>
  );
}
