"use client";
import Link from "next/link";

export default function ContactGate({
  contact,
  unlocked,
}: {
  contact: string;
  unlocked: boolean;
  freeMode?: boolean;
}) {
  if (unlocked) {
    const isTg = contact.trim().startsWith("@");
    const href = isTg
      ? `https://t.me/${contact.trim().slice(1)}`
      : `tel:${contact.replace(/\s+/g, "")}`;
    return (
      <div className="bg-[#16B887]/10 border border-[#16B887]/35 rounded-2xl p-4 space-y-2">
        <div className="text-xs text-[#0E8763] font-semibold">
          ✓ Контакт покупця (безкоштовний доступ)
        </div>
        <a
          href={href}
          target={isTg ? "_blank" : undefined}
          rel={isTg ? "noopener noreferrer" : undefined}
          className="inline-block text-lg font-bold text-[#101C2C] hover:text-[#168FE0] transition"
        >
          {contact} ↗
        </a>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-[#64748B]">🔒 Контакт приховано</div>
          <div className="font-mono text-base font-semibold text-[#334155] mt-0.5 select-none">
            {contact}
          </div>
        </div>
        <Link
          href="/auth?mode=register&role=supplier"
          className="inline-flex items-center min-h-[42px] bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-xs font-semibold px-4 py-2 rounded-[10px] whitespace-nowrap transition"
        >
          Зареєструватися як продавець →
        </Link>
      </div>
      <p className="text-xs text-[#64748B]">
        Контакти доступні безкоштовно після реєстрації продавця.
      </p>
    </div>
  );
}
