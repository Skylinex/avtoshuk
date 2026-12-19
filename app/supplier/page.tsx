import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { hasActiveSubscription, isPaywallEnabled, maskContact } from "@/lib/subscription";
import { listOffersBySupplier, listRequests } from "@/lib/requests-store";
import { LogoutButton } from "@/components/AccountActions";
import SubscriptionBox from "@/components/SubscriptionBox";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Кабінет постачальника — заявки та мої пропозиції",
};

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?role=supplier");
  if (user.role === "buyer") redirect("/cabinet");

  const paywall = isPaywallEnabled();
  const hasCookiePro = await hasActiveSubscription();
  const isPro = !paywall || user.isPro || hasCookiePro;
  const allRequests = await listRequests();
  const openRequests = allRequests.filter((r) => r.status === "open");
  const myOffers = await listOffersBySupplier(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs bg-[#168FE0]/15 text-[#168FE0] rounded-full px-3 py-1 mb-2">
            Кабінет постачальника
          </span>
          <h1 className="text-3xl font-bold">{user.name}</h1>
          <p className="text-sm text-[#64748B] mt-1">
            {user.email} · {user.city} ·{" "}
            <span className={isPro ? "text-[#168FE0]" : "text-amber-700"}>
              {!paywall
                ? "Усі контакти відкриті безкоштовно"
                : isPro
                ? "Підписка Pro активна"
                : "Безкоштовний тариф (контакти приховані)"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/zayavky"
            className="border text-sm font-medium px-4 py-2 rounded-xl hover:bg-[#F1F5F9] transition"
          >
            Дашборд заявок
          </Link>
          <LogoutButton />
        </div>
      </div>

      {paywall ? (
        <SubscriptionBox active={isPro} />
      ) : (
        <div className="bg-[#168FE0]/10 border border-[#168FE0]/35 rounded-2xl px-4 py-3 text-sm text-[#168FE0]">
          ✓ На час запуску всі функції та контакти покупців повністю безкоштовні для постачальників.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Відкритих заявок</div>
          <div className="text-2xl font-extrabold mt-1">{openRequests.length}</div>
        </div>
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Моїх пропозицій</div>
          <div className="text-2xl font-extrabold text-[#168FE0] mt-1">{myOffers.length}</div>
        </div>
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Доступ до контактів</div>
          <div className="text-2xl font-extrabold mt-1">{isPro ? "Відкрито" : "Закрито"}</div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Свіжі відкриті заявки</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {openRequests.slice(0, 8).map((r) => (
            <Link
              key={r.id}
              href={`/zayavky/${r.id}`}
              className="bg-white border rounded-2xl p-4 hover:border-[#168FE0]/60 transition space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#168FE0]">{r.city}</span>
                <span className="text-[#64748B] font-mono">
                  {isPro ? r.contact : maskContact(r.contact)}
                </span>
              </div>
              <div className="font-semibold">{r.part}</div>
              <div className="text-xs text-[#64748B]">{r.car}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Мої запропоновані ціни ({myOffers.length})</h2>
        {myOffers.length === 0 ? (
          <div className="bg-white border rounded-2xl p-6 text-sm text-[#64748B]">
            Ви ще не залишали цінових пропозицій. Відкрийте будь-яку заявку й запропонуйте свою ціну в коментарях.
          </div>
        ) : (
          <div className="space-y-2.5">
            {myOffers.map((o) => (
              <Link
                key={o.id}
                href={`/zayavky/${o.requestId}`}
                className="flex flex-wrap items-center justify-between gap-3 bg-white border rounded-2xl p-4 hover:border-[#168FE0]/60 transition"
              >
                <div>
                  <div className="font-semibold text-sm">{o.requestPart}</div>
                  <div className="text-xs text-[#64748B]">
                    {o.requestCar} · {o.requestCity} · {o.condition === "used" ? "Б/у" : "Нова"}
                  </div>
                </div>
                <div className="text-lg font-extrabold text-[#168FE0]">
                  {o.price.toLocaleString("uk-UA")} ₴
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
