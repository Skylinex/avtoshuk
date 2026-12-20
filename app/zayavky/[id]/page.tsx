import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRequestById } from "@/lib/requests-store";
import { getCurrentUser } from "@/lib/auth";
import { canCreateOffer, serializeRequestForUser } from "@/lib/access";
import { listRequestEvents } from "@/lib/marketplace";
import OfferForm from "@/components/OfferForm";
import OfferDecisionButtons from "@/components/OfferDecisionButtons";
import ContactGate from "@/components/ContactGate";
import ReportButton from "@/components/ReportButton";
import RequestViewTracker from "@/components/RequestViewTracker";
import ShareButton from "@/components/ShareButton";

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
    alternates: { canonical: `/zayavky/${r.id}` },
    ...(r.isDemo || r.status === "closed"
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function Page({ params }: P) {
  const { id } = await params;
  const raw = await getRequestById(id);
  if (!raw) notFound();

  const user = await getCurrentUser();
  const r = serializeRequestForUser(raw, user);
  const isOwner = Boolean(user && raw.ownerId && user.id === raw.ownerId);
  const offerAccess = canCreateOffer(user, raw);
  const sortedOffers = [...r.offers].sort((a, b) => a.price - b.price);
  const bestPrice = sortedOffers.length ? sortedOffers[0].price : null;
  const events = await listRequestEvents(r.id);

  const OFFER_STATUS_BADGE: Record<string, { label: string; cls: string }> = {
    pending: { label: "Активна", cls: "bg-[#168FE0]/12 text-[#0f7cc7]" },
    accepted: { label: "✓ Прийнято", cls: "bg-[#16B887]/15 text-[#0E8763] font-semibold" },
    rejected: { label: "Відхилено", cls: "bg-[#F1F5F9] text-[#64748B]" },
    withdrawn: { label: "Відкликано", cls: "bg-amber-50 text-amber-700" },
  };

  return (
    <div className="max-w-3xl space-y-5">
      <RequestViewTracker requestId={r.id} status={r.status} offersCount={r.offers.length} />
      <nav className="text-xs text-[#64748B]">
        <Link className="hover:text-[#101C2C]" href="/zayavky">Дашборд заявок</Link> / {r.id}
      </nav>

      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-[#168FE0]/15 text-[#168FE0] font-medium">
              {r.city}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full ${
                r.status === "open"
                  ? "bg-[#16B887]/12 text-[#0E8763]"
                  : "bg-[#F1F5F9] text-[#64748B]"
              }`}
            >
              {r.status === "open" ? "Відкрита" : "Закрита"}
            </span>
            {r.isDemo && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B]">
                Приклад заявки
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ShareButton
              path={`/zayavky/${r.id}`}
              title={`${r.part} — ${r.car}`}
              text={`Потрібна запчастина на Автошук: ${r.part} (${r.car}, ${r.city}). Можна запропонувати ціну безкоштовно:`}
            />
            <ReportButton targetType="request" targetId={r.id} />
          </div>
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{r.part}</h1>
          <p className="text-[#334155] mt-1 text-base">{r.car}</p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
            <div className="text-[#64748B]">VIN-код</div>
            <div className="font-mono mt-0.5 text-[#1E293B] truncate">
              {r.vin ? (r.vinLocked ? `${r.vin} (приховано)` : r.vin) : "Не вказано"}
            </div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
            <div className="text-[#64748B]">Бажаний стан</div>
            <div className="mt-0.5 text-[#1E293B]">{CONDITION_LABELS[r.conditionPref ?? "any"] ?? "Будь-який"}</div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
            <div className="text-[#64748B]">Бюджет</div>
            <div className="mt-0.5 text-[#1E293B]">{r.budget || "Не вказано"}</div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
            <div className="text-[#64748B]">Доставка</div>
            <div className="mt-0.5 text-[#1E293B]">{r.deliveryPref || "Нова пошта"}</div>
          </div>
        </div>

        <ContactGate contact={r.contact} unlocked={!r.contactLocked} freeMode />

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed">
          <strong>Перед оплатою перевірте сумісність:</strong> звірте каталожний номер або VIN, попросіть реальні фото деталі й уточніть умови повернення та огляду на пошті.
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            Пропозиції продавців ({sortedOffers.length})
          </h2>
          {bestPrice !== null && (
            <span className="text-xs text-[#168FE0]">
              Найнижча ціна: {bestPrice.toLocaleString("uk-UA")} ₴ · порівняйте також стан і гарантію
            </span>
          )}
        </div>

        {sortedOffers.length >= 2 && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[560px]">
                <thead className="bg-white text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Продавець</th>
                    <th className="py-2.5 px-3 font-medium">Ціна</th>
                    <th className="py-2.5 px-3 font-medium">Стан</th>
                    <th className="py-2.5 px-3 font-medium">Наявність</th>
                    <th className="py-2.5 px-3 font-medium">Гарантія</th>
                    <th className="py-2.5 px-3 font-medium">Доставка</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {sortedOffers.map((o, idx) => (
                    <tr key={`cmp-${o.id}`} className={idx === 0 ? "bg-[#168FE0]/[0.06]" : ""}>
                      <td className="py-2.5 px-3 font-semibold text-[#101C2C] whitespace-nowrap">{o.supplierName}</td>
                      <td className="py-2.5 px-3 font-bold text-[#168FE0] whitespace-nowrap">
                        {o.price.toLocaleString("uk-UA")} ₴
                      </td>
                      <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">
                        {o.condition === "used" ? "Б/у" : "Нова"}
                      </td>
                      <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">{o.availability}</td>
                      <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">{o.warranty || "—"}</td>
                      <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">{o.delivery || "Нова пошта"}</td>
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
                    ? "bg-[#168FE0]/[0.06] border-[#168FE0]/45"
                    : "bg-white border-[#E2E8F0]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-sm text-[#101C2C]">{o.supplierName}</span>
                    {idx === 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#168FE0] text-white font-semibold">
                        Найнижча ціна
                      </span>
                    )}
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#334155]">
                      {o.condition === "used" ? "Б/у" : "Нова"}
                    </span>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full ${(OFFER_STATUS_BADGE[o.status ?? "pending"] ?? OFFER_STATUS_BADGE.pending).cls}`}>
                      {(OFFER_STATUS_BADGE[o.status ?? "pending"] ?? OFFER_STATUS_BADGE.pending).label}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{o.availability}</span>
                  </div>
                  <div className="text-xl font-extrabold text-[#168FE0]">
                    {o.price.toLocaleString("uk-UA")} ₴
                  </div>
                </div>

                {o.comment && <p className="text-sm text-[#1E293B] leading-relaxed">{o.comment}</p>}

                <OfferDecisionButtons
                  requestId={r.id}
                  offerId={o.id}
                  status={o.status ?? "pending"}
                  canDecide={isOwner}
                  canWithdraw={Boolean(user && o.supplierId && user.id === o.supplierId)}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>Доставка: <span className="text-[#1E293B]">{o.delivery || "Нова пошта"}</span></span>
                    {o.warranty && <span>Гарантія: <span className="text-[#1E293B]">{o.warranty}</span></span>}
                    <span>Контакт: <span className="text-[#101C2C] font-medium">{o.contact}</span></span>
                  </div>
                  <ReportButton targetType="offer" targetId={o.id} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-sm text-[#64748B]">
            Пропозицій ще немає — станьте першим продавцем, який запропонує ціну!
          </div>
        )}
      </section>

      {events.length > 0 && (
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#101C2C]">Історія змін заявки</h2>
          <ol className="space-y-2 text-xs">
            {events.map((evt) => (
              <li key={evt.id} className="flex flex-wrap items-center justify-between gap-2 border-b last:border-b-0 border-[#E2E8F0] pb-2 last:pb-0">
                <span className="text-[#334155]">{evt.summary}</span>
                <span className="text-[#64748B] shrink-0">
                  {new Date(evt.createdAt).toLocaleString("uk-UA", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {offerAccess.ok ? (
        <OfferForm requestId={r.id} />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#334155]">{offerAccess.error}</p>
          {!user && (
            <Link
              href="/auth?mode=register&role=supplier"
              className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-[10px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold whitespace-nowrap transition shrink-0"
            >
              Зареєструватися як продавець →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
