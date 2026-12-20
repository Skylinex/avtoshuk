"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cities } from "@/lib/data";

const field =
  "w-full bg-[#F5F7FA] border rounded-xl px-4 py-3 text-sm outline-none focus:border-[#168FE0]/70 transition";

export default function AuthForm({ initialMode = "login", initialRole = "buyer" }: { initialMode?: "login" | "register"; initialRole?: "buyer" | "supplier" }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [role, setRole] = useState<"buyer" | "supplier">(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Київ");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { email, password, role, name, phone, city };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Помилка автентифікації");
      router.push(data.redirectTo || (role === "supplier" ? "/supplier" : "/cabinet"));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white border rounded-3xl p-6 space-y-5">
      <div className="grid grid-cols-2 bg-[#F5F7FA] p-1 rounded-2xl text-sm">
        <button
          type="button"
          onClick={() => { setMode("login"); setError(""); }}
          className={`py-2.5 rounded-xl font-semibold transition ${
            mode === "login" ? "bg-[#168FE0] text-white" : "text-[#64748B] hover:text-[#101C2C]"
          }`}
        >
          Вхід
        </button>
        <button
          type="button"
          onClick={() => { setMode("register"); setError(""); }}
          className={`py-2.5 rounded-xl font-semibold transition ${
            mode === "register" ? "bg-[#168FE0] text-white" : "text-[#64748B] hover:text-[#101C2C]"
          }`}
        >
          Реєстрація
        </button>
      </div>

      <form onSubmit={submit} className="space-y-3">
        {mode === "register" && (
          <>
            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <button
                type="button"
                onClick={() => setRole("buyer")}
                className={`p-3 rounded-2xl border text-left transition ${
                  role === "buyer"
                    ? "border-[#168FE0] bg-[#168FE0]/10 text-[#101C2C]"
                    : "border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#101C2C] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="font-semibold">🚗 Я клієнт</div>
                <div className="text-[11px] opacity-80 mt-0.5">Шукаю запчастини</div>
              </button>
              <button
                type="button"
                onClick={() => setRole("supplier")}
                className={`p-3 rounded-2xl border text-left transition ${
                  role === "supplier"
                    ? "border-[#168FE0] bg-[#168FE0]/10 text-[#101C2C]"
                    : "border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#101C2C] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="font-semibold">🏢 Я постачальник</div>
                <div className="text-[11px] opacity-80 mt-0.5">Продаю / маю СТО</div>
              </button>
            </div>

            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === "supplier" ? "Назва магазину або розборки" : "Ваше ім'я"}
              className={field}
            />
            <div className="grid gap-3 sm:grid-cols-[1.35fr_1fr]">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Телефон або @telegram"
                className={field}
              />
              <select value={city} onChange={(e) => setCity(e.target.value)} className={field}>
                {cities.map((c) => (
                  <option key={c.slug} value={c.name}>{c.name}</option>
                ))}
                <option value="Інше місто">Інше місто</option>
              </select>
            </div>
          </>
        )}

        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          autoComplete="email"
          className={field}
        />
        <input
          required
          type="password"
          minLength={mode === "register" ? 8 : 1}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "register" ? "Пароль (мін. 8 символів)" : "Пароль"}
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          className={field}
        />

        {error && <p className="text-xs text-[#EF4444]">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-[#168FE0] hover:bg-[#0f7cc7] disabled:opacity-60 text-white font-semibold rounded-xl py-3 transition"
        >
          {loading
            ? "Зачекайте…"
            : mode === "login"
            ? "Увійти в кабінет"
            : role === "supplier"
            ? "Створити кабінет постачальника"
            : "Створити кабінет клієнта"}
        </button>
      </form>
    </div>
  );
}
