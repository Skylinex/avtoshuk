import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { withdrawOfferTx } from "@/lib/marketplace";
import { checkRateLimit, verifySameOrigin } from "@/lib/security";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; offerId: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const limitErr = checkRateLimit(req, "offer-withdraw", 20, 60_000);
  if (limitErr) return limitErr;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Потрібно увійти в акаунт." }, { status: 401 });
  }

  const { id, offerId } = await params;
  if (!id || !offerId || !/^[a-z0-9-]+$/i.test(id) || !/^[a-z0-9-]+$/i.test(offerId)) {
    return NextResponse.json({ ok: false, error: "Некоректний ідентифікатор." }, { status: 400 });
  }

  const result = await withdrawOfferTx(id, offerId, user.id);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.code });
  }

  return NextResponse.json({ ok: true, offerStatus: result.status });
}
