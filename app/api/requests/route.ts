import { NextResponse } from "next/server";
import { createRequest, listRequests } from "@/lib/requests-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const requests = await listRequests();
  return NextResponse.json({ ok: true, requests });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const car = String(body?.car ?? "").trim();
    const part = String(body?.part ?? "").trim();
    const contact = String(body?.contact ?? "").trim();
    const city = String(body?.city ?? "Київ").trim();
    const vin = String(body?.vin ?? "").trim();

    if (!car || !part || !contact) {
      return NextResponse.json(
        { ok: false, error: "Заповніть авто, потрібну деталь і контакт." },
        { status: 400 }
      );
    }

    const created = await createRequest({ car, vin, part, city, contact });
    return NextResponse.json({ ok: true, request: created }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка створення заявки." }, { status: 500 });
  }
}
