import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { Pool } from "pg";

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
  createdAt: string;
  offers: PartOffer[];
};

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const isDbConfigured = () => Boolean(DB_URL);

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
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    offers: [],
  },
];

let pool: Pool | null = null;
let schemaReady = false;

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: DB_URL,
      ssl: DB_URL.includes("localhost") || DB_URL.includes("127.0.0.1") ? undefined : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

async function ensureSchema() {
  if (schemaReady) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS part_requests (
      id TEXT PRIMARY KEY,
      car TEXT NOT NULL,
      vin TEXT NOT NULL DEFAULT '',
      part TEXT NOT NULL,
      city TEXT NOT NULL,
      contact TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      is_demo BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS part_offers (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES part_requests(id) ON DELETE CASCADE,
      supplier_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      condition TEXT NOT NULL DEFAULT 'new',
      availability TEXT NOT NULL DEFAULT 'В наявності',
      comment TEXT NOT NULL DEFAULT '',
      contact TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  const countRes = await p.query("SELECT COUNT(*)::int AS cnt FROM part_requests");
  if (countRes.rows[0]?.cnt === 0) {
    for (const r of SEED_REQUESTS) {
      await p.query(
        `INSERT INTO part_requests (id, car, vin, part, city, contact, status, is_demo, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
        [r.id, r.car, r.vin, r.part, r.city, r.contact, r.status, Boolean(r.isDemo), r.createdAt]
      );
      for (const o of r.offers) {
        await p.query(
          `INSERT INTO part_offers (id, request_id, supplier_name, price, condition, availability, comment, contact, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
          [o.id, o.requestId, o.supplierName, o.price, o.condition, o.availability, o.comment, o.contact, o.createdAt]
        );
      }
    }
  }
  schemaReady = true;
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
    // ignore read-only FS errors; in-memory copy still works
  }
}

const makeId = (prefix: string) => `${prefix}-${crypto.randomBytes(4).toString("hex")}`;

export async function listRequests(): Promise<PartRequest[]> {
  if (isDbConfigured()) {
    await ensureSchema();
    const p = getPool();
    const reqs = await p.query(
      "SELECT id, car, vin, part, city, contact, status, is_demo, created_at FROM part_requests ORDER BY created_at DESC LIMIT 100"
    );
    const offs = await p.query(
      "SELECT id, request_id, supplier_name, price, condition, availability, comment, contact, created_at FROM part_offers ORDER BY price ASC, created_at ASC"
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

export async function createRequest(input: {
  car: string;
  vin?: string;
  part: string;
  city: string;
  contact: string;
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
    createdAt: new Date().toISOString(),
    offers: [],
  };

  if (isDbConfigured()) {
    await ensureSchema();
    await getPool().query(
      `INSERT INTO part_requests (id, car, vin, part, city, contact, status, is_demo, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [item.id, item.car, item.vin, item.part, item.city, item.contact, item.status, false, item.createdAt]
    );
    return item;
  }

  const list = await readFallback();
  const next = [item, ...list];
  await writeFallback(next);
  return item;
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
    createdAt: new Date().toISOString(),
  };

  if (isDbConfigured()) {
    await ensureSchema();
    await getPool().query(
      `INSERT INTO part_offers (id, request_id, supplier_name, price, condition, availability, comment, contact, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        offer.id,
        offer.requestId,
        offer.supplierName,
        offer.price,
        offer.condition,
        offer.availability,
        offer.comment,
        offer.contact,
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
