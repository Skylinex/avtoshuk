import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, cities } from "@/lib/data";
import Logo from "@/components/Logo";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — підбір запчастин за VIN, помилки OBD-II та заявки продавцям`, template: `%s | ${SITE.name}` },
  description:
    "Залиште 1 заявку на запчастину й отримайте ціни від продавців і розборок України. Безкоштовний декодер VIN, розшифровка помилок OBD-II і калькулятор ТО.",
  openGraph: { siteName: SITE.name, locale: "uk_UA", type: "website" },
};

const navLinks = [
  { href: "/zayavky", label: "Заявки" },
  { href: "/zapchastyny", label: "Запчастини" },
  { href: "/blog", label: "Блог" },
  { href: "/instrumenty/vin", label: "VIN" },
  { href: "/pomylky", label: "OBD-II" },
  { href: "/instrumenty/to", label: "ТО" },
  { href: "/dlia-biznesu", label: "Бізнесу" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={inter.variable}>
      <body className="min-h-screen flex flex-col glow-bg bg-no-repeat">
        <header className="bg-[#0B0B0F]/80 backdrop-blur border-b sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-5">
            <Link href="/" className="shrink-0 hover:opacity-90 transition">
              <Logo />
            </Link>
            <nav className="hidden lg:flex items-center gap-5 text-sm text-zinc-400">
              {navLinks.map((n) => (
                <Link
                  key={n.href}
                  className="hover:text-white transition whitespace-nowrap"
                  href={n.href}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
              <Link
                href="/auth"
                className="text-sm text-zinc-300 hover:text-white border border-white/15 px-3 sm:px-4 py-2 rounded-xl whitespace-nowrap transition"
              >
                Кабінет
              </Link>
              <Link
                href="/zapyt"
                className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-3.5 sm:px-5 py-2.5 rounded-xl whitespace-nowrap transition"
              >
                <span className="sm:hidden">Заявка</span>
                <span className="hidden sm:inline">Залишити заявку</span>
              </Link>
            </div>
          </div>
          <nav className="lg:hidden border-t border-white/5 overflow-x-auto">
            <div className="flex items-center gap-5 px-4 py-2.5 text-xs text-zinc-400 whitespace-nowrap">
              {navLinks.map((n) => (
                <Link key={n.href} className="hover:text-white shrink-0" href={n.href}>
                  {n.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">{children}</main>
        <footer className="border-t mt-8">
          <div className="max-w-6xl mx-auto px-4 py-7 text-sm text-zinc-400 grid gap-6 md:grid-cols-3">
            <div>
              <div className="mb-2"><Logo compact /></div>
              <p>Підбір запчастин за VIN, розшифровка помилок OBD-II і прямі заявки продавцям України.</p>
            </div>
            <div>
              <div className="font-semibold text-white mb-2">Інструменти</div>
              <ul className="space-y-1">
                <li><Link className="hover:text-white" href="/zapyt">Заявка на запчастину</Link></li>
                <li><Link className="hover:text-white" href="/blog">Блог і лайфхаки</Link></li>
                <li><Link className="hover:text-white" href="/instrumenty/vin">Безкоштовний VIN-декодер</Link></li>
                <li><Link className="hover:text-white" href="/pomylky">Коди помилок OBD-II</Link></li>
                <li><Link className="hover:text-white" href="/instrumenty/to">Калькулятор ТО</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-white mb-2">СТО й партнери</div>
              <ul className="space-y-1">
                <li><Link className="hover:text-white" href="/dlia-biznesu">Отримувати заявки (для бізнесу)</Link></li>
                {cities.slice(0, 3).map((c) => (
                  <li key={c.slug}>
                    <Link className="hover:text-white" href={`/sto/${c.slug}`}>
                      СТО {c.in}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="text-center text-xs text-zinc-600 pb-8 flex flex-wrap justify-center gap-3">
            <span>© {new Date().getFullYear()} Автошук · Зроблено в Україні 🇺🇦</span>
            <Link href="/privacy" className="hover:text-zinc-300 underline">Політика конфіденційності</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
