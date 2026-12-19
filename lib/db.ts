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
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE part_requests ADD COLUMN IF NOT EXISTS owner_id TEXT NULL;
    CREATE TABLE IF NOT EXISTS part_offers (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES part_requests(id) ON DELETE CASCADE,
      supplier_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      condition TEXT NOT NULL DEFAULT 'new',
      availability TEXT NOT NULL DEFAULT 'В наявності',
      comment TEXT NOT NULL DEFAULT '',
      contact TEXT NOT NULL,
      supplier_id TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE part_offers ADD COLUMN IF NOT EXISTS supplier_id TEXT NULL;
  `);
  schemaReady = true;
}
