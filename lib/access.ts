import type { SafeUser } from "@/lib/auth";
import type { PartRequest } from "@/lib/requests-store";
import { maskContact } from "@/lib/subscription";

/**
 * Single source of truth for Автошук launch-readiness access control.
 *
 * Strategy: completely free marketplace during growth phase.
 * - Anonymous visitors: public request data only (masked contact, masked VIN).
 * - Authenticated supplier: free full access to contacts & VIN of requests.
 * - Authenticated request owner (buyer): full access to own request contact & VIN.
 * - Other buyers: NO access to other buyers' contacts or full VIN.
 * - Admin: full administrative access.
 * - Old subscription cookies alone NEVER grant access to anonymous callers.
 */

export function isAdminUser(user: SafeUser | null): boolean {
  return Boolean(user && user.role === "admin");
}

export function canViewRequestPrivateData(
  user: SafeUser | null,
  req: Pick<PartRequest, "ownerId">
): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "supplier") return true;
  if (req.ownerId && user.id === req.ownerId) return true;
  return false;
}

export function canCreateOffer(
  user: SafeUser | null,
  req: Pick<PartRequest, "status" | "isDemo" | "ownerId">
): { ok: true } | { ok: false; code: 401 | 403 | 409; error: string } {
  if (!user) {
    return {
      ok: false,
      code: 401,
      error: "Увійдіть або зареєструйтеся як продавець, щоб залишати пропозиції.",
    };
  }
  if (user.role !== "supplier" && user.role !== "admin") {
    return {
      ok: false,
      code: 403,
      error: "Публікувати пропозиції можуть лише зареєстровані продавці.",
    };
  }
  if (req.isDemo) {
    return {
      ok: false,
      code: 409,
      error: "Не можна залишати пропозиції на демонстраційну заявку.",
    };
  }
  if (req.status !== "open") {
    return {
      ok: false,
      code: 409,
      error: "Заявка вже закрита — нові пропозиції не приймаються.",
    };
  }
  if (req.ownerId && req.ownerId === user.id) {
    return {
      ok: false,
      code: 403,
      error: "Не можна залишати пропозицію на власну заявку.",
    };
  }
  return { ok: true };
}

export function maskVin(raw: string): string {
  const s = (raw || "").trim().toUpperCase();
  if (!s) return "";
  if (s.length <= 7) return "***";
  return `${s.slice(0, 3)}***${s.slice(-4)}`;
}

export type PublicPartRequest = PartRequest & {
  contactLocked: boolean;
  vinLocked: boolean;
};

/**
 * Returns a strictly sanitized copy of PartRequest safe for RSC payloads,
 * Client Components, and API JSON responses.
 */
export function serializeRequestForUser(
  req: PartRequest,
  user: SafeUser | null
): PublicPartRequest {
  const allowed = canViewRequestPrivateData(user, req);
  return {
    ...req,
    contact: allowed ? req.contact : maskContact(req.contact),
    vin: allowed ? req.vin : maskVin(req.vin),
    contactLocked: !allowed,
    vinLocked: !allowed && Boolean(req.vin),
  };
}
