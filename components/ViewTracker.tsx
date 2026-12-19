"use client";
import { useEffect, useState } from "react";

export default function ViewTracker({ slug, initialViews }: { slug: string; initialViews: number }) {
  const [views, setViews] = useState(initialViews);

  useEffect(() => {
    const key = `avtoshuk_viewed_${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // ignore storage restrictions
    }

    fetch("/api/blog/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && typeof data.views === "number") {
          setViews(data.views);
        }
      })
      .catch(() => {
        // fail silently
      });
  }, [slug]);

  return (
    <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
      👁 {views.toLocaleString("uk-UA")} переглядів
    </span>
  );
}
