import type { MetadataRoute } from "next";
import { SITE, brands, cities } from "@/lib/data";
import { obdCodes } from "@/lib/obd";
import { posts } from "@/lib/posts";
import { listRequests } from "@/lib/requests-store";

export const dynamic = "force-dynamic";

function isQualityPublicRequest(r: {
  isDemo?: boolean;
  status: string;
  part: string;
  car: string;
}): boolean {
  if (r.isDemo) return false;
  if (r.status !== "open") return false;
  const part = r.part.trim();
  const car = r.car.trim();
  if (part.length < 5 || car.length < 3) return false;
  if (/^(test|тест|asdf|12345)/i.test(part)) return false;
  return true;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();

  function add(path: string, lastModified?: Date) {
    const url = `${SITE.url}${path}`;
    if (seen.has(url)) return;
    seen.add(url);
    entries.push(lastModified ? { url, lastModified } : { url });
  }

  // Core public pages (honest: no fake lastModified)
  [
    "/",
    "/zayavky",
    "/zapyt",
    "/instrumenty/vin",
    "/instrumenty/to",
    "/pomylky",
    "/zapchastyny",
    "/blog",
    "/dlia-biznesu",
    "/privacy",
    "/terms",
  ].forEach((p) => add(p));

  // Published long-form blog articles with real publishedAt date
  for (const p of posts) {
    const d = new Date(p.publishedAt);
    add(`/blog/${p.slug}`, Number.isNaN(d.getTime()) ? undefined : d);
  }

  // Unique diagnostic OBD-II pages
  for (const c of obdCodes) {
    add(`/pomylky/${c.code.toLowerCase()}`);
  }

  // City hubs (20 regional centers)
  for (const c of cities) {
    add(`/sto/${c.slug}`);
  }

  // Brand (28) and Model (93) catalog hubs.
  // The 558 brand/model/category pages share template copy per category, so they
  // are intentionally excluded from sitemap and marked noindex,follow with canonical -> model hub.
  for (const b of brands) {
    add(`/zapchastyny/${b.slug}`);
    for (const m of b.models) {
      add(`/zapchastyny/${b.slug}/${m.slug}`);
    }
  }

  // Dynamic real, open, non-demo, non-empty requests only
  try {
    const all = await listRequests();
    for (const r of all) {
      if (!isQualityPublicRequest(r)) continue;
      const d = new Date(r.createdAt);
      add(`/zayavky/${r.id}`, Number.isNaN(d.getTime()) ? undefined : d);
    }
  } catch {
    // Keep sitemap operational even if DB is temporarily unreachable
  }

  return entries;
}
