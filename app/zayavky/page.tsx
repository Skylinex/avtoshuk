import type { Metadata } from "next";
import Link from "next/link";
import { isDbConfigured, listRequests } from "@/lib/requests-store";
import { getCurrentUser } from "@/lib/auth";
import { hasActiveSubscription, isPaywallEnabled, maskContact } from "@/lib/subscription";
import RequestBoard from "@/components/RequestBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Біржа заявок на автозапчастини — пропозиції постачальників",
  description:
    "Жива стрічка заявок водіїв України на підбір автозапчастин. Постачальники та розборки пропонують ціни прямо під заявкою — безкоштовно.",
};

export default async function Page() {
  const paywall = isPaywallEnabled();
  const user = await getCurrentUser();
  const hasPro = await hasActiveSubscription();
  const canViewAll = (!paywall && user?.role === "supplier") || Boolean(user?.isPro) || hasPro;
  const raw = await listRequests();
  const requests = raw.map((r) => {
    const allowed = canViewAll || (Boolean(user) && user?.id === r.ownerId);
    return { ...r, contact: allowed ? r.contact : maskContact(r.contact) };
  });
  const hasDb = isDbConfigured();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block text-xs bg-[#168FE0]/15 text-[#168FE0] rounded-full px-3 py-1 mb-3">
            Жива біржа заявок
          </span>
          <h1 className="text-3xl font-bold">Дашборд заявок</h1>
          <p className="text-[#64748B] mt-1.5 max-w-2xl">
            Водії залишають запити на запчастини — магазини й розборки пропонують ціну прямо в коментарях.
          </p>
        </div>
        <Link
          href="/zapyt"
          className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-5 py-3 rounded-xl whitespace-nowrap transition"
        >
          + Нова заявка
        </Link>
      </div>

      {!hasDb && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl px-4 py-3 text-xs text-amber-900">
          Демо-режим сховища: щоб заявки й коментарі зберігались назавжди між перезапусками Vercel, підключи безкоштовний Neon Postgres (`DATABASE_URL`).
        </div>
      )}

      <RequestBoard initial={requests} />
    </div>
  );
}
