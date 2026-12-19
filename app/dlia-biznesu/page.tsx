import type { Metadata } from "next";
import Link from "next/link";
import { hasActiveSubscription, isPaywallEnabled } from "@/lib/subscription";
import { listRequests } from "@/lib/requests-store";
import LeadForm from "@/components/LeadForm";
import SubscriptionBox from "@/components/SubscriptionBox";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Для бізнесу: отримуйте заявки на запчастини безкоштовно",
  description: "Підключіть авторозборку, магазин запчастин або СТО до заявок від водіїв по всій Україні. На старті — повністю безкоштовно.",
};

export default async function Page() {
  const paywall = isPaywallEnabled();
  const isPro = !paywall || (await hasActiveSubscription());
  const previewRequests = (await listRequests()).slice(0, 3);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-2">
          Для авторозборок, магазинів і СТО
        </span>
        <h1 className="text-3xl font-bold leading-tight">
          Отримуйте заявки від покупців, яким потрібні{" "}
          <span className="text-[#C6FF3D]">саме ваші запчастини</span>
        </h1>
        <p className="text-zinc-400 mt-2 text-sm max-w-2xl">
          {paywall
            ? "Усі заявки на дашборді видно безкоштовно, але телефони й Telegram водіїв відкриваються лише бізнесам із активною підпискою."
            : "Ми нова платформа, тому зараз відкриваємо всі заявки, пропозиції в коментарях та контакти покупців безкоштовно — реєструйтеся й тестуйте без оплати."}
        </p>
      </div>

      {paywall ? (
        <SubscriptionBox active={isPro} />
      ) : (
        <div className="bg-[#C6FF3D]/10 border border-[#C6FF3D]/40 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-bold text-[#C6FF3D]">✓ Ранній доступ — 0 ₴ / міс</div>
            <p className="text-xs text-zinc-300">
              Перегляд усіх заявок, необмежені коментарі з цінами та відкриті контакти водіїв.
            </p>
          </div>
          <Link
            href="/auth?mode=register&role=supplier"
            className="inline-flex items-center min-h-[44px] bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-5 py-2.5 rounded-xl whitespace-nowrap transition"
          >
            Створити кабінет постачальника →
          </Link>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3 text-sm">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-1">
          <div className="font-semibold text-white">1. Реєстрація за 30 сек</div>
          <p className="text-xs text-zinc-400">Обираєш роль «Постачальник», вказуєш місто й контакти магазину чи розборки.</p>
        </div>
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-1">
          <div className="font-semibold text-white">2. Прямі заявки водіїв</div>
          <p className="text-xs text-zinc-400">Відкриваєш стрічку заявок у своєму місті або по всій Україні (20 обласних центрів).</p>
        </div>
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-1">
          <div className="font-semibold text-white">3. Ціни без комісії</div>
          <p className="text-xs text-zinc-400">Залишаєш ціну в коментарях або пишеш покупцю напряму — 0% комісії з продажу.</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Як це працює для продавців</h2>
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
            <div key={q} className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-1">
              <div className="text-sm font-semibold text-white">{q}</div>
              <p className="text-xs text-zinc-400 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </section>

      {previewRequests.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-white">Приклади заявок у стрічці</h2>
            <Link href="/zayavky" className="text-xs text-[#C6FF3D] hover:underline">
              Усі заявки →
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {previewRequests.map((r) => (
              <Link
                key={r.id}
                href={`/zayavky/${r.id}`}
                className="bg-white/[0.03] border border-white/10 hover:border-[#C6FF3D]/50 rounded-2xl p-4 flex flex-col gap-2 transition min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-[#C6FF3D]/15 text-[#C6FF3D]">
                    {r.city}
                  </span>
                  {r.isDemo && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                      Приклад
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-white line-clamp-2">{r.part}</div>
                <div className="text-xs text-zinc-400 truncate">{r.car}</div>
                <div className="text-[11px] text-zinc-500 mt-auto pt-1 border-t border-white/[0.06]">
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
