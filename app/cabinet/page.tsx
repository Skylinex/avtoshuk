import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listRequestsByOwner } from "@/lib/requests-store";
import { LogoutButton, ToggleRequestStatus } from "@/components/AccountActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Кабінет клієнта — мої заявки на запчастини",
};

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?role=buyer");
  if (user.role === "supplier") redirect("/supplier");

  const requests = await listRequestsByOwner(user.id);
  const totalOffers = requests.reduce((sum, r) => sum + r.offers.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-2">
            Кабінет клієнта
          </span>
          <h1 className="text-3xl font-bold">Привіт, {user.name}</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {user.email} · {user.city}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/zapyt"
            className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-4 py-2 rounded-xl transition"
          >
            + Нова заявка
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Моїх заявок</div>
          <div className="text-2xl font-extrabold mt-1">{requests.length}</div>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Отримано пропозицій</div>
          <div className="text-2xl font-extrabold text-[#C6FF3D] mt-1">{totalOffers}</div>
        </div>
        <div className="bg-white/[0.04] border rounded-2xl p-4">
          <div className="text-xs text-zinc-400">Відкритих</div>
          <div className="text-2xl font-extrabold mt-1">
            {requests.filter((r) => r.status === "open").length}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Мої заявки</h2>
        {requests.length === 0 ? (
          <div className="bg-white/[0.04] border rounded-3xl p-8 text-center space-y-3">
            <p className="text-zinc-400 text-sm">У вас поки немає створених заявок.</p>
            <Link
              href="/zapyt"
              className="inline-block bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold text-sm px-5 py-2.5 rounded-xl"
            >
              Створити першу заявку →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => {
              const best = r.offers.length ? Math.min(...r.offers.map((o) => o.price)) : null;
              return (
                <div key={r.id} className="bg-white/[0.04] border rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            r.status === "open"
                              ? "bg-[#C6FF3D]/15 text-[#C6FF3D]"
                              : "bg-white/10 text-zinc-400"
                          }`}
                        >
                          {r.status === "open" ? "Відкрита" : "Закрита"}
                        </span>
                        <span className="text-zinc-400">{r.city}</span>
                      </div>
                      <Link href={`/zayavky/${r.id}`} className="text-lg font-bold hover:text-[#C6FF3D] transition">
                        {r.part}
                      </Link>
                      <div className="text-sm text-zinc-400">{r.car}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {best !== null && (
                        <span className="text-sm font-bold text-[#C6FF3D]">
                          від {best.toLocaleString("uk-UA")} ₴
                        </span>
                      )}
                      <ToggleRequestStatus requestId={r.id} status={r.status} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-white/5">
                    <span>Пропозицій від постачальників: {r.offers.length}</span>
                    <Link href={`/zayavky/${r.id}`} className="text-[#C6FF3D] hover:underline">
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
