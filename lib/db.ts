import { Pool } from "pg";

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

export const isDbConfigured = () => Boolean(DB_URL);

let pool: Pool | null = null;
let schemaReady = false;

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: DB_URL,
      ssl:
        DB_URL.includes("localhost") || DB_URL.includes("127.0.0.1")
          ? undefined
          : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

export async function ensureDbSchema(): Promise<void> {
  if (!isDbConfigured() || schemaReady) return;
  const p = getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('buyer', 'supplier')),
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT 'Київ',
      is_pro BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS part_requests (
      id TEXT PRIMARY KEY,
      car TEXT NOT NULL,
      vin TEXT NOT NULL DEFAULT '',
      part TEXT NOT NULL,
      city TEXT NOT NULL,
      contact TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      is_demo BOOLEAN NOT NULL DEFAULT FALSE,
      owner_id TEXT NULL,
      condition_pref TEXT NOT NULL DEFAULT 'any',
      budget TEXT NOT NULL DEFAULT '',
      delivery_pref TEXT NOT NULL DEFAULT 'Нова пошта',
      accepted_offer_id TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS owner_id TEXT NULL;
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS condition_pref TEXT NOT NULL DEFAULT 'any';
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS budget TEXT NOT NULL DEFAULT '';
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS delivery_pref TEXT NOT NULL DEFAULT 'Нова пошта';
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS accepted_offer_id TEXT NULL;
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

    CREATE TABLE IF NOT EXISTS part_offers (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES part_requests(id) ON DELETE CASCADE,
      supplier_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      condition TEXT NOT NULL DEFAULT 'new',
      availability TEXT NOT NULL DEFAULT 'В наявності',
      warranty TEXT NOT NULL DEFAULT '',
      delivery TEXT NOT NULL DEFAULT 'Нова пошта',
      comment TEXT NOT NULL DEFAULT '',
      contact TEXT NOT NULL,
      supplier_id TEXT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE part_offers ADD COLUMN IF NOT EXISTS supplier_id TEXT NULL;
    ALTER TABLE part_offers ADD COLUMN IF NOT EXISTS warranty TEXT NOT NULL DEFAULT '';
    ALTER TABLE part_offers ADD COLUMN IF NOT EXISTS delivery TEXT NOT NULL DEFAULT 'Нова пошта';
    ALTER TABLE part_offers ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending';

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      comment TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Marketplace Engine 2.1: immutable event history & notifications
    CREATE TABLE IF NOT EXISTS request_events (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES part_requests(id) ON DELETE CASCADE,
      actor_id TEXT NULL,
      event_type TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_request_events_req ON request_events (request_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      href TEXT NOT NULL DEFAULT '/',
      dedupe_key TEXT UNIQUE NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (user_id, is_read, created_at DESC);
  `);
  schemaReady = true;
}
