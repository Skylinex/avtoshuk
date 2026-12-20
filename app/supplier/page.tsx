import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { countUnreadNotifications } from "@/lib/marketplace";
import { listOffersBySupplier, listRequests } from "@/lib/requests-store";
import { LogoutButton } from "@/components/AccountActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Кабінет постачальника — заявки та мої пропозиції",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?role=supplier");
  if (user.role === "buyer") redirect("/cabinet");

  const [allRequests, myOffers, unreadCount] = await Promise.all([
    listRequests(),
    listOffersBySupplier(user.id),
    countUnreadNotifications(user.id),
  ]);
  const openRequests = allRequests.filter((r) => r.status === "open" && !r.isDemo);
  const exampleRequests = allRequests.filter((r) => r.status === "open" && r.isDemo);
  const visibleFeed = openRequests.length > 0 ? openRequests : exampleRequests;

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
            <span className="text-[#0E8763] font-medium">
              Безкоштовний доступ до всіх заявок і контактів
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/notifications"
            className="inline-flex items-center gap-1.5 min-h-[40px] border border-[#E2E8F0] bg-white hover:border-[#168FE0] text-sm font-medium px-3.5 py-2 rounded-[10px] transition"
          >
            Сповіщення
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-[#168FE0] text-white leading-none">
                {unreadCount}
              </span>
            )}
          </Link>
          <Link
            href="/zayavky"
            className="border border-[#E2E8F0] bg-white text-sm font-medium px-4 py-2 rounded-[10px] hover:bg-[#F1F5F9] transition"
          >
            Біржа заявок
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="bg-[#16B887]/10 border border-[#16B887]/35 rounded-2xl px-4 py-3 text-sm text-[#0E8763]">
        ✓ Весь функціонал для продавців повністю безкоштовний: 0 ₴, 0% комісії, необмежені пропозиції та відкриті контакти покупців.
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Реальних відкритих заявок</div>
          <div className="text-2xl font-extrabold mt-1">{openRequests.length}</div>
        </div>
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Моїх пропозицій</div>
          <div className="text-2xl font-extrabold text-[#168FE0] mt-1">{myOffers.length}</div>
        </div>
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Доступ до контактів</div>
          <div className="text-2xl font-extrabold text-[#0E8763] mt-1">Безкоштовно</div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">
          {openRequests.length > 0 ? "Свіжі відкриті заявки" : "Приклади заявок у стрічці"}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {visibleFeed.slice(0, 8).map((r) => (
            <Link
              key={r.id}
              href={`/zayavky/${r.id}`}
              className="bg-white border rounded-2xl p-4 hover:border-[#168FE0]/60 transition space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#168FE0]">{r.city}</span>
                  {r.isDemo && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                      Приклад
                    </span>
                  )}
                </div>
                <span className="text-[#64748B] font-mono">{r.contact}</span>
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
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm">{o.requestPart}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        o.status === "accepted"
                          ? "bg-[#16B887]/15 text-[#0E8763]"
                          : o.status === "rejected"
                            ? "bg-[#F1F5F9] text-[#64748B]"
                            : o.status === "withdrawn"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-[#168FE0]/12 text-[#0f7cc7]"
                      }`}
                    >
                      {o.status === "accepted"
                        ? "✓ Прийнято"
                        : o.status === "rejected"
                          ? "Відхилено"
                          : o.status === "withdrawn"
                            ? "Відкликано"
                            : "Очікує"}
                    </span>
                  </div>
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
