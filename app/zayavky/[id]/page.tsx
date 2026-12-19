import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRequestById } from "@/lib/requests-store";
import { getCurrentUser } from "@/lib/auth";
import { hasActiveSubscription, isPaywallEnabled, maskContact } from "@/lib/subscription";
import OfferForm from "@/components/OfferForm";
import ContactGate from "@/components/ContactGate";
import ReportButton from "@/components/ReportButton";
import RequestViewTracker from "@/components/RequestViewTracker";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ id: string }> };

const CONDITION_LABELS: Record<string, string> = {
  any: "Будь-який стан",
  new: "Тільки нова",
  used: "Б/у (оригінал)",
  restored: "Відновлена",
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const r = await getRequestById(id);
  if (!r) return {};
  return {
    title: `${r.part} — ${r.car} (${r.city})`,
    description: `Заявка на підбір запчастини: ${r.part} для ${r.car}. Пропозицій від продавців: ${r.offers.length}.`,
  };
}

export default async function Page({ params }: P) {
  const { id } = await params;
  const r = await getRequestById(id);
  if (!r) notFound();

  const paywall = isPaywallEnabled();
  const user = await getCurrentUser();
  const isPro =
    (!paywall && user?.role === "supplier") ||
    Boolean(user?.isPro) ||
    (await hasActiveSubscription()) ||
    (Boolean(user) && user?.id === r.ownerId);
  const visibleContact = isPro ? r.contact : maskContact(r.contact);
  const sortedOffers = [...r.offers].sort((a, b) => a.price - b.price);
  const bestPrice = sortedOffers.length ? sortedOffers[0].price : null;

  return (
    <div className="max-w-3xl space-y-5">
      <RequestViewTracker requestId={r.id} status={r.status} offersCount={r.offers.length} />
      <nav className="text-xs text-zinc-400">
        <Link className="hover:text-white" href="/zayavky">Дашборд заявок</Link> / {r.id}
      </nav>

      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-[#C6FF3D]/15 text-[#C6FF3D] font-medium">
              {r.city}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full ${
                r.status === "open"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-zinc-500/20 text-zinc-400"
              }`}
            >
              {r.status === "open" ? "Відкрита" : "Закрита"}
            </span>
            {r.isDemo && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-zinc-400">
                Приклад заявки
              </span>
            )}
          </div>
          <ReportButton targetType="request" targetId={r.id} />
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{r.part}</h1>
          <p className="text-zinc-300 mt-1 text-base">{r.car}</p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
            <div className="text-zinc-500">VIN-код</div>
            <div className="font-mono mt-0.5 text-zinc-200 truncate">{r.vin || "Не вказано"}</div>
          </div>
          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
            <div className="text-zinc-500">Бажаний стан</div>
            <div className="mt-0.5 text-zinc-200">{CONDITION_LABELS[r.conditionPref ?? "any"] ?? "Будь-який"}</div>
          </div>
          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
            <div className="text-zinc-500">Бюджет</div>
            <div className="mt-0.5 text-zinc-200">{r.budget || "Не вказано"}</div>
          </div>
          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
            <div className="text-zinc-500">Доставка</div>
            <div className="mt-0.5 text-zinc-200">{r.deliveryPref || "Нова пошта"}</div>
          </div>
        </div>

        <ContactGate contact={visibleContact} unlocked={isPro} freeMode={!paywall} />

        <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
          <strong>Перед оплатою перевірте сумісність:</strong> звірте каталожний номер або VIN, попросіть реальні фото деталі й уточніть умови повернення та огляду на пошті.
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            Пропозиції продавців ({sortedOffers.length})
          </h2>
          {bestPrice !== null && (
            <span className="text-xs text-[#C6FF3D]">
              Найнижча ціна: {bestPrice.toLocaleString("uk-UA")} ₴ · порівняйте також стан і гарантію
            </span>
          )}
        </div>

        {sortedOffers.length >= 2 && (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[560px]">
                <thead className="bg-white/[0.04] text-zinc-400 border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Продавець</th>
                    <th className="py-2.5 px-3 font-medium">Ціна</th>
                    <th className="py-2.5 px-3 font-medium">Стан</th>
                    <th className="py-2.5 px-3 font-medium">Наявність</th>
                    <th className="py-2.5 px-3 font-medium">Гарантія</th>
                    <th className="py-2.5 px-3 font-medium">Доставка</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {sortedOffers.map((o, idx) => (
                    <tr key={`cmp-${o.id}`} className={idx === 0 ? "bg-[#C6FF3D]/[0.06]" : ""}>
                      <td className="py-2.5 px-3 font-semibold text-white whitespace-nowrap">{o.supplierName}</td>
                      <td className="py-2.5 px-3 font-bold text-[#C6FF3D] whitespace-nowrap">
                        {o.price.toLocaleString("uk-UA")} ₴
                      </td>
                      <td className="py-2.5 px-3 text-zinc-300 whitespace-nowrap">
                        {o.condition === "used" ? "Б/у" : "Нова"}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-300 whitespace-nowrap">{o.availability}</td>
                      <td className="py-2.5 px-3 text-zinc-300 whitespace-nowrap">{o.warranty || "—"}</td>
                      <td className="py-2.5 px-3 text-zinc-300 whitespace-nowrap">{o.delivery || "Нова пошта"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {sortedOffers.length > 0 ? (
          <div className="space-y-3">
            {sortedOffers.map((o, idx) => (
              <div
                key={o.id}
                className={`rounded-2xl p-4 border space-y-2.5 ${
                  idx === 0
                    ? "bg-[#C6FF3D]/[0.06] border-[#C6FF3D]/45"
                    : "bg-white/[0.03] border-white/10"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-sm text-white">{o.supplierName}</span>
                    {idx === 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#C6FF3D] text-black font-semibold">
                        Найнижча ціна
                      </span>
                    )}
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
                      {o.condition === "used" ? "Б/у" : "Нова"}
                    </span>
                    <span className="text-[11px] text-zinc-400">{o.availability}</span>
                  </div>
                  <div className="text-xl font-extrabold text-[#C6FF3D]">
                    {o.price.toLocaleString("uk-UA")} ₴
                  </div>
                </div>

                {o.comment && <p className="text-sm text-zinc-200 leading-relaxed">{o.comment}</p>}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.07] text-xs text-zinc-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>Доставка: <span className="text-zinc-200">{o.delivery || "Нова пошта"}</span></span>
                    {o.warranty && <span>Гарантія: <span className="text-zinc-200">{o.warranty}</span></span>}
                    <span>Контакт: <span className="text-white font-medium">{o.contact}</span></span>
                  </div>
                  <ReportButton targetType="offer" targetId={o.id} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 text-sm text-zinc-400">
            Пропозицій ще немає — станьте першим продавцем, який запропонує ціну!
          </div>
        )}
      </section>

      <OfferForm requestId={r.id} />
    </div>
  );
}
