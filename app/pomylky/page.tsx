import type { Metadata } from "next";
import ObdSearch from "@/components/ObdSearch";

export const metadata: Metadata = {
  title: "Розшифровка кодів помилок OBD-II українською",
  description:
    "Довідник найпопулярніших кодів помилок Check Engine (P0420, P0300, P0171, P0128, P0299…): чи можна їхати, причини, які запчастини міняти та ціна ремонту.",
  alternates: { canonical: "/pomylky" },
};

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block text-xs bg-[#168FE0]/15 text-[#168FE0] rounded-full px-3 py-1 mb-3">
          30 найчастіших кодів Check Engine
        </span>
        <h1 className="text-3xl font-bold">Розшифровка помилок OBD-II</h1>
        <p className="text-[#64748B] mt-2 max-w-2xl">
          Швидка відповідь: що означає код помилки, орієнтовні ризики для руху, які запчастини зазвичай виходять з ладу та скільки коштує ремонт в Україні.
        </p>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs text-amber-900 leading-relaxed">
        <strong>Важливо:</strong> позначки «Можна їхати» та «Краще не їхати» — це орієнтовна довідкова інформація, а не діагностика автомобіля. За одним кодом помилки не завжди можна безпечно визначити, чи варто продовжувати рух. Якщо двигун троїть, зник тиск масла або мигає Check Engine — зупиніться й зверніться до фахівця.
      </div>
      <ObdSearch />
    </div>
  );
}
