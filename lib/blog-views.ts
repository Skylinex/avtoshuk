import { ensureDbSchema, getPool, isDbConfigured } from "@/lib/db";

const memoryViews = new Map<string, number>();
let tableReady = false;

async function ensureViewsTable() {
  if (!isDbConfigured() || tableReady) return;
  await ensureDbSchema();
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS blog_views (
      slug TEXT PRIMARY KEY,
      views INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableReady = true;
}

export async function getAllBlogViews(): Promise<Record<string, number>> {
  const map: Record<string, number> = {};
  if (isDbConfigured()) {
    await ensureViewsTable();
    const res = await getPool().query("SELECT slug, views FROM blog_views");
    for (const row of res.rows) {
      map[row.slug] = Number(row.views) || 0;
    }
    return map;
  }
  for (const [k, v] of memoryViews.entries()) {
    map[k] = v;
  }
  return map;
}

export async function getBlogViews(slug: string): Promise<number> {
  if (isDbConfigured()) {
    await ensureViewsTable();
    const res = await getPool().query("SELECT views FROM blog_views WHERE slug = $1", [slug]);
    return Number(res.rows[0]?.views) || 0;
  }
  return memoryViews.get(slug) ?? 0;
}

export async function incrementBlogView(slug: string): Promise<number> {
  if (isDbConfigured()) {
    await ensureViewsTable();
    const res = await getPool().query(
      `INSERT INTO blog_views (slug, views, updated_at)
       VALUES ($1, 1, NOW())
       ON CONFLICT (slug) DO UPDATE SET views = blog_views.views + 1, updated_at = NOW()
       RETURNING views`,
      [slug]
    );
    return Number(res.rows[0]?.views) || 1;
  }
  const next = (memoryViews.get(slug) ?? 0) + 1;
  memoryViews.set(slug, next);
  return next;
}
