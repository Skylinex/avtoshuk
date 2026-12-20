import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Вхід і реєстрація — кабінет Автошук",
  description: "Увійдіть або створіть кабінет клієнта чи постачальника автозапчастин на Автошук.",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; role?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "supplier" ? "/supplier" : "/cabinet");
  }
  const sp = await searchParams;
  const initialMode = sp.mode === "register" ? "register" : "login";
  const initialRole = sp.role === "supplier" ? "supplier" : "buyer";

  return (
    <div className="max-w-lg mx-auto space-y-5 py-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Кабінет Автошук</h1>
        <p className="text-sm text-[#64748B]">
          Керуйте своїми заявками як клієнт або отримуйте замовлення та пропонуйте ціни як постачальник.
        </p>
      </div>
      <AuthForm initialMode={initialMode} initialRole={initialRole} />
    </div>
  );
}
