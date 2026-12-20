"use client";
import { useState } from "react";

export default function ShareButton({
  title,
  text,
  path,
  label = "Поширити",
}: {
  title: string;
  text: string;
  path?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  function getUrl() {
    if (typeof window === "undefined") return `https://avtoshuk.com${path || ""}`;
    return path ? `${window.location.origin}${path}` : window.location.href;
  }

  async function handleShare() {
    const url = getUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // user cancelled or unavailable — fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  const encodedUrl = encodeURIComponent(path ? `https://avtoshuk.com${path}` : "https://avtoshuk.com");
  const encodedText = encodeURIComponent(text);

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[10px] border border-[#E2E8F0] bg-white hover:border-[#168FE0] text-xs font-medium text-[#14263B] transition"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        {copied ? "Скопійовано ✓" : label}
      </button>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-[10px] border border-[#E2E8F0] bg-white hover:border-[#168FE0] text-xs font-medium text-[#168FE0] transition"
      >
        Telegram ↗
      </a>
    </div>
  );
}
