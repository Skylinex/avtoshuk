"use client";

export type AnalyticsEventName =
  | "hero_cta_click"
  | "request_form_start"
  | "request_form_submit"
  | "category_click"
  | "seller_cta_click"
  | "tool_click"
  | "request_view";

declare global {
  interface Window {
    gtag?: (command: "event", eventName: string, params?: Record<string, string | number>) => void;
  }
}

/**
 * Safe GA4 event helper. Never pass PII (VIN, phone, email, name, Telegram handle).
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  params?: Record<string, string | number>
) {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
  } catch {
    // Analytics must never break UX
  }
}
