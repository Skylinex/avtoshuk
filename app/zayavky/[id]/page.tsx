import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRequestById } from "@/lib/requests-store";
import { getCurrentUser } from "@/lib/auth";
import { hasActiveSubscription, isPaywallEnabled, maskContact } from "@/lib/subscription";
import OfferForm from "@/components/OfferForm";
import ContactGate from "@/components/ContactGate";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ id: string }> };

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
    !paywall ||
    Boolean(user?.isPro) ||
    (await hasActiveSubscription()) ||
    (Boolean(user) && user?.id === r.ownerId);
  const visibleContact = isPro ? r.contact : maskContact(r.contact);
  const sortedOffers = [...r.offers].sort((a, b) => a.price - b.price);
  const bestPrice = sortedOffers.length ? sortedOffers[0].price : null;

  return (
    <div className="max-w-3xl space-y-6">
      <nav className="text-sm text-zinc-400">
        <Link className="hover:text-white" href="/zayavky">Дашборд заявок</Link> / {r.id}
      </nav>

      <div className="bg-white/[0.04] border rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-[#C6FF3D]/15 text-[#C6FF3D] font-medium">
            {r.city}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-zinc-300">
            {r.status === "open" ? "Відкрита" : "Закрита"}
          </span>
          {r.isDemo && (
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-zinc-400">
              Приклад заявки
            </span>
          )}
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{r.part}</h1>
          <p className="text-zinc-300 mt-1 text-base">{r.car}</p>
        </div>

        <div className="bg-white/[0.04] border rounded-xl p-3 text-sm">
          <div className="text-xs text-zinc-500">VIN-код</div>
          <div className="font-mono mt-0.5">{r.vin || "Не вказано"}</div>
        </div>

        <ContactGate contact={visibleContact} unlocked={isPro} freeMode={!paywall} />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Пропозиції постачальників ({sortedOffers.length})
          </h2>
          {bestPrice !== null && (
            <span className="text-xs text-[#C6FF3D]">
              Найкраща: {bestPrice.toLocaleString("uk-UA")} ₴
            </span>
          )}
        </div>

        {sortedOffers.length > 0 ? (
          <div className="space-y-3">
            {sortedOffers.map((o, idx) => (
              <div
                key={o.id}
                className={`rounded-2xl p-5 border space-y-2 ${
                  idx === 0
                    ? "bg-[#C6FF3D]/[0.07] border-[#C6FF3D]/50"
                    : "bg-white/[0.04]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{o.supplierName}</span>
                    {idx === 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#C6FF3D] text-black font-semibold">
                        Найкраща ціна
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

                <div className="text-xs text-zinc-400 pt-1">
                  Контакт продавця: <span className="text-white font-medium">{o.contact}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/[0.04] border rounded-2xl p-6 text-sm text-zinc-400">
            Пропозицій ще немає — станьте першим постачальником, який запропонує ціну!
          </div>
        )}
      </section>

      <OfferForm requestId={r.id} />
    </div>
  );
}
