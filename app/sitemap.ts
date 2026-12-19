import type { MetadataRoute } from "next";
import { SITE, brands, categories, cities } from "@/lib/data";
import { obdCodes } from "@/lib/obd";
import { posts } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => ({ url: `${SITE.url}${p}`, lastModified: new Date() });
  return [
    u("/"),
    u("/zayavky"),
    u("/zapyt"),
    u("/instrumenty/vin"),
    u("/instrumenty/to"),
    u("/pomylky"),
    u("/zapchastyny"),
    u("/blog"),
    u("/dlia-biznesu"),
    u("/privacy"),
    u("/terms"),
    ...obdCodes.map((c) => u(`/pomylky/${c.code.toLowerCase()}`)),
    ...cities.map((c) => u(`/sto/${c.slug}`)),
    ...posts.map((p) => u(`/blog/${p.slug}`)),
    ...brands.flatMap((b) => [
      u(`/zapchastyny/${b.slug}`),
      ...b.models.flatMap((m) => [
        u(`/zapchastyny/${b.slug}/${m.slug}`),
        ...categories.map((c) => u(`/zapchastyny/${b.slug}/${m.slug}/${c.slug}`)),
      ]),
    ]),
  ];
}
