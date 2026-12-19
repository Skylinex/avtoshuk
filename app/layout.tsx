import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE, cities } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Каталог автозапчастин, розборок і СТО в Україні. Оголошення про б/у запчастини, підбір за маркою й моделлю, інструменти для водіїв.",
  openGraph: { siteName: SITE.name, locale: "uk_UA", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-6">
            <Link href="/" className="text-xl font-bold text-orange-600">Автошук</Link>
            <nav className="hidden md:flex gap-5 text-sm text-slate-700">
              <Link href="/ogoloshennia">Оголошення</Link>
              <Link href="/zapchastyny">Запчастини</Link>
              <Link href="/sto/kyiv">СТО</Link>
              <Link href="/instrumenty/to">Інструменти</Link>
              <Link href="/blog">Блог</Link>
            </nav>
            <Link href="/ogoloshennia/nove" className="ml-auto bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
              Подати оголошення
            </Link>
          </div>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>
        <footer className="bg-white border-t mt-10">
          <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-slate-600 grid gap-6 md:grid-cols-3">
            <div>
              <div className="font-bold text-orange-600 mb-2">Автошук</div>
              <p>{SITE.tagline}. Безкоштовні оголошення без комісій.</p>
            </div>
            <div>
              <div className="font-semibold mb-2">СТО за містами</div>
              <ul className="space-y-1">{cities.map((c) => <li key={c.slug}><Link href={`/sto/${c.slug}`}>СТО {c.in}</Link></li>)}</ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Для бізнесу</div>
              <ul className="space-y-1">
                <li><Link href="/dlia-biznesu">Розмістити картку СТО чи розборки</Link></li>
                <li><Link href="/ogoloshennia/nove">Подати оголошення</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-xs text-slate-400 pb-6">© {new Date().getFullYear()} Автошук · Зроблено в Україні 🇺🇦</div>
        </footer>
      </body>
    </html>
  );
}
