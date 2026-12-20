import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { countUnreadNotifications } from "@/lib/marketplace";
import { listRequestsByOwner } from "@/lib/requests-store";
import { LogoutButton, ToggleRequestStatus } from "@/components/AccountActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Кабінет клієнта — мої заявки на запчастини",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?role=buyer");
  if (user.role === "supplier") redirect("/supplier");

  const [requests, unreadCount] = await Promise.all([
    listRequestsByOwner(user.id),
    countUnreadNotifications(user.id),
  ]);
  const totalOffers = requests.reduce((sum, r) => sum + r.offers.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs bg-[#168FE0]/15 text-[#168FE0] rounded-full px-3 py-1 mb-2">
            Кабінет клієнта
          </span>
          <h1 className="text-3xl font-bold">Привіт, {user.name}</h1>
          <p className="text-sm text-[#64748B] mt-1">
            {user.email} · {user.city}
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
            href="/zapyt"
            className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-4 py-2 rounded-[10px] transition"
          >
            + Нова заявка
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Моїх заявок</div>
          <div className="text-2xl font-extrabold mt-1">{requests.length}</div>
        </div>
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Отримано пропозицій</div>
          <div className="text-2xl font-extrabold text-[#168FE0] mt-1">{totalOffers}</div>
        </div>
        <div className="bg-white border rounded-2xl p-4">
          <div className="text-xs text-[#64748B]">Відкритих</div>
          <div className="text-2xl font-extrabold mt-1">
            {requests.filter((r) => r.status === "open").length}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Мої заявки</h2>
        {requests.length === 0 ? (
          <div className="bg-white border rounded-3xl p-8 text-center space-y-3">
            <p className="text-[#64748B] text-sm">У вас поки немає створених заявок.</p>
            <Link
              href="/zapyt"
              className="inline-block bg-[#168FE0] hover:bg-[#0f7cc7] text-white font-semibold text-sm px-5 py-2.5 rounded-xl"
            >
              Створити першу заявку →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => {
              const best = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
              return (
                <div key={r.id} className="bg-white border rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            r.status === "open"
                              ? "bg-[#168FE0]/15 text-[#168FE0]"
                              : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          {r.status === "open" ? "Відкрита" : "Закрита"}
                        </span>
                        <span className="text-[#64748B]">{r.city}</span>
                      </div>
                      <Link href={`/zayavky/${r.id}`} className="text-lg font-bold hover:text-[#168FE0] transition">
                        {r.part}
                      </Link>
                      <div className="text-sm text-[#64748B]">{r.car}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {best !== null && (
                        <span className="text-sm font-bold text-[#168FE0]">
                          від {best.toLocaleString("uk-UA")} ₴
                        </span>
                      )}
                      <ToggleRequestStatus requestId={r.id} status={r.status} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
                    <span>Пропозицій від постачальників: {r.offers.length}</span>
                    <Link href={`/zayavky/${r.id}`} className="text-[#168FE0] hover:underline">
                      Переглянути всі ціни →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
