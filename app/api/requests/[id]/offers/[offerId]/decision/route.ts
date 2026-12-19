import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { decideOfferTx } from "@/lib/marketplace";
import { checkRateLimit, verifySameOrigin } from "@/lib/security";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; offerId: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "offer-decision", 20, 60_000);
  if (limitErr) return limitErr;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Потрібно увійти в акаунт." }, { status: 401 });
  }

  try {
    const { id, offerId } = await params;
    if (!id || !offerId || !/^[a-z0-9-]+$/i.test(id) || !/^[a-z0-9-]+$/i.test(offerId)) {
      return NextResponse.json({ ok: false, error: "Некоректний ідентифікатор." }, { status: 400 });
    }

    const body = await req.json();
    const decision = body?.decision === "accept" ? "accept" : body?.decision === "reject" ? "reject" : null;
    if (!decision) {
      return NextResponse.json({ ok: false, error: "Оберіть дію: accept або reject." }, { status: 400 });
    }

    const result = await decideOfferTx(id, offerId, user.id, decision);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.code });
    }

    return NextResponse.json({
      ok: true,
      offerStatus: result.status,
      requestStatus: result.requestStatus,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Помилка обробки рішення." }, { status: 400 });
  }
}
