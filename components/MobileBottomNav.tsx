"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

const items = [
  {
    href: "/",
    label: "Головна",
    icon: (
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
    ),
  },
  {
    href: "/zayavky",
    label: "Заявки",
    icon: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </>
    ),
  },
  {
    href: "/zapyt",
    label: "Створити",
    primary: true,
    icon: <path d="M12 5v14M5 12h14" />,
  },
  {
    href: "/instrumenty/vin",
    label: "Інструменти",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
  },
  {
    href: "/auth",
    label: "Кабінет",
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </>
    ),
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Мобільна нижня навігація"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#E2E8F0] px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : item.href === "/instrumenty/vin"
                ? pathname.startsWith("/instrumenty") || pathname.startsWith("/pomylky")
                : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                if (item.primary) {
                  trackEvent("hero_cta_click", { location: "mobile_bottom_nav" });
                }
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                item.primary
                  ? "text-[#168FE0]"
                  : active
                    ? "text-[#101C2C]"
                    : "text-[#64748B]"
              }`}
            >
              {item.primary ? (
                <span className="w-8 h-8 rounded-[10px] bg-[#168FE0] text-white flex items-center justify-center shadow-sm">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </svg>
                </span>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? "2.2" : "1.8"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={active ? "text-[#168FE0]" : "text-[#64748B]"}
                  aria-hidden="true"
                >
                  {item.icon}
                </svg>
              )}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
