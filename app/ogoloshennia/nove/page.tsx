import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { brands, cities } from "@/lib/data";
import { addListing } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Подати оголошення безкоштовно",
  robots: { index: false, follow: false },
};

async function create(fd: FormData) {
  "use server";
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const price = Number(s("price"));
  if (!s("title") || s("phone").length < 5 || !Number.isFinite(price) || price < 0 || price > 50_000_000) return;
  const [brand, model] = s("car").split("/");
  const item = await addListing({
    title: s("title").slice(0, 120), price, brand, model, city: s("city"),
    description: s("description").slice(0, 2000), phone: s("phone").slice(0, 30),
  });
  redirect(`/ogoloshennia/${item.id}`);
}

const input = "w-full border rounded-lg px-3 py-2 bg-white";

export default function Page() {
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">Подати оголошення</h1>
      <form action={create} className="space-y-3">
        <input name="title" required placeholder="Що продаєте, напр. Гальмівні колодки Octavia A7" className={input} />
        <select name="car" className={input}>
          {brands.flatMap((b) => b.models.map((m) => <option key={b.slug + m.slug} value={`${b.slug}/${m.slug}`}>{b.name} {m.name}</option>))}
        </select>
        <select name="city" className={input}>{cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <input name="price" type="number" min="0" required placeholder="Ціна, ₴" className={input} />
        <input name="phone" required placeholder="Телефон" className={input} />
        <textarea name="description" rows={4} placeholder="Опис, стан, номер запчастини" className={input} />
        <button className="bg-[#168FE0] hover:bg-[#0f7cc7] text-white font-medium px-5 py-2.5 rounded-lg">Опублікувати</button>
      </form>
      <p className="text-sm text-[#64748B] mt-3">Безкоштовно, без комісій. Хочете в ТОП? Незабаром.</p>
    </div>
  );
}
