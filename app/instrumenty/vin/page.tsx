import type { Metadata } from "next";
import VinDecoder from "@/components/VinDecoder";

export const metadata: Metadata = {
  title: "Безкоштовний декодер VIN-коду авто онлайн",
  description:
    "Миттєва розшифровка VIN-коду: марка, модель, рік, двигун, тип кузова, привід, країна збірки та підбір запчастин під конкретне авто.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ vin?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="inline-block text-xs bg-[#168FE0]/15 text-[#168FE0] rounded-full px-3 py-1 mb-3">
          Живий API · Безкоштовно
        </span>
        <h1 className="text-3xl font-bold">Декодер VIN-коду автомобіля</h1>
        <p className="text-[#64748B] mt-2">
          Введіть 17-значний VIN з техпаспорта чи під лобовим склом — отримаєте базові характеристики авто й одразу зможете запросити підбір запчастин.
        </p>
      </div>
      <VinDecoder initialVin={sp.vin ?? ""} />
      <p className="text-xs text-[#64748B]">
        Декодер працює через відкриту базу NHTSA vPIC (найкраще покриває авто зі США та світові платформи). Для частини європейських VIN дані можуть бути неповними.
      </p>
    </div>
  );
}
