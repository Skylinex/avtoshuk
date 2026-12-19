import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, cities } from "@/lib/data";
import Header from "@/components/Header";
import MobileBottomNav from "@/components/MobileBottomNav";
import Logo from "@/components/Logo";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — біржа заявок на автозапчастини, підбір за VIN та OBD-II`,
    template: `%s | ${SITE.name}`,
  },
  description:
    "Залиште 1 заявку на запчастину й отримайте ціни від магазинів і розборок України. Безкоштовний декодер VIN, розшифровка помилок OBD-II і калькулятор ТО.",
  openGraph: { siteName: SITE.name, locale: "uk_UA", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col glow-bg bg-no-repeat text-[#14263B]">
        <Header />
        <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 py-6 pb-24 lg:pb-8">
          {children}
        </main>
        <footer className="bg-[#101C2C] text-slate-300 mt-10 pb-20 lg:pb-0">
          <div className="max-w-[1240px] mx-auto px-4 py-10 text-sm grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <Logo compact inverted />
              <p className="text-slate-400 max-w-sm leading-relaxed">
                Українська біржа заявок на автозапчастини, підбір за VIN, розшифровка помилок OBD-II та калькулятор ТО.
              </p>
            </div>
            <div>
              <div className="font-semibold text-white mb-3">Сервіс</div>
              <ul className="space-y-2 text-slate-400">
                <li><Link className="hover:text-white transition" href="/zapyt">Створити заявку</Link></li>
                <li><Link className="hover:text-white transition" href="/zayavky">Біржа заявок</Link></li>
                <li><Link className="hover:text-white transition" href="/zapchastyny">Каталог запчастин</Link></li>
                <li><Link className="hover:text-white transition" href="/blog">Блог і лайфхаки</Link></li>
                <li><Link className="hover:text-white transition" href="/instrumenty/vin">VIN-декодер</Link></li>
                <li><Link className="hover:text-white transition" href="/pomylky">Помилки OBD-II</Link></li>
                <li><Link className="hover:text-white transition" href="/instrumenty/to">Калькулятор ТО</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-white mb-3">Бізнес і міста</div>
              <ul className="space-y-2 text-slate-400">
                <li><Link className="hover:text-white transition" href="/dlia-biznesu">Для постачальників</Link></li>
                <li><Link className="hover:text-white transition" href="/auth?mode=register&role=supplier">Реєстрація продавця</Link></li>
                {cities.slice(0, 4).map((c) => (
                  <li key={c.slug}>
                    <Link className="hover:text-white transition" href={`/sto/${c.slug}`}>
                      СТО {c.in}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="max-w-[1240px] mx-auto px-4 py-5 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
              <span>© {new Date().getFullYear()} Автошук · Зроблено в Україні 🇺🇦</span>
              <div className="flex flex-wrap gap-4">
                <Link href="/privacy" className="hover:text-white transition">Політика конфіденційності</Link>
                <Link href="/terms" className="hover:text-white transition">Умови використання</Link>
              </div>
            </div>
          </div>
        </footer>
        <MobileBottomNav />
      </body>
    </html>
  );
}
