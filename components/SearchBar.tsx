"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { brands, cities } from "@/lib/data";

const field = "bg-white/[0.06] border rounded-xl px-4 py-3 text-sm w-full outline-none focus:border-[#C6FF3D]/60";

export default function SearchBar() {
  const router = useRouter();
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [city, setCity] = useState("");
  const models = brands.find((b) => b.slug === brand)?.models ?? [];

  function go(e: React.FormEvent) {
    e.preventDefault();
    if (brand && model) router.push(`/zapchastyny/${brand}/${model}`);
    else if (brand) router.push(`/zapchastyny/${brand}`);
    else if (city) router.push(`/sto/${city}`);
    else router.push("/zapchastyny");
  }

  return (
    <form onSubmit={go} className="bg-white/[0.04] border rounded-3xl p-3 grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto] backdrop-blur">
      <select className={field} value={brand} onChange={(e) => { setBrand(e.target.value); setModel(""); }}>
        <option value="">Марка</option>
        {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
      </select>
      <select className={field} value={model} onChange={(e) => setModel(e.target.value)} disabled={!brand}>
        <option value="">Модель</option>
        {models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
      </select>
      <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
        <option value="">Місто</option>
        {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <button className="bg-[#C6FF3D] hover:bg-[#d8ff6e] text-black font-semibold rounded-xl px-8 py-3">Шукати</button>
    </form>
  );
}
