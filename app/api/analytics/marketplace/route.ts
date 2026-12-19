import { NextResponse } from "next/server";
import { getMarketplaceAnalytics } from "@/lib/marketplace";
import { checkRateLimit } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limitErr = checkRateLimit(req, "analytics-get", 30, 60_000);
  if (limitErr) return limitErr;

  const metrics = await getMarketplaceAnalytics();
  return NextResponse.json({ ok: true, metrics });
}
