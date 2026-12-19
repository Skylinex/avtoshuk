"use client";
import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function RequestViewTracker({
  requestId,
  status,
  offersCount,
}: {
  requestId: string;
  status: string;
  offersCount: number;
}) {
  useEffect(() => {
    trackEvent("request_view", {
      request_id: requestId,
      status,
      offers_count: offersCount,
    });
  }, [requestId, status, offersCount]);

  return null;
}
