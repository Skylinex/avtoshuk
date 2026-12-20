import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listNotificationsForUser } from "@/lib/marketplace";
import NotificationsClient from "@/components/NotificationsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Центр сповіщень — Автошук",
  description: "Ваші сповіщення про нові пропозиції та рішення щодо заявок.",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const items = await listNotificationsForUser(user.id);

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block text-xs bg-[#168FE0]/12 text-[#168FE0] rounded-full px-3 py-1 mb-2 font-medium">
            Внутрішні сповіщення
          </span>
          <h1 className="text-3xl font-bold text-[#101C2C]">Сповіщення</h1>
        </div>
        <Link
          href={user.role === "supplier" ? "/supplier" : "/cabinet"}
          className="inline-flex items-center min-h-[40px] px-4 rounded-[10px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#101C2C] hover:border-[#168FE0]"
        >
          ← До кабінету
        </Link>
      </div>

      <NotificationsClient initial={items} />
    </div>
  );
}
