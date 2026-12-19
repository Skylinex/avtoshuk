import type { Metadata } from "next";
import ObdSearch from "@/components/ObdSearch";

export const metadata: Metadata = {
  title: "Розшифровка кодів помилок OBD-II українською",
  description:
    "Довідник найпопулярніших кодів помилок Check Engine (P0420, P0300, P0171, P0128, P0299…): чи можна їхати, причини, які запчастини міняти та ціна ремонту.",
};

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block text-xs bg-[#C6FF3D]/15 text-[#C6FF3D] rounded-full px-3 py-1 mb-3">
          30 найчастіших кодів Check Engine
        </span>
        <h1 className="text-3xl font-bold">Розшифровка помилок OBD-II</h1>
        <p className="text-zinc-400 mt-2 max-w-2xl">
          Швидка відповідь: що означає код помилки, чи можна продовжувати рух, які запчастини зазвичай виходять з ладу та скільки коштує ремонт в Україні.
        </p>
      </div>
      <ObdSearch />
    </div>
  );
}
