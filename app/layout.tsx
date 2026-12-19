import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, cities } from "@/lib/data";
import Header from "@/components/Header";
import Logo from "@/components/Logo";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — підбір запчастин за VIN, помилки OBD-II та заявки продавцям`, template: `%s | ${SITE.name}` },
  description:
    "Залиште 1 заявку на запчастину й отримайте ціни від продавців і розборок України. Безкоштовний декодер VIN, розшифровка помилок OBD-II і калькулятор ТО.",
  openGraph: { siteName: SITE.name, locale: "uk_UA", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={inter.variable}>
      <body className="min-h-screen flex flex-col glow-bg bg-no-repeat">
        <Header />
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
            <Link href="/terms" className="hover:text-zinc-300 underline">Умови використання</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
