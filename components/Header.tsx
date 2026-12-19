"use client";
import { useState, useEffect } from "react";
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setToolsOpen(false);
  }, [pathname]);

  const navItemClass = (href: string) =>
    `text-sm whitespace-nowrap transition min-h-[44px] inline-flex items-center ${
      pathname === href || (href !== "/" && pathname.startsWith(href))
        ? "text-[#C6FF3D] font-medium"
        : "text-zinc-300 hover:text-white"
    }`;

  return (
    <header className="bg-[#0B0B0F]/90 backdrop-blur border-b border-white/10 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4 lg:gap-6">
        <Link href="/" className="shrink-0 hover:opacity-90 transition min-h-[44px] inline-flex items-center" aria-label="Автошук — на головну">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-5" aria-label="Головна навігація">
          <Link href="/zayavky" className={navItemClass("/zayavky")}>
            Заявки
          </Link>
          <Link href="/zapchastyny" className={navItemClass("/zapchastyny")}>
            Каталог
          </Link>
          <Link
            href="/dlia-biznesu"
            onClick={() => trackEvent("seller_cta_click", { location: "header" })}
            className={navItemClass("/dlia-biznesu")}
          >
            Продавцям
          </Link>
          <div className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className="text-sm text-zinc-300 hover:text-white transition whitespace-nowrap min-h-[44px] inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-[#C6FF3D] rounded-lg px-1"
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
                className="absolute left-0 top-full mt-1 w-64 bg-[#121218] border border-white/15 rounded-2xl p-2 shadow-2xl z-40"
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
                    className="block px-3 py-2.5 rounded-xl hover:bg-white/[0.06] transition"
                  >
                    <div className="text-sm font-medium text-white">{t.label}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{t.desc}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/blog" className={navItemClass("/blog")}>
            Блог
          </Link>
        </nav>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <Link
            href="/auth"
            className="hidden sm:inline-flex items-center text-sm text-zinc-300 hover:text-white border border-white/15 hover:border-white/30 px-4 min-h-[44px] rounded-xl whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-[#C6FF3D]"
          >
            Увійти
          </Link>
          <Link
            href="/zapyt"
            onClick={() => trackEvent("hero_cta_click", { location: "header" })}
            className="inline-flex items-center bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-3.5 sm:px-5 min-h-[44px] rounded-xl whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF3D]"
          >
            <span className="sm:hidden">Заявка</span>
            <span className="hidden sm:inline">Знайти запчастину</span>
          </Link>

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Закрити меню" : "Відкрити меню"}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-white/15 text-zinc-200 hover:border-[#C6FF3D]/60 hover:text-white transition focus-visible:outline-2 focus-visible:outline-[#C6FF3D]"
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
          className="lg:hidden border-t border-white/10 bg-[#0B0B0F] px-4 py-3 space-y-1"
        >
          <Link href="/zayavky" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]">
            Заявки покупців
          </Link>
          <Link href="/zapchastyny" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]">
            Каталог запчастин
          </Link>
          <Link
            href="/dlia-biznesu"
            onClick={() => trackEvent("seller_cta_click", { location: "mobile_menu" })}
            className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]"
          >
            Продавцям
          </Link>
          <Link href="/blog" className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]">
            Блог
          </Link>
          <div className="pt-2 mt-2 border-t border-white/10">
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Інструменти
            </div>
            {toolLinks.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                onClick={() => trackEvent("tool_click", { tool: t.href, location: "mobile_menu" })}
                className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm text-zinc-300 hover:bg-white/[0.06]"
              >
                {t.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 mt-2 border-t border-white/10">
            <Link
              href="/auth"
              className="block px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium text-[#C6FF3D] hover:bg-white/[0.06]"
            >
              Увійти / Кабінет
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
