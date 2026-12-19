import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, cities } from "@/lib/data";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description:
    "Швидкий пошук автозапчастин по найбільших агрегаторах України (Avtopro, EXIST, dok.ua, RIA, ROZETKA, Prom, OLX), СТО та розборок у вашому місті.",
  openGraph: { siteName: SITE.name, locale: "uk_UA", type: "website" },
};

const navLinks = [
  { href: "/agregatory", label: "Агрегатори" },
  { href: "/zapchastyny", label: "Запчастини" },
  { href: "/sto/kyiv", label: "СТО" },
  { href: "/instrumenty/to", label: "Калькулятор ТО" },
  { href: "/ogoloshennia", label: "Оголошення" },
  { href: "/blog", label: "Блог" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={inter.variable}>
      <body className="min-h-screen flex flex-col glow-bg bg-no-repeat">
        <header className="bg-[#0B0B0F]/80 backdrop-blur border-b sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold shrink-0">
              <span className="w-8 h-8 rounded-lg bg-[#C6FF3D] text-black grid place-items-center text-sm font-extrabold">
                А
              </span>
              Автошук
            </Link>
            <nav className="hidden md:flex gap-5 text-sm text-zinc-400">
              {navLinks.map((n) => (
                <Link key={n.href} className="hover:text-white transition" href={n.href}>
                  {n.label}
                </Link>
              ))}
            </nav>
            <Link
              href="/ogoloshennia/nove"
              className="ml-auto bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-4 sm:px-5 py-2.5 rounded-xl whitespace-nowrap"
            >
              Подати оголошення
            </Link>
          </div>
          <nav className="md:hidden border-t border-white/5 overflow-x-auto">
            <div className="flex gap-4 px-4 py-2 text-xs text-zinc-400 whitespace-nowrap">
              {navLinks.map((n) => (
                <Link key={n.href} className="hover:text-white" href={n.href}>
                  {n.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">{children}</main>
        <footer className="border-t mt-10">
          <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-zinc-400 grid gap-8 md:grid-cols-3">
            <div>
              <div className="font-bold text-white mb-2">Автошук</div>
              <p>{SITE.tagline}. Миттєвий пошук по перевірених майданчиках.</p>
            </div>
            <div>
              <div className="font-semibold text-white mb-2">СТО за містами</div>
              <ul className="space-y-1">
                {cities.map((c) => (
                  <li key={c.slug}>
                    <Link className="hover:text-white" href={`/sto/${c.slug}`}>
                      СТО {c.in}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-white mb-2">Розділи</div>
              <ul className="space-y-1">
                <li><Link className="hover:text-white" href="/agregatory">Агрегатори України</Link></li>
                <li><Link className="hover:text-white" href="/dlia-biznesu">Розмістити СТО чи розборку</Link></li>
                <li><Link className="hover:text-white" href="/ogoloshennia/nove">Подати оголошення</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-xs text-zinc-600 pb-8">
            © {new Date().getFullYear()} Автошук · Зроблено в Україні 🇺🇦
          </div>
        </footer>
      </body>
    </html>
  );
}
