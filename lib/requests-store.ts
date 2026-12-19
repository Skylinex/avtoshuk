import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { ensureDbSchema, getPool, isDbConfigured as isDbConfiguredShared } from "@/lib/db";

export type OfferCondition = "new" | "used";
export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export type PartOffer = {
  id: string;
  requestId: string;
  supplierName: string;
  price: number;
  condition: OfferCondition;
  availability: string;
  warranty?: string;
  delivery?: string;
  comment: string;
  contact: string;
  supplierId?: string | null;
  status?: OfferStatus;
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
  conditionPref?: string;
  budget?: string;
  deliveryPref?: string;
  acceptedOfferId?: string | null;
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

const OLD_DEMO_IDS = ["demo-octavia-a7", "demo-passat-b6", "demo-megane-3"];

const SEED_REQUESTS: PartRequest[] = [
  {
    id: "ex-skoda-brakes",
    car: "Skoda Octavia A7 2016 1.6 TDI",
    vin: "",
    part: "Комплект передніх гальмівних колодок + диски",
    city: "Київ",
    contact: "@example_driver_1",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
    offers: [
      {
        id: "ex-off-1",
        requestId: "ex-skoda-brakes",
        supplierName: "Магазин (приклад)",
        price: 3650,
        condition: "new",
        availability: "В наявності",
        comment: "TRW або Bosch, нові в упаковці. Перевіримо сумісність по VIN перед відправкою.",
        contact: "@example_shop_1",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      },
      {
        id: "ex-off-2",
        requestId: "ex-skoda-brakes",
        supplierName: "СТО-Партнер (приклад)",
        price: 3390,
        condition: "new",
        availability: "1–2 дні",
        comment: "Ferodo + Zimmermann, відправка Новою поштою або самовивіз.",
        contact: "+380 00 000 00 02",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
      },
    ],
  },
  {
    id: "ex-renault-timing",
    car: "Renault Megane 3 2012 1.5 dCi",
    vin: "",
    part: "Комплект ременя ГРМ з помпою та роликами",
    city: "Львів",
    contact: "@example_driver_2",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    offers: [
      {
        id: "ex-off-3",
        requestId: "ex-renault-timing",
        supplierName: "АвтоДеталь (приклад)",
        price: 4150,
        condition: "new",
        availability: "В наявності",
        comment: "Gates або Continental (ContiTech), повний комплект із помпою.",
        contact: "+380 00 000 00 03",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
      },
      {
        id: "ex-off-4",
        requestId: "ex-renault-timing",
        supplierName: "Renault Сервіс (приклад)",
        price: 3980,
        condition: "new",
        availability: "1–2 дні",
        comment: "Оригінал Renault або INA, гарантія 12 міс. за умови встановлення на СТО.",
        contact: "@example_shop_2",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
    ],
  },
  {
    id: "ex-vw-headlight",
    car: "Volkswagen Passat B7 2013 2.0 TDI",
    vin: "",
    part: "Права передня фара (галоген, європейка)",
    city: "Дніпро",
    contact: "@example_driver_3",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    offers: [
      {
        id: "ex-off-5",
        requestId: "ex-vw-headlight",
        supplierName: "Розборка VAG (приклад)",
        price: 4200,
        condition: "used",
        availability: "В наявності",
        comment: "Оригінал Valeo з Європи, кріплення цілі, скло прозоре. Дамо 14 днів на перевірку.",
        contact: "@example_razborka_1",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      },
    ],
  },
  {
    id: "ex-toyota-battery",
    car: "Toyota RAV4 2015 2.0 бензин",
    vin: "",
    part: "Акумулятор 60–65 Ah (азійський корпус)",
    city: "Одеса",
    contact: "+380 00 000 00 04",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
    offers: [
      {
        id: "ex-off-6",
        requestId: "ex-toyota-battery",
        supplierName: "АКБ Центр (приклад)",
        price: 3400,
        condition: "new",
        availability: "В наявності",
        comment: "Exide Premium або Varta Blue Dynamic, свіжа дата виробництва, гарантія 2 роки.",
        contact: "+380 00 000 00 06",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
      },
    ],
  },
  {
    id: "ex-hyundai-shocks",
    car: "Hyundai Tucson 2016 2.0 CRDi",
    vin: "",
    part: "Пара задніх амортизаторів + пильники/відбійники",
    city: "Харків",
    contact: "@example_driver_5",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 290).toISOString(),
    offers: [],
  },
  {
    id: "ex-ford-oil-kit",
    car: "Ford Focus 3 2014 1.6 бензин",
    vin: "",
    part: "Комплект для ТО: олива 5W-30 (5 л) + 4 фільтри",
    city: "Вінниця",
    contact: "@example_driver_6",
    status: "closed",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    offers: [
      {
        id: "ex-off-7",
        requestId: "ex-ford-oil-kit",
        supplierName: "Оливи & Фільтри (приклад)",
        price: 2290,
        condition: "new",
        availability: "В наявності",
        comment: "Олива з допуском Ford + фільтри MANN / Mahle (масляний, повітряний, салонний).",
        contact: "@example_shop_3",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 380).toISOString(),
      },
      {
        id: "ex-off-8",
        requestId: "ex-ford-oil-kit",
        supplierName: "АвтоСклад (приклад)",
        price: 2150,
        condition: "new",
        availability: "В наявності",
        comment: "Зібрали комплект під ваш двигун, відправка в день замовлення.",
        contact: "+380 00 000 00 08",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 350).toISOString(),
      },
    ],
  },
  {
    id: "ex-bmw-thermostat",
    car: "BMW 3 Series E90 2009 2.0d",
    vin: "",
    part: "Основний термостат + антифриз (помилка P0128)",
    city: "Полтава",
    contact: "@example_driver_7",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 510).toISOString(),
    offers: [
      {
        id: "ex-off-9",
        requestId: "ex-bmw-thermostat",
        supplierName: "Bimmer Parts (приклад)",
        price: 1850,
        condition: "new",
        availability: "В наявності",
        comment: "Mahle / Behr — те саме, що йде в оригіналі, плюс концентрат G11.",
        contact: "@example_bmw_1",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 440).toISOString(),
      },
    ],
  },
  {
    id: "ex-opel-clutch",
    car: "Opel Astra J 2011 1.7 CDTI",
    vin: "",
    part: "Комплект зчеплення (диск, корзина, вижимний)",
    city: "Запоріжжя",
    contact: "+380 00 000 00 09",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 640).toISOString(),
    offers: [],
  },
  {
    id: "ex-nissan-plugs",
    car: "Nissan Qashqai 2013 2.0 бензин",
    vin: "",
    part: "Комплект іридієвих свічок запалювання (4 шт.)",
    city: "Івано-Франківськ",
    contact: "@example_driver_9",
    status: "closed",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 900).toISOString(),
    offers: [
      {
        id: "ex-off-10",
        requestId: "ex-nissan-plugs",
        supplierName: "Japan Auto (приклад)",
        price: 1680,
        condition: "new",
        availability: "В наявності",
        comment: "NGK або Denso Iridium, оригінал — перевірені за каталогом Nissan.",
        contact: "@example_japan_1",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 840).toISOString(),
      },
    ],
  },
  {
    id: "ex-mazda-alternator",
    car: "Mazda CX-5 2016 2.5 SkyActiv",
    vin: "",
    part: "Генератор або реле-регулятор (б/у чи новий)",
    city: "Рівне",
    contact: "@example_driver_10",
    status: "open",
    isDemo: true,
    ownerId: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 1120).toISOString(),
    offers: [
      {
        id: "ex-off-11",
        requestId: "ex-mazda-alternator",
        supplierName: "Автоелектрика (приклад)",
        price: 4800,
        condition: "used",
        availability: "1–2 дні",
        comment: "Відновлений оригінал після стенду, замінені підшипники та щітки.",
        contact: "+380 00 000 00 11",
        supplierId: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 990).toISOString(),
      },
    ],
  },
];

let seededCheckDone = false;

async function ensureSeeded() {
  await ensureDbSchema();
  if (seededCheckDone) return;
  const p = getPool();
  // Remove legacy demo entries
  await p.query("DELETE FROM part_requests WHERE id = ANY($1::text[])", [OLD_DEMO_IDS]);
  // Ensure clearly marked example entries exist without touching real user rows
  for (const r of SEED_REQUESTS) {
    await p.query(
      `INSERT INTO part_requests (id, car, vin, part, city, contact, status, is_demo, owner_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
      [r.id, r.car, r.vin, r.part, r.city, r.contact, r.status, true, null, r.createdAt]
    );
    for (const o of r.offers) {
      await p.query(
        `INSERT INTO part_offers (id, request_id, supplier_name, price, condition, availability, comment, contact, supplier_id, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
        [o.id, o.requestId, o.supplierName, o.price, o.condition, o.availability, o.comment, o.contact, null, o.createdAt]
      );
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
      "SELECT id, car, vin, part, city, contact, status, is_demo, owner_id, condition_pref, budget, delivery_pref, accepted_offer_id, created_at FROM part_requests ORDER BY created_at DESC LIMIT 100"
    );
    const offs = await p.query(
      "SELECT id, request_id, supplier_name, price, condition, availability, warranty, delivery, comment, contact, supplier_id, status, created_at FROM part_offers ORDER BY price ASC, created_at ASC"
    );
    const byReq = new Map<string, PartOffer[]>();
    for (const o of offs.rows) {
      const list = byReq.get(o.request_id) ?? [];
      const st: OfferStatus =
        o.status === "accepted" || o.status === "rejected" || o.status === "withdrawn"
          ? o.status
          : "pending";
      list.push({
        id: o.id,
        requestId: o.request_id,
        supplierName: o.supplier_name,
        price: Number(o.price),
        condition: o.condition === "used" ? "used" : "new",
        availability: o.availability,
        warranty: o.warranty || "",
        delivery: o.delivery || "Нова пошта",
        comment: o.comment,
        contact: o.contact,
        supplierId: o.supplier_id ?? null,
        status: st,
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
      conditionPref: r.condition_pref || "any",
      budget: r.budget || "",
      deliveryPref: r.delivery_pref || "Нова пошта",
      acceptedOfferId: r.accepted_offer_id ?? null,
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
  conditionPref?: string;
  budget?: string;
  deliveryPref?: string;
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
    conditionPref: (input.conditionPref ?? "any").trim().slice(0, 30),
    budget: (input.budget ?? "").trim().slice(0, 40),
    deliveryPref: (input.deliveryPref ?? "Нова пошта").trim().slice(0, 40),
    createdAt: new Date().toISOString(),
    offers: [],
  };

  if (isDbConfigured()) {
    await ensureSeeded();
    await getPool().query(
      `INSERT INTO part_requests (id, car, vin, part, city, contact, status, is_demo, owner_id, condition_pref, budget, delivery_pref, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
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
        item.conditionPref,
        item.budget,
        item.deliveryPref,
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
    warranty?: string;
    delivery?: string;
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
    warranty: (input.warranty ?? "").trim().slice(0, 60),
    delivery: (input.delivery ?? "Нова пошта").trim().slice(0, 60),
    comment: input.comment.trim().slice(0, 500),
    contact: input.contact.trim().slice(0, 120),
    supplierId: input.supplierId ?? null,
    createdAt: new Date().toISOString(),
  };

  if (isDbConfigured()) {
    await ensureSeeded();
    await getPool().query(
      `INSERT INTO part_offers (id, request_id, supplier_name, price, condition, availability, warranty, delivery, comment, contact, supplier_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        offer.id,
        offer.requestId,
        offer.supplierName,
        offer.price,
        offer.condition,
        offer.availability,
        offer.warranty,
        offer.delivery,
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
