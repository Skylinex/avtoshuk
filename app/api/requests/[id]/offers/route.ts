import { NextResponse } from "next/server";
import { addOffer, getRequestById } from "@/lib/requests-store";
import { createNotification, recordRequestEvent } from "@/lib/marketplace";
import { canCreateOffer } from "@/lib/access";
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

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Увійдіть або зареєструйтеся як продавець, щоб залишати пропозиції." },
        { status: 401 }
      );
    }

    const existingReq = await getRequestById(id);
    if (!existingReq) {
      return NextResponse.json({ ok: false, error: "Заявку не знайдено." }, { status: 404 });
    }

    const access = canCreateOffer(user, existingReq);
    if (!access.ok) {
      return NextResponse.json({ ok: false, error: access.error }, { status: access.code });
    }

    const body = await req.json();
    // Always bind supplier identity and contact to the authenticated session profile
    const supplierName = user.name.trim().slice(0, 80);
    const contact = (user.phone.trim() || user.email.trim()).slice(0, 120);
    const price = Number(body?.price);
    const condition = body?.condition === "used" ? "used" : "new";
    const rawAvail = String(body?.availability ?? "В наявності").trim();
    const availability = ALLOWED_AVAILABILITY.has(rawAvail) ? rawAvail : "В наявності";
    const warranty = String(body?.warranty ?? "").trim().slice(0, 60);
    const delivery = String(body?.delivery ?? "Нова пошта").trim().slice(0, 60);
    const comment = String(body?.comment ?? "").trim().slice(0, 500);

    if (!supplierName || contact.length < 5 || !Number.isFinite(price) || price <= 0 || price > 5_000_000) {
      return NextResponse.json(
        { ok: false, error: "Вкажіть коректну ціну (1–5 000 000 ₴). Імʼя й контакт беруться з вашого профілю." },
        { status: 400 }
      );
    }

    const offer = await addOffer(id, {
      supplierName,
      price: Math.round(price),
      condition,
      availability,
      warranty,
      delivery,
      comment,
      contact,
      supplierId: user.id, // always taken from authenticated session
    });

    if (!offer) {
      return NextResponse.json({ ok: false, error: "Заявку не знайдено." }, { status: 404 });
    }

    await recordRequestEvent({
      requestId: id,
      actorId: user.id,
      eventType: "offer_created",
      summary: `Нова пропозиція від ${offer.supplierName}: ${offer.price.toLocaleString("uk-UA")} ₴ (${offer.condition === "used" ? "б/у" : "нова"}).`,
    });

    if (existingReq.ownerId && existingReq.ownerId !== user.id) {
      await createNotification({
        userId: existingReq.ownerId,
        kind: "new_offer",
        title: `Нова пропозиція: ${offer.price.toLocaleString("uk-UA")} ₴`,
        body: `${offer.supplierName} відповів на вашу заявку «${existingReq.part}».`,
        href: `/zayavky/${id}`,
        dedupeKey: `new_offer:${offer.id}`,
      });
    }

    return NextResponse.json({ ok: true, offer }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка додавання пропозиції." }, { status: 400 });
  }
}
