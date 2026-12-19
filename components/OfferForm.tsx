"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const field =
  "w-full bg-[#F5F7FA] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#168FE0]/70 transition";

const TEMPLATES = [
  { label: "Є в наявності, нова", condition: "new" as const, availability: "В наявності", text: "Є в наявності нова деталь. Перед відправкою перевіримо сумісність по VIN." },
  { label: "Оригінал б/у", condition: "used" as const, availability: "В наявності", text: "Є оригінал б/у з Європи, кріплення цілі. Можемо надіслати детальні фото." },
  { label: "Можемо замовити", condition: "new" as const, availability: "1–2 дні", text: "Привеземо під замовлення за 1–2 дні, підберемо кілька брендів за бюджетом." },
  { label: "Потрібен VIN / фото", condition: "new" as const, availability: "Під замовлення", text: "Для точної ціни та перевірки сумісності надішліть, будь ласка, VIN або фото старої деталі." },
];

export default function OfferForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [supplierName, setSupplierName] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<"new" | "used">("new");
  const [availability, setAvailability] = useState("В наявності");
  const [warranty, setWarranty] = useState("14 днів на перевірку");
  const [delivery, setDelivery] = useState("Нова пошта");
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
          warranty,
          delivery,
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
    <form onSubmit={submit} className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
      <div>
        <h3 className="text-lg font-bold">Запропонувати ціну (для продавців)</h3>
        <p className="text-xs text-[#64748B] mt-0.5">
          Вкажіть ціну, стан, гарантію та доставку — покупець бачить усі умови прозоро.
        </p>
      </div>

      {/* Quick templates from ChatGPT roadmap */}
      <div className="flex flex-wrap gap-1.5">
        {TEMPLATES.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => {
              setCondition(t.condition);
              setAvailability(t.availability);
              setComment(t.text);
            }}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#F5F7FA] hover:bg-[#E2E8F0] text-[#334155] border border-[#E2E8F0] transition"
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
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

      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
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
          <option value="Під замовлення">Під замовлення</option>
        </select>
        <input
          value={warranty}
          onChange={(e) => setWarranty(e.target.value)}
          placeholder="Гарантія (напр. 14 днів)"
          className={field}
        />
        <select
          value={delivery}
          onChange={(e) => setDelivery(e.target.value)}
          className={field}
        >
          <option value="Нова пошта">Нова пошта</option>
          <option value="Укрпошта / Meest">Укрпошта / Meest</option>
          <option value="Самовивіз">Самовивіз</option>
          <option value="Нова пошта / Самовивіз">Нова пошта / Самовивіз</option>
        </select>
      </div>

      <textarea
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Бренд, стан, чи перевірили по VIN, умови оплати при отриманні..."
        className={field}
      />

      <div className="grid gap-2.5 md:grid-cols-[1fr_auto]">
        <input
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Ваш телефон або @telegram"
          className={field}
        />
        <button
          disabled={status === "sending"}
          className="bg-[#168FE0] hover:bg-[#0f7cc7] disabled:opacity-60 text-white text-sm font-semibold rounded-xl px-6 py-2.5 whitespace-nowrap transition"
        >
          {status === "sending" ? "Додаємо…" : "Опублікувати пропозицію"}
        </button>
      </div>

      {status === "error" && <p className="text-xs text-[#EF4444]">{err}</p>}
    </form>
  );
}
