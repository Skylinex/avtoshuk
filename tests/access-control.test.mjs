import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  canCreateOffer,
  canViewRequestPrivateData,
  isAdminUser,
  maskVin,
  serializeRequestForUser,
} from "../lib/access.ts";

const sampleRealRequest = {
  id: "req-test-1",
  car: "Skoda Octavia A7 2016",
  vin: "TMBJJ7NE0G0123456",
  part: "Передні гальмівні колодки",
  city: "Київ",
  contact: "+380 67 123 45 67",
  status: "open",
  isDemo: false,
  ownerId: "usr-buyer-1",
  createdAt: new Date().toISOString(),
  offers: [],
};

const sampleDemoRequest = {
  ...sampleRealRequest,
  id: "ex-skoda-brakes",
  isDemo: true,
  ownerId: null,
};

const sampleClosedRequest = {
  ...sampleRealRequest,
  id: "req-closed-1",
  status: "closed",
};

const buyerOwner = {
  id: "usr-buyer-1",
  email: "owner@example.com",
  role: "buyer",
  name: "Власник",
  phone: "+380 67 123 45 67",
  city: "Київ",
  isPro: false,
  createdAt: new Date().toISOString(),
};

const otherBuyer = {
  ...buyerOwner,
  id: "usr-buyer-2",
  email: "other@example.com",
  name: "Інший покупець",
};

const supplierUser = {
  ...buyerOwner,
  id: "usr-sup-1",
  email: "shop@example.com",
  role: "supplier",
  name: "АвтоМаг",
};

const adminUser = {
  ...buyerOwner,
  id: "usr-admin-1",
  email: "admin@example.com",
  role: "admin",
  name: "Адмін",
};

function read(rel) {
  return fs.readFileSync(path.join(process.cwd(), rel), "utf8");
}

// 1. Anonymous user does NOT see buyer contacts
test("1. Anonymous user cannot see raw buyer contact", () => {
  const dto = serializeRequestForUser(sampleRealRequest, null);
  assert.equal(dto.contactLocked, true);
  assert.notEqual(dto.contact, sampleRealRequest.contact);
  assert.ok(dto.contact.includes("***"));
});

// 2. Anonymous user does NOT see full VIN
test("2. Anonymous user cannot see full VIN", () => {
  const dto = serializeRequestForUser(sampleRealRequest, null);
  assert.equal(dto.vinLocked, true);
  assert.notEqual(dto.vin, sampleRealRequest.vin);
  assert.equal(dto.vin, maskVin(sampleRealRequest.vin));
  assert.equal(dto.vin, "TMB***3456");
});

// 3. Registered supplier sees contacts and full VIN for free
test("3. Registered supplier sees contacts and full VIN for free", () => {
  assert.equal(canViewRequestPrivateData(supplierUser, sampleRealRequest), true);
  const dto = serializeRequestForUser(sampleRealRequest, supplierUser);
  assert.equal(dto.contactLocked, false);
  assert.equal(dto.vinLocked, false);
  assert.equal(dto.contact, sampleRealRequest.contact);
  assert.equal(dto.vin, sampleRealRequest.vin);
});

// 4. Regular buyer cannot see contacts or full VIN of other buyers' requests
test("4. Other buyer cannot see contacts or full VIN of foreign request", () => {
  assert.equal(canViewRequestPrivateData(otherBuyer, sampleRealRequest), false);
  const dto = serializeRequestForUser(sampleRealRequest, otherBuyer);
  assert.equal(dto.contactLocked, true);
  assert.equal(dto.vinLocked, true);
  assert.notEqual(dto.contact, sampleRealRequest.contact);
  assert.notEqual(dto.vin, sampleRealRequest.vin);
});

// 5. Request owner sees own contact and full VIN
test("5. Request owner sees own contact and full VIN", () => {
  assert.equal(canViewRequestPrivateData(buyerOwner, sampleRealRequest), true);
  const dto = serializeRequestForUser(sampleRealRequest, buyerOwner);
  assert.equal(dto.contactLocked, false);
  assert.equal(dto.vinLocked, false);
  assert.equal(dto.contact, sampleRealRequest.contact);
  assert.equal(dto.vin, sampleRealRequest.vin);
});

// 6. Unauthenticated user & buyer cannot create offers
test("6. Unauthenticated user and buyer cannot create offers", () => {
  const anon = canCreateOffer(null, sampleRealRequest);
  assert.equal(anon.ok, false);
  assert.equal(anon.code, 401);

  const buyer = canCreateOffer(otherBuyer, sampleRealRequest);
  assert.equal(buyer.ok, false);
  assert.equal(buyer.code, 403);
});

// 7. Authenticated supplier can create offers on open real request (and not own request)
test("7. Supplier can create offers on open real request, but not on own request", () => {
  const ok = canCreateOffer(supplierUser, sampleRealRequest);
  assert.equal(ok.ok, true);

  const ownReq = { ...sampleRealRequest, ownerId: supplierUser.id };
  const selfOffer = canCreateOffer(supplierUser, ownReq);
  assert.equal(selfOffer.ok, false);
  assert.equal(selfOffer.code, 403);
});

// 8. Cannot create offers on demo or closed requests
test("8. Cannot create offers on demo or closed requests", () => {
  const demo = canCreateOffer(supplierUser, sampleDemoRequest);
  assert.equal(demo.ok, false);
  assert.equal(demo.code, 409);

  const closed = canCreateOffer(supplierUser, sampleClosedRequest);
  assert.equal(closed.ok, false);
  assert.equal(closed.code, 409);
});

// 9. Admin rights are strictly gated to role === 'admin'
test("9. Admin rights are protected", () => {
  assert.equal(isAdminUser(null), false);
  assert.equal(isAdminUser(buyerOwner), false);
  assert.equal(isAdminUser(supplierUser), false);
  assert.equal(isAdminUser(adminUser), true);
  assert.equal(canViewRequestPrivateData(adminUser, sampleRealRequest), true);
});

// 10. Free supplier access ignores legacy PRO_GATE_ENABLED setting
test("10. Free supplier access works even when PRO_GATE_ENABLED=true", () => {
  const prev = process.env.PRO_GATE_ENABLED;
  process.env.PRO_GATE_ENABLED = "true";
  try {
    const anonDto = serializeRequestForUser(sampleRealRequest, null);
    assert.equal(anonDto.contactLocked, true);
    assert.equal(anonDto.vinLocked, true);

    const supDto = serializeRequestForUser(sampleRealRequest, supplierUser);
    assert.equal(supDto.contactLocked, false);
    assert.equal(supDto.vinLocked, false);
    assert.equal(canCreateOffer(supplierUser, sampleRealRequest).ok, true);
  } finally {
    if (prev === undefined) delete process.env.PRO_GATE_ENABLED;
    else process.env.PRO_GATE_ENABLED = prev;
  }
});

// 11. Registration route strictly forbids self-assigning admin role
test("11. Register API cannot create admin accounts", () => {
  const registerCode = read("app/api/auth/register/route.ts");
  assert.match(registerCode, /role\s*=\s*body\?\.role\s*===\s*"supplier"\s*\?\s*"supplier"\s*:\s*"buyer"/);

  const authCode = read("lib/auth.ts");
  assert.match(authCode, /role:\s*input\.role\s*===\s*"supplier"\s*\?\s*"supplier"\s*:\s*"buyer"/);
});

// 12. Offer creation binds supplierName, contact, and supplierId strictly to session profile
test("12. POST /api/requests/[id]/offers binds supplierName & contact to session user", () => {
  const offersRoute = read("app/api/requests/[id]/offers/route.ts");
  assert.ok(!offersRoute.includes("body?.supplierName"), "Must not accept spoofed supplierName from body");
  assert.ok(!offersRoute.includes("body?.contact"), "Must not accept spoofed contact from body");
  assert.ok(offersRoute.includes("supplierId: user.id"));
  assert.ok(offersRoute.includes("canCreateOffer(user, existingReq)"));
});

// 13. API and SSR pages always sanitize via serializeRequestForUser
test("13. /api/requests, /zayavky, and /zayavky/[id] use serializeRequestForUser without PRO cookie bypass", () => {
  for (const file of [
    "app/api/requests/route.ts",
    "app/zayavky/page.tsx",
    "app/zayavky/[id]/page.tsx",
  ]) {
    const code = read(file);
    assert.ok(code.includes("serializeRequestForUser"), `${file} must use serializeRequestForUser`);
    assert.ok(!code.includes("hasActiveSubscription"), `${file} must not bypass auth via old subscription cookie`);
    assert.ok(!code.includes("PRO_GATE_ENABLED"), `${file} must not branch on PRO_GATE_ENABLED`);
  }
});
