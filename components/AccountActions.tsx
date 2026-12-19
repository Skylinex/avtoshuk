"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="text-xs border rounded-xl px-4 py-2 text-[#334155] hover:bg-[#F1F5F9] transition"
    >
      {loading ? "Вихід…" : "Вийти"}
    </button>
  );
}

export function ToggleRequestStatus({
  requestId,
  status,
}: {
  requestId: string;
  status: "open" | "closed";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const next = status === "open" ? "closed" : "open";
    await fetch(`/api/requests/${requestId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className="text-xs px-3 py-1.5 rounded-lg border hover:bg-[#F1F5F9] transition whitespace-nowrap"
    >
      {loading ? "…" : status === "open" ? "Закрити заявку" : "Відкрити знову"}
    </button>
  );
}
