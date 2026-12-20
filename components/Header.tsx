"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import { trackEvent } from "@/lib/analytics";

const toolLinks = [
  { href: "/instrumenty/vin", label: "VIN-декодер", desc: "Характеристики авто за VIN" },
  { href: "/pomylky", label: "OBD-II довідник", desc: "Розшифровка кодів помилок" },
  { href: "/instrumenty/to", label: "Калькулятор ТО", desc: "План обслуговування" },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [toolsMenuPath, setToolsMenuPath] = useState<string | null>(null);

  const mobileOpen = mobileMenuPath === pathname;
  const toolsOpen = toolsMenuPath === pathname;
  const setMobileOpen = (updater: boolean | ((v: boolean) => boolean)) => {
    const next = typeof updater === "function" ? updater(mobileOpen) : updater;
    setMobileMenuPath(next ? pathname : null);
  };
  const setToolsOpen = (updater: boolean | ((v: boolean) => boolean)) => {
    const next = typeof updater === "function" ? updater(toolsOpen) : updater;
    setToolsMenuPath(next ? pathname : null);
  };

  const navItemClass = (href: string) =>
    `text-sm whitespace-nowrap transition min-h-[44px] inline-flex items-center ${
      pathname === href || (href !== "/" && pathname.startsWith(href))
        ? "text-[#168FE0] font-semibold"
        : "text-[#14263B]/80 hover:text-[#101C2C] font-medium"
    }`;

  return (
    <header className="bg-white/95 backdrop-blur border-b border-[#E2E8F0] sticky top-0 z-30">
      <div className="max-w-[1240px] mx-auto px-4 h-16 flex items-center gap-4 lg:gap-6">
        <Link
          href="/"
          className="shrink-0 hover:opacity-90 transition min-h-[44px] inline-flex items-center"
          aria-label="Автошук — на головну"
        >
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-5" aria-label="Головна навігація">
          <Link href="/zapchastyny" className={navItemClass("/zapchastyny")}>
            Запчастини
          </Link>
          <Link href="/zayavky" className={navItemClass("/zayavky")}>
            Біржа заявок
          </Link>
          <div className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className="text-sm font-medium text-[#14263B]/80 hover:text-[#101C2C] transition whitespace-nowrap min-h-[44px] inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-[#168FE0] rounded-lg px-1"
            >
              Інструменти
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform ${toolsOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {toolsOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-1.5 w-64 bg-white border border-[#E2E8F0] rounded-2xl p-2 shadow-xl shadow-[#101C2C]/8 z-40"
              >
                {toolLinks.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    role="menuitem"
                    onClick={() => {
                      trackEvent("tool_click", { tool: t.href, location: "header" });
                      setToolsOpen(false);
                    }}
                    className="block px-3 py-2.5 rounded-xl hover:bg-[#F5F7FA] transition"
                  >
                    <div className="text-sm font-semibold text-[#101C2C]">{t.label}</div>
                    <div className="text-xs text-[#64748B] mt-0.5">{t.desc}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/sto/kyiv" className={navItemClass("/sto")}>
            СТО
          </Link>
          <Link
            href="/dlia-biznesu"
            onClick={() => trackEvent("seller_cta_click", { location: "header" })}
            className={navItemClass("/dlia-biznesu")}
          >
            Для бізнесу
          </Link>
          <Link href="/blog" className={navItemClass("/blog")}>
            Блог
          </Link>
        </nav>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <Link
            href="/auth"
            className="hidden sm:inline-flex items-center text-sm font-medium text-[#14263B] hover:text-[#101C2C] border border-[#E2E8F0] hover:border-[#168FE0]/60 bg-white px-4 min-h-[42px] rounded-[10px] whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-[#168FE0]"
          >
            Увійти
          </Link>
          <Link
            href="/zapyt"
            onClick={() => trackEvent("hero_cta_click", { location: "header" })}
            className="inline-flex items-center bg-[#168FE0] hover:bg-[#0f7cc7] text-white text-sm font-semibold px-3.5 sm:px-5 min-h-[42px] rounded-[10px] whitespace-nowrap transition shadow-sm shadow-[#168FE0]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168FE0]"
          >
            <span className="sm:hidden">+ Заявка</span>
            <span className="hidden sm:inline">+ Знайти запчастину</span>
          </Link>

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Закрити меню" : "Відкрити меню"}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[#E2E8F0] text-[#14263B] hover:border-[#168FE0]/60 transition focus-visible:outline-2 focus-visible:outline-[#168FE0]"
          >
            {mobileOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Мобільна навігація"
          className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1 shadow-lg"
        >
          <Link href="/zapchastyny" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#14263B] hover:bg-[#F5F7FA]">
            Каталог запчастин
          </Link>
          <Link href="/zayavky" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#14263B] hover:bg-[#F5F7FA]">
            Біржа заявок
          </Link>
          <Link href="/sto/kyiv" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#14263B] hover:bg-[#F5F7FA]">
            СТО за містами
          </Link>
          <Link
            href="/dlia-biznesu"
            onClick={() => trackEvent("seller_cta_click", { location: "mobile_menu" })}
            className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#14263B] hover:bg-[#F5F7FA]"
          >
            Для бізнесу
          </Link>
          <Link href="/blog" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#14263B] hover:bg-[#F5F7FA]">
            Блог
          </Link>
          <div className="pt-2 mt-2 border-t border-[#E2E8F0]">
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Інструменти
            </div>
            {toolLinks.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                onClick={() => trackEvent("tool_click", { tool: t.href, location: "mobile_menu" })}
                className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm text-[#14263B] hover:bg-[#F5F7FA]"
              >
                {t.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 mt-2 border-t border-[#E2E8F0]">
            <Link
              href="/auth"
              className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-[#168FE0] hover:bg-[#F5F7FA]"
            >
              Увійти / Кабінет
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
