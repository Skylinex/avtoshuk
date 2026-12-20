import crypto from "crypto";
import { ensureDbSchema, getPool, isDbConfigured } from "@/lib/db";

export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export type RequestEvent = {
  id: string;
  requestId: string;
  actorId: string | null;
  eventType: string;
  summary: string;
  createdAt: string;
};

export type NotificationItem = {
  id: string;
  userId: string;
  kind: string;
  title: string;
  body: string;
  href: string;
  isRead: boolean;
  createdAt: string;
};

export type MarketplaceAnalytics = {
  registeredBuyers: number;
  registeredSuppliers: number;
  realRequestsTotal: number;
  realRequestsOpen: number;
  realRequestsClosed: number;
  realRequestsWithOffers: number;
  realRequestsAccepted: number;
  realOffersTotal: number;
  activeSuppliers: number;
  avgFirstResponseMinutes: number | null;
  conversionRatePct: number;
  demoRequestsExcluded: number;
};

export async function recordRequestEvent(input: {
  requestId: string;
  actorId: string | null;
  eventType: string;
  summary: string;
}): Promise<void> {
  if (!isDbConfigured()) return;
  await ensureDbSchema();
  const id = `evt-${crypto.randomBytes(6).toString("hex")}`;
  await getPool().query(
    `INSERT INTO request_events (id, request_id, actor_id, event_type, summary)
     VALUES ($1,$2,$3,$4,$5)`,
    [id, input.requestId, input.actorId, input.eventType.slice(0, 48), input.summary.slice(0, 240)]
  );
}

export async function listRequestEvents(requestId: string): Promise<RequestEvent[]> {
  if (!isDbConfigured()) return [];
  await ensureDbSchema();
  const res = await getPool().query(
    `SELECT id, request_id, actor_id, event_type, summary, created_at
     FROM request_events
     WHERE request_id = $1
     ORDER BY created_at DESC
     LIMIT 30`,
    [requestId]
  );
  return res.rows.map((r) => ({
    id: r.id,
    requestId: r.request_id,
    actorId: r.actor_id,
    eventType: r.event_type,
    summary: r.summary,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

export async function createNotification(input: {
  userId: string;
  kind: string;
  title: string;
  body: string;
  href?: string;
  dedupeKey?: string;
}): Promise<boolean> {
  if (!isDbConfigured() || !input.userId) return false;
  await ensureDbSchema();
  const id = `ntf-${crypto.randomBytes(6).toString("hex")}`;
  const res = await getPool().query(
    `INSERT INTO notifications (id, user_id, kind, title, body, href, dedupe_key)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (dedupe_key) DO NOTHING`,
    [
      id,
      input.userId,
      input.kind.slice(0, 48),
      input.title.slice(0, 120),
      input.body.slice(0, 400),
      (input.href || "/").slice(0, 200),
      input.dedupeKey ? input.dedupeKey.slice(0, 160) : null,
    ]
  );
  const created = (res.rowCount ?? 0) > 0;
  if (created) {
    // Architectural hook for email / Telegram delivery without blocking release
    console.info(
      JSON.stringify({
        level: "info",
        tag: "NOTIFY",
        userId: input.userId,
        kind: input.kind,
        channel: "in_app",
        ts: new Date().toISOString(),
      })
    );
  }
  return created;
}

export async function listNotificationsForUser(userId: string): Promise<NotificationItem[]> {
  if (!isDbConfigured() || !userId) return [];
  await ensureDbSchema();
  const res = await getPool().query(
    `SELECT id, user_id, kind, title, body, href, is_read, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );
  return res.rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    kind: r.kind,
    title: r.title,
    body: r.body,
    href: r.href,
    isRead: Boolean(r.is_read),
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

export async function countUnreadNotifications(userId: string): Promise<number> {
  if (!isDbConfigured() || !userId) return 0;
  await ensureDbSchema();
  const res = await getPool().query(
    `SELECT COUNT(*)::int AS cnt FROM notifications WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );
  return Number(res.rows[0]?.cnt ?? 0);
}

export async function markNotificationsRead(userId: string, ids?: string[]): Promise<number> {
  if (!isDbConfigured() || !userId) return 0;
  await ensureDbSchema();
  if (Array.isArray(ids) && ids.length > 0) {
    const clean = ids.filter((x) => typeof x === "string" && x.length <= 64).slice(0, 50);
    if (clean.length === 0) return 0;
    const res = await getPool().query(
      `UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND id = ANY($2::text[])`,
      [userId, clean]
    );
    return res.rowCount ?? 0;
  }
  const res = await getPool().query(
    `UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );
  return res.rowCount ?? 0;
}

export type DecisionResult =
  | { ok: true; status: OfferStatus; requestStatus: "open" | "closed" }
  | { ok: false; code: 400 | 403 | 404 | 409; error: string };

/**
 * Transactional accept/reject of an offer by the request owner.
 */
export async function decideOfferTx(
  requestId: string,
  offerId: string,
  actorUserId: string,
  decision: "accept" | "reject"
): Promise<DecisionResult> {
  if (!isDbConfigured()) {
    return { ok: false, code: 400, error: "Операція потребує підключеної бази даних." };
  }
  await ensureDbSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");

    const reqRes = await client.query(
      `SELECT id, owner_id, status, part, accepted_offer_id FROM part_requests WHERE id = $1 FOR UPDATE`,
      [requestId]
    );
    const reqRow = reqRes.rows[0];
    if (!reqRow) {
      await client.query("ROLLBACK");
      return { ok: false, code: 404, error: "Заявку не знайдено." };
    }
    if (!reqRow.owner_id || reqRow.owner_id !== actorUserId) {
      await client.query("ROLLBACK");
      return { ok: false, code: 403, error: "Лише власник заявки може приймати або відхиляти пропозиції." };
    }

    const offRes = await client.query(
      `SELECT id, supplier_id, supplier_name, price, status FROM part_offers WHERE id = $1 AND request_id = $2 FOR UPDATE`,
      [offerId, requestId]
    );
    const offRow = offRes.rows[0];
    if (!offRow) {
      await client.query("ROLLBACK");
      return { ok: false, code: 404, error: "Пропозицію не знайдено." };
    }
    if (offRow.status === "withdrawn") {
      await client.query("ROLLBACK");
      return { ok: false, code: 409, error: "Продавець уже відкликав цю пропозицію." };
    }

    let nextRequestStatus: "open" | "closed" = reqRow.status === "closed" ? "closed" : "open";
    const nextOfferStatus: OfferStatus = decision === "accept" ? "accepted" : "rejected";

    if (decision === "accept") {
      await client.query(
        `UPDATE part_offers SET status = 'accepted' WHERE id = $1 AND request_id = $2`,
        [offerId, requestId]
      );
      await client.query(
        `UPDATE part_offers SET status = 'rejected'
         WHERE request_id = $1 AND id <> $2 AND status = 'pending'`,
        [requestId, offerId]
      );
      await client.query(
        `UPDATE part_requests SET status = 'closed', accepted_offer_id = $1, updated_at = NOW() WHERE id = $2`,
        [offerId, requestId]
      );
      nextRequestStatus = "closed";

      await client.query(
        `INSERT INTO request_events (id, request_id, actor_id, event_type, summary)
         VALUES ($1,$2,$3,'offer_accepted',$4)`,
        [
          `evt-${crypto.randomBytes(6).toString("hex")}`,
          requestId,
          actorUserId,
          `Покупець прийняв пропозицію від ${offRow.supplier_name} (${Number(offRow.price).toLocaleString("uk-UA")} ₴) та закрив заявку.`,
        ]
      );
    } else {
      await client.query(
        `UPDATE part_offers SET status = 'rejected' WHERE id = $1 AND request_id = $2`,
        [offerId, requestId]
      );
      await client.query(`UPDATE part_requests SET updated_at = NOW() WHERE id = $1`, [requestId]);
      await client.query(
        `INSERT INTO request_events (id, request_id, actor_id, event_type, summary)
         VALUES ($1,$2,$3,'offer_rejected',$4)`,
        [
          `evt-${crypto.randomBytes(6).toString("hex")}`,
          requestId,
          actorUserId,
          `Покупець відхилив пропозицію від ${offRow.supplier_name}.`,
        ]
      );
    }

    if (offRow.supplier_id) {
      const dedupeKey = `${decision}:${offerId}`;
      const title =
        decision === "accept"
          ? "Вашу пропозицію прийнято!"
          : "Пропозицію відхилено";
      const body =
        decision === "accept"
          ? `Покупець обрав вашу пропозицію (${Number(offRow.price).toLocaleString("uk-UA")} ₴) за заявкою «${reqRow.part}».`
          : `Покупець відхилив вашу пропозицію за заявкою «${reqRow.part}».`;
      await client.query(
        `INSERT INTO notifications (id, user_id, kind, title, body, href, dedupe_key)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (dedupe_key) DO NOTHING`,
        [
          `ntf-${crypto.randomBytes(6).toString("hex")}`,
          offRow.supplier_id,
          decision === "accept" ? "offer_accepted" : "offer_rejected",
          title,
          body.slice(0, 400),
          `/zayavky/${requestId}`,
          dedupeKey,
        ]
      );
    }

    await client.query("COMMIT");
    return { ok: true, status: nextOfferStatus, requestStatus: nextRequestStatus };
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[MARKETPLACE] decideOfferTx failed:", err);
    return { ok: false, code: 400, error: "Не вдалося оновити статус пропозиції." };
  } finally {
    client.release();
  }
}

/**
 * Transactional withdrawal of a supplier's own pending offer.
 */
export async function withdrawOfferTx(
  requestId: string,
  offerId: string,
  supplierUserId: string
): Promise<DecisionResult> {
  if (!isDbConfigured()) {
    return { ok: false, code: 400, error: "Операція потребує підключеної бази даних." };
  }
  await ensureDbSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const offRes = await client.query(
      `SELECT id, supplier_id, supplier_name, status FROM part_offers WHERE id = $1 AND request_id = $2 FOR UPDATE`,
      [offerId, requestId]
    );
    const offRow = offRes.rows[0];
    if (!offRow) {
      await client.query("ROLLBACK");
      return { ok: false, code: 404, error: "Пропозицію не знайдено." };
    }
    if (!offRow.supplier_id || offRow.supplier_id !== supplierUserId) {
      await client.query("ROLLBACK");
      return { ok: false, code: 403, error: "Можна відкликати лише власну пропозицію." };
    }
    if (offRow.status === "accepted") {
      await client.query("ROLLBACK");
      return { ok: false, code: 409, error: "Прийняту пропозицію не можна відкликати." };
    }

    await client.query(`UPDATE part_offers SET status = 'withdrawn' WHERE id = $1`, [offerId]);
    await client.query(
      `INSERT INTO request_events (id, request_id, actor_id, event_type, summary)
       VALUES ($1,$2,$3,'offer_withdrawn',$4)`,
      [
        `evt-${crypto.randomBytes(6).toString("hex")}`,
        requestId,
        supplierUserId,
        `Продавець ${offRow.supplier_name} відкликав свою пропозицію.`,
      ]
    );
    await client.query("COMMIT");
    return { ok: true, status: "withdrawn", requestStatus: "open" };
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[MARKETPLACE] withdrawOfferTx failed:", err);
    return { ok: false, code: 400, error: "Не вдалося відкликати пропозицію." };
  } finally {
    client.release();
  }
}

export async function getMarketplaceAnalytics(): Promise<MarketplaceAnalytics> {
  if (!isDbConfigured()) {
    return {
      registeredBuyers: 0,
      registeredSuppliers: 0,
      realRequestsTotal: 0,
      realRequestsOpen: 0,
      realRequestsClosed: 0,
      realRequestsWithOffers: 0,
      realRequestsAccepted: 0,
      realOffersTotal: 0,
      activeSuppliers: 0,
      avgFirstResponseMinutes: null,
      conversionRatePct: 0,
      demoRequestsExcluded: 0,
    };
  }
  await ensureDbSchema();
  const p = getPool();
  const [userStats, reqStats, offStats, respStats] = await Promise.all([
    p.query(`
      SELECT
        COUNT(*) FILTER (WHERE role = 'buyer')::int AS buyers,
        COUNT(*) FILTER (WHERE role = 'supplier')::int AS suppliers
      FROM users
    `),
    p.query(`
      SELECT
        COUNT(*) FILTER (WHERE is_demo = FALSE)::int AS real_total,
        COUNT(*) FILTER (WHERE is_demo = FALSE AND status = 'open')::int AS real_open,
        COUNT(*) FILTER (WHERE is_demo = FALSE AND status = 'closed')::int AS real_closed,
        COUNT(*) FILTER (WHERE is_demo = FALSE AND accepted_offer_id IS NOT NULL)::int AS real_accepted,
        COUNT(*) FILTER (WHERE is_demo = TRUE)::int AS demo_total
      FROM part_requests
    `),
    p.query(`
      SELECT
        COUNT(o.id)::int AS real_offers,
        COUNT(DISTINCT o.request_id)::int AS reqs_with_offers,
        COUNT(DISTINCT o.supplier_id) FILTER (WHERE o.supplier_id IS NOT NULL)::int AS active_suppliers
      FROM part_offers o
      JOIN part_requests r ON r.id = o.request_id
      WHERE r.is_demo = FALSE AND o.status <> 'withdrawn'
    `),
    p.query(`
      SELECT AVG(first_diff_min) AS avg_min FROM (
        SELECT EXTRACT(EPOCH FROM (MIN(o.created_at) - r.created_at)) / 60.0 AS first_diff_min
        FROM part_requests r
        JOIN part_offers o ON o.request_id = r.id
        WHERE r.is_demo = FALSE AND o.status <> 'withdrawn'
        GROUP BY r.id, r.created_at
      ) t WHERE first_diff_min >= 0
    `),
  ]);
  const us = userStats.rows[0] ?? {};
  const rs = reqStats.rows[0] ?? {};
  const os = offStats.rows[0] ?? {};
  const avgRaw = respStats.rows[0]?.avg_min;
  const realTotal = Number(rs.real_total ?? 0);
  const reqsWithOffers = Number(os.reqs_with_offers ?? 0);
  return {
    registeredBuyers: Number(us.buyers ?? 0),
    registeredSuppliers: Number(us.suppliers ?? 0),
    realRequestsTotal: realTotal,
    realRequestsOpen: Number(rs.real_open ?? 0),
    realRequestsClosed: Number(rs.real_closed ?? 0),
    realRequestsWithOffers: reqsWithOffers,
    realRequestsAccepted: Number(rs.real_accepted ?? 0),
    realOffersTotal: Number(os.real_offers ?? 0),
    activeSuppliers: Number(os.active_suppliers ?? 0),
    avgFirstResponseMinutes:
      avgRaw !== null && avgRaw !== undefined && Number.isFinite(Number(avgRaw))
        ? Math.round(Number(avgRaw))
        : null,
    conversionRatePct: realTotal > 0 ? Math.round((reqsWithOffers / realTotal) * 100) : 0,
    demoRequestsExcluded: Number(rs.demo_total ?? 0),
  };
}
