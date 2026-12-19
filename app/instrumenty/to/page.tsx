import type { Metadata } from "next";
import ToCalc from "@/components/ToCalc";

export const metadata: Metadata = {
  title: "Калькулятор ТО: коли міняти масло, фільтри, ремінь ГРМ",
  description: "Безкоштовний калькулятор інтервалів технічного обслуговування авто: масло, фільтри, свічки, ГРМ, гальма.",
};

export default function Page() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Калькулятор технічного обслуговування</h1>
      <ToCalc />
    </div>
  );
}
