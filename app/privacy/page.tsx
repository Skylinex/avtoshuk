import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Політика конфіденційності",
  description: "Як Автошук обробляє та захищає персональні дані користувачів і продавців.",
};

export default function Page() {
  return (
    <div className="max-w-3xl space-y-5 text-sm text-[#334155] leading-relaxed">
      <h1 className="text-3xl font-bold text-[#101C2C]">Політика конфіденційності</h1>
      <p className="text-[#64748B]">Останнє оновлення: грудень 2026 року.</p>

      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold text-[#101C2C]">1. Які дані ми збираємо</h2>
        <p>
          При створенні заявки, реєстрації кабінету або публікації пропозиції ми обробляємо лише дані, які ви добровільно вказуєте: марку/модель авто, опційний VIN-код, опис деталі, місто, імʼя або назву бізнесу, email та контакт для звʼязку (телефон або Telegram).
        </p>
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold text-[#101C2C]">2. Як використовуються дані</h2>
        <p>
          Дані заявки використовуються для того, щоб продавці могли запропонувати ціну та умови постачання. Паролі зберігаються виключно у вигляді криптографічного хешу (<code className="text-[#1E293B]">scrypt</code> із сіллю), а сесії захищені підписаними <code className="text-[#1E293B]">HttpOnly</code>-cookie.
        </p>
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-bold text-[#101C2C]">3. Ваші права та безпека</h2>
        <p>
          Ми не продаємо персональні дані третім сторонам і не передаємо VIN чи телефони в рекламні мережі. Ви маєте право вимагати видалення вашої заявки або акаунта, звернувшись до адміністрації сайту.
        </p>
      </section>
    </div>
  );
}
