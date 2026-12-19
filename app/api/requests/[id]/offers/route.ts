import { NextResponse } from "next/server";
import { addOffer } from "@/lib/requests-store";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const supplierName = String(body?.supplierName ?? "").trim();
    const price = Number(body?.price);
    const contact = String(body?.contact ?? "").trim();
    const condition = body?.condition === "used" ? "used" : "new";
    const availability = String(body?.availability ?? "В наявності").trim();
    const comment = String(body?.comment ?? "").trim();

    if (!supplierName || !contact || !(price > 0)) {
      return NextResponse.json(
        { ok: false, error: "Вкажіть назву, ціну (більше 0 ₴) та ваш контакт." },
        { status: 400 }
      );
    }

    const offer = await addOffer(id, {
      supplierName,
      price,
      condition,
      availability,
      comment,
      contact,
    });

    if (!offer) {
      return NextResponse.json({ ok: false, error: "Заявку не знайдено." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, offer }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка додавання пропозиції." }, { status: 500 });
  }
}
