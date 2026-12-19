import { NextResponse } from "next/server";
import { createRequest, listRequests } from "@/lib/requests-store";
import { hasActiveSubscription, isPaywallEnabled, maskContact } from "@/lib/subscription";
import { checkRateLimit, sanitizeVin, verifySameOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limitErr = checkRateLimit(req, "requests-get", 60, 60_000);
  if (limitErr) return limitErr;

  const paywall = isPaywallEnabled();
  const isPro = !paywall || (await hasActiveSubscription());
  const raw = await listRequests();
  const requests = raw.map((r) => ({
    ...r,
    contact: isPro ? r.contact : maskContact(r.contact),
    contactLocked: !isPro,
  }));
  return NextResponse.json({ ok: true, freeMode: !paywall, isPro, requests });
}

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "requests-post", 8, 60_000);
  if (limitErr) return limitErr;

  try {
    const body = await req.json();
    const car = String(body?.car ?? "").trim().slice(0, 120);
    const part = String(body?.part ?? "").trim().slice(0, 300);
    const contact = String(body?.contact ?? "").trim().slice(0, 120);
    const city = String(body?.city ?? "Київ").trim().slice(0, 60);
    const vin = sanitizeVin(body?.vin);

    if (!car || !part || contact.length < 5) {
      return NextResponse.json(
        { ok: false, error: "Заповніть авто, потрібну деталь і коректний контакт." },
        { status: 400 }
      );
    }

    const created = await createRequest({ car, vin, part, city, contact });
    return NextResponse.json(
      { ok: true, request: { ...created, contact: maskContact(created.contact), contactLocked: true } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка створення заявки." }, { status: 400 });
  }
}
