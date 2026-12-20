import type { MetadataRoute } from "next";
import { SITE, brands, categories, cities } from "@/lib/data";
import { obdCodes } from "@/lib/obd";
import { posts } from "@/lib/posts";
import { listRequests } from "@/lib/requests-store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrl = (path: string): MetadataRoute.Sitemap[number] => ({
    url: `${SITE.url}${path}`,
  });

  // Include only real, open, non-demo requests with their real creation timestamp
  let realOpenRequests: MetadataRoute.Sitemap = [];
  try {
    const all = await listRequests();
    realOpenRequests = all
      .filter((r) => !r.isDemo && r.status === "open")
      .map((r) => ({
        url: `${SITE.url}/zayavky/${r.id}`,
        lastModified: new Date(r.createdAt),
      }));
  } catch {
    // Keep sitemap working even if DB is temporarily unreachable
    realOpenRequests = [];
  }

  return [
    staticUrl("/"),
    staticUrl("/zayavky"),
    staticUrl("/zapyt"),
    staticUrl("/instrumenty/vin"),
    staticUrl("/instrumenty/to"),
    staticUrl("/pomylky"),
    staticUrl("/zapchastyny"),
    staticUrl("/blog"),
    staticUrl("/dlia-biznesu"),
    staticUrl("/privacy"),
    staticUrl("/terms"),
    ...posts.map((p) => ({
      url: `${SITE.url}/blog/${p.slug}`,
      lastModified: new Date(p.publishedAt),
    })),
    ...obdCodes.map((c) => staticUrl(`/pomylky/${c.code.toLowerCase()}`)),
    ...cities.map((c) => staticUrl(`/sto/${c.slug}`)),
    ...brands.flatMap((b) => [
      staticUrl(`/zapchastyny/${b.slug}`),
      ...b.models.flatMap((m) => [
        staticUrl(`/zapchastyny/${b.slug}/${m.slug}`),
        ...categories.map((c) => staticUrl(`/zapchastyny/${b.slug}/${m.slug}/${c.slug}`)),
      ]),
    ]),
    ...realOpenRequests,
  ];
}
