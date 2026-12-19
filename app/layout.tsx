import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, cities } from "@/lib/data";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Каталог автозапчастин, розборок і СТО в Україні. Оголошення про б/у запчастини, підбір за маркою й моделлю, інструменти для водіїв.",
  openGraph: { siteName: SITE.name, locale: "uk_UA", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={inter.variable}>
      <body className="min-h-screen flex flex-col">
        <header className="bg-[#0B0B0F]/80 backdrop-blur border-b sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold">
              <span className="w-8 h-8 rounded-lg bg-[#C6FF3D] text-black grid place-items-center text-sm font-extrabold">А</span>
              Автошук
            </Link>
            <nav className="hidden md:flex gap-6 text-sm text-zinc-400">
              <Link className="hover:text-white" href="/ogoloshennia">Оголошення</Link>
              <Link className="hover:text-white" href="/zapchastyny">Запчастини</Link>
              <Link className="hover:text-white" href="/sto/kyiv">СТО</Link>
              <Link className="hover:text-white" href="/instrumenty/to">Калькулятор ТО</Link>
              <Link className="hover:text-white" href="/blog">Блог</Link>
            </nav>
            <Link href="/ogoloshennia/nove" className="ml-auto bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black text-sm font-semibold px-5 py-2.5 rounded-xl">
              Подати оголошення
            </Link>
          </div>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">{children}</main>
        <footer className="border-t mt-10">
          <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-zinc-400 grid gap-8 md:grid-cols-3">
            <div>
              <div className="font-bold text-white mb-2">Автошук</div>
              <p>{SITE.tagline}. Безкоштовні оголошення без комісій.</p>
            </div>
            <div>
              <div className="font-semibold text-white mb-2">СТО за містами</div>
              <ul className="space-y-1">{cities.map((c) => <li key={c.slug}><Link className="hover:text-white" href={`/sto/${c.slug}`}>СТО {c.in}</Link></li>)}</ul>
            </div>
            <div>
              <div className="font-semibold text-white mb-2">Для бізнесу</div>
              <ul className="space-y-1">
                <li><Link className="hover:text-white" href="/dlia-biznesu">Розмістити картку СТО чи розборки</Link></li>
                <li><Link className="hover:text-white" href="/ogoloshennia/nove">Подати оголошення</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-xs text-zinc-600 pb-8">© {new Date().getFullYear()} Автошук · Зроблено в Україні 🇺🇦</div>
        </footer>
      </body>
    </html>
  );
}
