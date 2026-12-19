import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Умови використання та правила платформи",
  description: "Правила для покупців і постачальників на платформі Автошук, порядок модерації та відповідальність сторін.",
};

export default function Page() {
  return (
    <div className="max-w-3xl space-y-5 text-sm text-zinc-300 leading-relaxed">
      <h1 className="text-3xl font-bold text-white">Умови використання</h1>
      <p className="text-zinc-400">Останнє оновлення: грудень 2026 року.</p>

      <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-lg font-bold text-white">1. Про платформу</h2>
        <p>
          Автошук — це інформаційна онлайн-платформа для обміну заявками на пошук автозапчастин та пропозиціями від продавців. Автошук не продає запчастини самостійно, не приймає оплату за товар і не виступає стороною угоди між покупцем і продавцем.
        </p>
      </section>

      <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-lg font-bold text-white">2. Правила для покупців</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Вказуйте достовірну інформацію про автомобіль, деталь і контакт для звʼязку.</li>
          <li>Перед оплатою завжди перевіряйте сумісність деталі, реальні фото та умови повернення/гарантії.</li>
          <li>Не публікуйте спам, ненормативну лексику чи чужі персональні дані.</li>
        </ul>
      </section>

      <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-lg font-bold text-white">3. Правила для постачальників</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Публікуйте лише актуальні ціни, чесний стан товару (нова / б/у / відновлена) та реальні строки доставки.</li>
          <li>Заборонено вводити покупців в оману, дублювати спам-відповіді або розміщувати шкідливі посилання.</li>
          <li>Контакти покупців дозволено використовувати виключно для відповіді на конкретну заявку.</li>
        </ul>
      </section>

      <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-lg font-bold text-white">4. Відповідальність і спірні ситуації</h2>
        <p>
          Усі домовленості щодо ціни, оплати, доставки, гарантії та повернення відбуваються напряму між покупцем і продавцем. Якщо ви помітили підозрілу заявку чи недобросовісну пропозицію, натисніть кнопку «Поскаржитися» на сторінці заявки.
        </p>
      </section>

      <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-2">
        <h2 className="text-lg font-bold text-white">5. Модерація та захист даних</h2>
        <p>
          Адміністрація може приховувати або видаляти заявки, пропозиції та акаунти, які порушують ці правила. Деталі обробки персональних даних описані в{" "}
          <Link href="/privacy" className="text-[#C6FF3D] underline hover:no-underline">
            Політиці конфіденційності
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
