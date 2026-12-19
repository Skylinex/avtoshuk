import { NextResponse } from "next/server";
import { addOffer } from "@/lib/requests-store";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, verifySameOrigin } from "@/lib/security";

const ALLOWED_AVAILABILITY = new Set(["В наявності", "1–2 дні", "Під замовлення"]);

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "offers-post", 10, 60_000);
  if (limitErr) return limitErr;

  try {
    const { id } = await params;
    if (!id || id.length > 64 || !/^[a-z0-9-]+$/i.test(id)) {
      return NextResponse.json({ ok: false, error: "Некоректний ідентифікатор заявки." }, { status: 400 });
    }

    const body = await req.json();
    const supplierName = String(body?.supplierName ?? "").trim().slice(0, 80);
    const price = Number(body?.price);
    const contact = String(body?.contact ?? "").trim().slice(0, 120);
    const condition = body?.condition === "used" ? "used" : "new";
    const rawAvail = String(body?.availability ?? "В наявності").trim();
    const availability = ALLOWED_AVAILABILITY.has(rawAvail) ? rawAvail : "В наявності";
    const warranty = String(body?.warranty ?? "").trim().slice(0, 60);
    const delivery = String(body?.delivery ?? "Нова пошта").trim().slice(0, 60);
    const comment = String(body?.comment ?? "").trim().slice(0, 500);

    if (!supplierName || contact.length < 5 || !Number.isFinite(price) || price <= 0 || price > 5_000_000) {
      return NextResponse.json(
        { ok: false, error: "Вкажіть назву, коректну ціну (1–5 000 000 ₴) та контакт." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const offer = await addOffer(id, {
      supplierName,
      price: Math.round(price),
      condition,
      availability,
      warranty,
      delivery,
      comment,
      contact,
      supplierId: user?.id ?? null,
    });

    if (!offer) {
      return NextResponse.json({ ok: false, error: "Заявку не знайдено." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, offer }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка додавання пропозиції." }, { status: 400 });
  }
}
