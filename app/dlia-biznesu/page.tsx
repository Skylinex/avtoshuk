import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Для бізнесу: розмістити СТО, розборку чи магазин" };

const plans = [
  { name: "Базова", price: "0 ₴", items: ["Назва й адреса в каталозі", "Сторінка у вашому місті"] },
  { name: "Pro", price: "від 299 ₴/міс", items: ["Телефон і сайт на картці", "Топ у категорії й місті", "Позначка «Рекомендуємо»", "Фото й опис послуг"] },
];

export default function Page() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-2">Для СТО, розборок і магазинів</h1>
      <p className="text-zinc-400 mb-5">Покупці шукають запчастини й сервіс щодня. Розмістіть картку й отримуйте дзвінки.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {plans.map((p) => (
          <div key={p.name} className="bg-white/[0.04] border rounded-2xl p-5">
            <div className="font-semibold text-lg">{p.name}</div>
            <div className="text-[#C6FF3D] font-bold text-xl my-2">{p.price}</div>
            <ul className="list-disc pl-5 text-sm space-y-1">{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="mt-5">Хочете підключитися? Напишіть нам: <a className="text-[#C6FF3D]" href="mailto:hello@avtoshuk.com">hello@avtoshuk.com</a></p>
      <Link href="/" className="inline-block mt-4 text-sm text-zinc-400">← На головну</Link>
    </div>
  );
}
