"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const field =
  "w-full bg-white/[0.06] border rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C6FF3D]/70 transition";

export default function OfferForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [supplierName, setSupplierName] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<"new" | "used">("new");
  const [availability, setAvailability] = useState("В наявності");
  const [comment, setComment] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErr("");
    try {
      const res = await fetch(`/api/requests/${requestId}/offers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName,
          price: Number(price),
          condition,
          availability,
          comment,
          contact,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка відправки");
      setSupplierName("");
      setPrice("");
      setComment("");
      setContact("");
      setStatus("idle");
      router.refresh();
    } catch (e2) {
      setStatus("error");
      setErr(e2 instanceof Error ? e2.message : "Помилка відправки");
    }
  }

  return (
    <form onSubmit={submit} className="bg-white/[0.04] border rounded-3xl p-6 space-y-3">
      <h3 className="text-lg font-bold">Запропонувати ціну (для постачальників)</h3>
      <p className="text-xs text-zinc-400">
        Ваш коментар одразу зʼявиться під заявкою й водій побачить ціну та контакт.
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        <input
          required
          value={supplierName}
          onChange={(e) => setSupplierName(e.target.value)}
          placeholder="Назва магазину / розборки або ім'я"
          className={field}
        />
        <input
          required
          type="number"
          min="1"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Ваша ціна, ₴"
          className={field}
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value === "used" ? "used" : "new")}
          className={field}
        >
          <option value="new">Нова запчастина</option>
          <option value="used">Б/у (з розборки)</option>
        </select>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className={field}
        >
          <option value="В наявності">В наявності</option>
          <option value="1–2 дні">Доставка 1–2 дні</option>
          <option value="Під замовлення">Під замовлення (3–7 днів)</option>
        </select>
      </div>

      <textarea
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Бренд, стан, чи перевірили по VIN, умови доставки..."
        className={field}
      />

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Ваш телефон або @telegram"
          className={field}
        />
        <button
          disabled={status === "sending"}
          className="bg-[#C6FF3D] hover:bg-[#d8ff6e] disabled:opacity-60 text-black font-semibold rounded-xl px-7 py-3 whitespace-nowrap transition"
        >
          {status === "sending" ? "Додаємо…" : "Опублікувати ціну"}
        </button>
      </div>

      {status === "error" && <p className="text-xs text-red-400">{err}</p>}
    </form>
  );
}
