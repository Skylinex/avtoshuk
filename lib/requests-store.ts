import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { ensureDbSchema, getPool, isDbConfigured as isDbConfiguredShared } from "@/lib/db";

export type OfferCondition = "new" | "used";

export type PartOffer = {
  id: string;
  requestId: string;
  supplierName: string;
  price: number;
  condition: OfferCondition;
  availability: string;
  comment: string;
  contact: string;
  supplierId?: string | null;
  createdAt: string;
};

export type PartRequest = {
  id: string;
  car: string;
  vin: string;
  part: string;
  city: string;
  contact: string;
  status: "open" | "closed";
  isDemo?: boolean;
  ownerId?: string | null;
  createdAt: string;
  offers: PartOffer[];
};

export type SupplierOfferView = PartOffer & {
  requestPart: string;
  requestCar: string;
  requestCity: string;
  requestStatus: "open" | "closed";
};

export const isDbConfigured = isDbConfiguredShared;

const FALLBACK_FILE = path.join(
  process.env.VERCEL ? "/tmp" : path.join(process.cwd(), "data"),
  "avtoshuk-requests.json"
);

const SEED_REQUESTS: PartRequest[] = [
  {
    id: "demo-octavia-a7",
    car: "Skoda Octavia A7 2016 1.6 TDI",
    vin: "TMBJG7NE7G0123456",
    part: "Передні гальмівні колодки + диски (комплект)",
    city: "Київ",
    contact: "@demo_driver_kyiv",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    offers: [
      {
        id: "off-1",
        requestId: "demo-octavia-a7",
        supplierName: "AutoParts Київ (приклад)",
        price: 3450,
        condition: "new",
        availability: "В наявності",
        comment: "TRW або Bosch, відправимо сьогодні Новою поштою або самовивіз.",
        contact: "@autoparts_demo",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
      },
      {
        id: "off-2",
        requestId: "demo-octavia-a7",
        supplierName: "VAG Garage (приклад)",
        price: 3180,
        condition: "new",
        availability: "1–2 дні",
        comment: "Ferodo Premiere + диски Zimmermann. Перевіримо по VIN перед відправкою.",
        contact: "+380 67 000 00 12",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      },
    ],
  },
  {
    id: "demo-passat-b6",
    car: "Volkswagen Passat B6 2008 2.0 TDI",
    vin: "",
    part: "Права передня фара (галоген, європейка)",
    city: "Львів",
    contact: "+380 50 000 00 21",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    offers: [
      {
        id: "off-3",
        requestId: "demo-passat-b6",
        supplierName: "Розборка VAG Захід (приклад)",
        price: 2600,
        condition: "used",
        availability: "В наявності",
        comment: "Оригінал Valeo з Європи, кріплення цілі, скло без тріщин. Фото скину в Telegram.",
        contact: "@vag_lviv_demo",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
      },
    ],
  },
  {
    id: "demo-megane-3",
    car: "Renault Megane 3 2012 1.5 dCi",
    vin: "",
    part: "Комплект ГРМ з помпою + ремінь генератора",
    city: "Дніпро",
    contact: "@demo_megane",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    offers: [],
  },
];

let seededCheckDone = false;

async function ensureSeeded() {
  await ensureDbSchema();
  if (seededCheckDone) return;
  const p = getPool();
  const countRes = await p.query("SELECT COUNT(*)::int AS cnt FROM part_requests");
  if (countRes.rows[0]?.cnt === 0) {
    for (const r of SEED_REQUESTS) {
      await p.query(
        `INSERT INTO part_requests (id, car, vin, part, city, contact, status, is_demo, owner_id, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
        [r.id, r.car, r.vin, r.part, r.city, r.contact, r.status, Boolean(r.isDemo), null, r.createdAt]
      );
      for (const o of r.offers) {
        await p.query(
          `INSERT INTO part_offers (id, request_id, supplier_name, price, condition, availability, comment, contact, supplier_id, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
          [o.id, o.requestId, o.supplierName, o.price, o.condition, o.availability, o.comment, o.contact, null, o.createdAt]
        );
      }
    }
  }
  seededCheckDone = true;
}

const memoryStore: { data: PartRequest[] | null } = { data: null };

async function readFallback(): Promise<PartRequest[]> {
  if (memoryStore.data) return memoryStore.data;
  try {
    const raw = await fs.readFile(FALLBACK_FILE, "utf8");
    const parsed = JSON.parse(raw) as PartRequest[];
    memoryStore.data = parsed;
    return parsed;
  } catch {
    const seeded = structuredClone(SEED_REQUESTS);
    memoryStore.data = seeded;
    await writeFallback(seeded);
    return seeded;
  }
}

async function writeFallback(list: PartRequest[]) {
  memoryStore.data = list;
  try {
    await fs.mkdir(path.dirname(FALLBACK_FILE), { recursive: true });
    await fs.writeFile(FALLBACK_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // ignore read-only FS errors
  }
}

const makeId = (prefix: string) => `${prefix}-${crypto.randomBytes(4).toString("hex")}`;

export async function listRequests(): Promise<PartRequest[]> {
  if (isDbConfigured()) {
    await ensureSeeded();
    const p = getPool();
    const reqs = await p.query(
      "SELECT id, car, vin, part, city, contact, status, is_demo, owner_id, created_at FROM part_requests ORDER BY created_at DESC LIMIT 100"
    );
    const offs = await p.query(
      "SELECT id, request_id, supplier_name, price, condition, availability, comment, contact, supplier_id, created_at FROM part_offers ORDER BY price ASC, created_at ASC"
    );
    const byReq = new Map<string, PartOffer[]>();
    for (const o of offs.rows) {
      const list = byReq.get(o.request_id) ?? [];
      list.push({
        id: o.id,
        requestId: o.request_id,
        supplierName: o.supplier_name,
        price: Number(o.price),
        condition: o.condition === "used" ? "used" : "new",
        availability: o.availability,
        comment: o.comment,
        contact: o.contact,
        supplierId: o.supplier_id ?? null,
        createdAt: new Date(o.created_at).toISOString(),
      });
      byReq.set(o.request_id, list);
    }
    return reqs.rows.map((r) => ({
      id: r.id,
      car: r.car,
      vin: r.vin,
      part: r.part,
      city: r.city,
      contact: r.contact,
      status: r.status === "closed" ? "closed" : "open",
      isDemo: Boolean(r.is_demo),
      ownerId: r.owner_id ?? null,
      createdAt: new Date(r.created_at).toISOString(),
      offers: byReq.get(r.id) ?? [],
    }));
  }

  const list = await readFallback();
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getRequestById(id: string): Promise<PartRequest | null> {
  const list = await listRequests();
  return list.find((r) => r.id === id) ?? null;
}

export async function listRequestsByOwner(ownerId: string): Promise<PartRequest[]> {
  const list = await listRequests();
  return list.filter((r) => r.ownerId === ownerId);
}

export async function listOffersBySupplier(supplierId: string): Promise<SupplierOfferView[]> {
  const list = await listRequests();
  const out: SupplierOfferView[] = [];
  for (const r of list) {
    for (const o of r.offers) {
      if (o.supplierId === supplierId) {
        out.push({
          ...o,
          requestPart: r.part,
          requestCar: r.car,
          requestCity: r.city,
          requestStatus: r.status,
        });
      }
    }
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRequest(input: {
  car: string;
  vin?: string;
  part: string;
  city: string;
  contact: string;
  ownerId?: string | null;
}): Promise<PartRequest> {
  const item: PartRequest = {
    id: makeId("req"),
    car: input.car.trim().slice(0, 120),
    vin: (input.vin ?? "").trim().toUpperCase().slice(0, 17),
    part: input.part.trim().slice(0, 300),
    city: input.city.trim().slice(0, 60),
    contact: input.contact.trim().slice(0, 120),
    status: "open",
    isDemo: false,
    ownerId: input.ownerId ?? null,
    createdAt: new Date().toISOString(),
    offers: [],
  };

  if (isDbConfigured()) {
    await ensureSeeded();
    await getPool().query(
      `INSERT INTO part_requests (id, car, vin, part, city, contact, status, is_demo, owner_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        item.id,
        item.car,
        item.vin,
        item.part,
        item.city,
        item.contact,
        item.status,
        false,
        item.ownerId,
        item.createdAt,
      ]
    );
    return item;
  }

  const list = await readFallback();
  await writeFallback([item, ...list]);
  return item;
}

export async function setRequestStatus(
  id: string,
  ownerId: string,
  status: "open" | "closed"
): Promise<boolean> {
  if (isDbConfigured()) {
    await ensureSeeded();
    const res = await getPool().query(
      "UPDATE part_requests SET status = $1 WHERE id = $2 AND owner_id = $3",
      [status, id, ownerId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  const list = await readFallback();
  let updated = false;
  const next = list.map((r) => {
    if (r.id === id && r.ownerId === ownerId) {
      updated = true;
      return { ...r, status };
    }
    return r;
  });
  if (updated) await writeFallback(next);
  return updated;
}

export async function addOffer(
  requestId: string,
  input: {
    supplierName: string;
    price: number;
    condition: OfferCondition;
    availability: string;
    comment: string;
    contact: string;
    supplierId?: string | null;
  }
): Promise<PartOffer | null> {
  const existing = await getRequestById(requestId);
  if (!existing) return null;

  const offer: PartOffer = {
    id: makeId("off"),
    requestId,
    supplierName: input.supplierName.trim().slice(0, 80),
    price: Math.max(0, Math.round(Number(input.price) || 0)),
    condition: input.condition === "used" ? "used" : "new",
    availability: input.availability.trim().slice(0, 60) || "В наявності",
    comment: input.comment.trim().slice(0, 500),
    contact: input.contact.trim().slice(0, 120),
    supplierId: input.supplierId ?? null,
    createdAt: new Date().toISOString(),
  };

  if (isDbConfigured()) {
    await ensureSeeded();
    await getPool().query(
      `INSERT INTO part_offers (id, request_id, supplier_name, price, condition, availability, comment, contact, supplier_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        offer.id,
        offer.requestId,
        offer.supplierName,
        offer.price,
        offer.condition,
        offer.availability,
        offer.comment,
        offer.contact,
        offer.supplierId,
        offer.createdAt,
      ]
    );
    return offer;
  }

  const list = await readFallback();
  const next = list.map((r) =>
    r.id === requestId ? { ...r, offers: [...r.offers, offer] } : r
  );
  await writeFallback(next);
  return offer;
}
