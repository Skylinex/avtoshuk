import type { Metadata } from "next";
import Link from "next/link";
import { hasActiveSubscription, isPaywallEnabled } from "@/lib/subscription";
import { listRequests } from "@/lib/requests-store";
import LeadForm from "@/components/LeadForm";
import SubscriptionBox from "@/components/SubscriptionBox";
import ShareButton from "@/components/ShareButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Для продавців: отримуйте заявки на запчастини безкоштовно",
  description: "Підключіть авторозборку, магазин запчастин або СТО до заявок від водіїв по всій Україні. Весь функціонал безкоштовний.",
};

export default async function Page() {
  const paywall = isPaywallEnabled();
  const isPro = !paywall || (await hasActiveSubscription());
  const previewRequests = (await listRequests()).slice(0, 3);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="inline-block text-xs bg-[#168FE0]/15 text-[#168FE0] rounded-full px-3 py-1 mb-2">
          Для авторозборок, магазинів і СТО
        </span>
        <h1 className="text-3xl font-bold leading-tight">
          Отримуйте заявки від покупців, яким потрібні{" "}
          <span className="text-[#168FE0]">саме ваші запчастини</span>
        </h1>
        <p className="text-[#64748B] mt-2 text-sm max-w-2xl">
          {paywall
            ? "Усі заявки на біржі видно безкоштовно. Авторизовані продавці можуть відповідати на запити покупців."
            : "Шукай безкоштовно. Знаходь вигідно. Зараз весь функціонал для продавців — заявки, відповіді, контакти покупців та сповіщення — повністю безкоштовний."}
        </p>
      </div>

      {paywall ? (
        <SubscriptionBox active={isPro} />
      ) : (
        <div className="bg-[#168FE0]/10 border border-[#168FE0]/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-bold text-[#168FE0]">✓ Повністю безкоштовно · 0 ₴ / 0% комісії</div>
            <p className="text-xs text-[#334155]">
              Необмежені відповіді на заявки, відкриті контакти покупців після реєстрації та сповіщення про рішення.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/auth?mode=register&role=supplier"
              className="inline-flex items-center min-h-[44px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-5 py-2.5 rounded-[10px] whitespace-nowrap transition"
            >
              Створити кабінет →
            </Link>
            <ShareButton
              path="/dlia-biznesu"
              label="Запросити продавця"
              title="Автошук — безкоштовні заявки на автозапчастини"
              text="Приєднуйся до Автошук — отримуй заявки від водіїв та відповідай безкоштовно (0% комісії):"
            />
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3 text-sm">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <div className="font-semibold text-[#101C2C]">1. Реєстрація за 30 сек</div>
          <p className="text-xs text-[#64748B]">Обираєш роль «Постачальник», вказуєш місто й контакти магазину чи розборки.</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <div className="font-semibold text-[#101C2C]">2. Прямі заявки водіїв</div>
          <p className="text-xs text-[#64748B]">Відкриваєш стрічку заявок у своєму місті або по всій Україні (20 обласних центрів).</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <div className="font-semibold text-[#101C2C]">3. Ціни без комісії</div>
          <p className="text-xs text-[#64748B]">Залишаєш ціну в коментарях або пишеш покупцю напряму — 0% комісії з продажу.</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#101C2C]">Як це працює для продавців</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            [
              "Як я отримую заявки?",
              "Усі нові запити водіїв зʼявляються в реальному часі на дошці заявок і в кабінеті постачальника. Можна фільтрувати за маркою авто, містом і статусом.",
            ],
            [
              "Як відповідати на заявки?",
              "Відкрийте заявку й залиште пропозицію через форму — вкажіть ціну, стан деталі, гарантію, доставку або скористайтеся швидкими шаблонами відповіді.",
            ],
            [
              "Чи можна працювати з телефону?",
              "Так. Кабінет постачальника й дошка заявок повністю адаптовані під смартфони — відповідати клієнтам можна прямо зі складу чи розборки.",
            ],
            [
              "Чи є плата за користування?",
              "На етапі запуску платформи всі функції безкоштовні: 0 ₴ абонплати та 0% комісії з продажів.",
            ],
            [
              "Як покупець звʼязується зі мною?",
              "Покупець бачить ваші контакти та умови у пропозиції під заявкою й може написати або зателефонувати вам напряму.",
            ],
          ].map(([q, a]) => (
            <div key={q} className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
              <div className="text-sm font-semibold text-[#101C2C]">{q}</div>
              <p className="text-xs text-[#64748B] leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </section>

      {previewRequests.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#101C2C]">Приклади заявок у стрічці</h2>
            <Link href="/zayavky" className="text-xs text-[#168FE0] hover:underline">
              Усі заявки →
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {previewRequests.map((r) => (
              <Link
                key={r.id}
                href={`/zayavky/${r.id}`}
                className="bg-white border border-[#E2E8F0] hover:border-[#168FE0]/50 rounded-2xl p-4 flex flex-col gap-2 transition min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-[#168FE0]/15 text-[#168FE0]">
                    {r.city}
                  </span>
                  {r.isDemo && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                      Приклад
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-[#101C2C] line-clamp-2">{r.part}</div>
                <div className="text-xs text-[#64748B] truncate">{r.car}</div>
                <div className="text-[11px] text-[#64748B] mt-auto pt-1 border-t border-[#E2E8F0]">
                  {r.offers.length} проп. · Відповісти →
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Залишити заявку партнера / отримати сповіщення</h2>
        <LeadForm kind="partner" />
      </section>
    </div>
  );
}
