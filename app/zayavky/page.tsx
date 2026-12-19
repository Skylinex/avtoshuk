import type { Metadata } from "next";
import Link from "next/link";
import { isDbConfigured, listRequests } from "@/lib/requests-store";
import { hasActiveSubscription, isPaywallEnabled, maskContact } from "@/lib/subscription";
import RequestBoard from "@/components/RequestBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Дашборд заявок на автозапчастини — пропозиції постачальників",
  description:
    "Жива стрічка заявок водіїв України на підбір автозапчастин. Постачальники та розборки пропонують ціни прямо в коментарях.",
};

export default async function Page() {
  const isPro = !isPaywallEnabled() || (await hasActiveSubscription());
  const raw = await listRequests();
  const requests = raw.map((r) => ({ ...r, contact: isPro ? r.contact : maskContact(r.contact) }));
  const hasDb = isDbConfigured();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-3">
            Жива біржа заявок
          </span>
          <h1 className="text-3xl font-bold">Дашборд заявок</h1>
          <p className="text-zinc-400 mt-1.5 max-w-2xl">
            Водії залишають запити на запчастини — магазини й розборки пропонують ціну прямо в коментарях.
          </p>
        </div>
        <Link
          href="/zapyt"
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-5 py-3 rounded-xl whitespace-nowrap transition"
        >
          + Нова заявка
        </Link>
      </div>

      {!hasDb && (
        <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl px-4 py-3 text-xs text-amber-200">
          Демо-режим сховища: щоб заявки й коментарі зберігались назавжди між перезапусками Vercel, підключи безкоштовний Neon Postgres (`DATABASE_URL`).
        </div>
      )}

      <RequestBoard initial={requests} />
    </div>
  );
}
