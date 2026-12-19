import type { MetadataRoute } from "next";
import { SITE, brands, categories, cities, businesses } from "@/lib/data";
import { posts } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => ({ url: `${SITE.url}${p}`, lastModified: new Date() });
  return [
    u("/"),
    u("/agregatory"),
    u("/zapchastyny"),
    u("/ogoloshennia"),
    u("/blog"),
    u("/instrumenty/to"),
    u("/dlia-biznesu"),
    ...cities.map((c) => u(`/sto/${c.slug}`)),
    ...businesses.map((b) => u(`/business/${b.slug}`)),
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
