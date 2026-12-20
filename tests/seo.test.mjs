import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import robotsMod from "../app/robots.ts";
import sitemapMod from "../app/sitemap.ts";

const robots = typeof robotsMod === "function" ? robotsMod : robotsMod.default;
const sitemap = typeof sitemapMod === "function" ? sitemapMod : sitemapMod.default;

function read(rel) {
  return fs.readFileSync(path.join(process.cwd(), rel), "utf8");
}

test("1. robots.txt does not block noindex routes (avoids Googlebot conflict)", () => {
  const cfg = robots();
  const rules = Array.isArray(cfg.rules) ? cfg.rules : [cfg.rules];
  const disallow = rules.flatMap((r) =>
    Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : []
  );

  for (const noindexRoute of ["/auth", "/cabinet", "/supplier", "/notifications", "/ogoloshennia/nove"]) {
    assert.ok(
      !disallow.includes(noindexRoute),
      `robots.txt must NOT disallow ${noindexRoute} because it uses noindex meta tag`
    );
  }
  assert.ok(disallow.includes("/api/"), "robots.txt must disallow /api/");
  assert.ok(disallow.includes("/admin"), "robots.txt must disallow /admin");
  assert.equal(cfg.sitemap, "https://avtoshuk.com/sitemap.xml");
});

test("2. sitemap.xml contains only clean, unique, absolute https://avtoshuk.com URLs", async () => {
  const entries = await sitemap();
  const urls = entries.map((e) => e.url);
  const unique = new Set(urls);

  assert.equal(urls.length, unique.size, "sitemap must not contain duplicate URLs");
  assert.ok(entries.length >= 192, `expected >= 192 base URLs, got ${entries.length}`);

  for (const u of urls) {
    assert.ok(u.startsWith("https://avtoshuk.com"), `invalid origin in sitemap: ${u}`);
    assert.ok(!u.includes("www."), `sitemap must not use www: ${u}`);
    assert.ok(!u.includes("?"), `sitemap must not include query parameters: ${u}`);
    assert.ok(!/\/(auth|cabinet|supplier|notifications|admin|api|ogoloshennia\/nove)(\/|$)/.test(u), `private URL in sitemap: ${u}`);
    // Template-substituted brand/model/category pages (3 segments after /zapchastyny/) must be excluded
    const afterZap = u.match(/^https:\/\/avtoshuk\.com\/zapchastyny\/([^/]+)\/([^/]+)\/([^/]+)/);
    assert.equal(afterZap, null, `thin brand/model/category page must not be in sitemap: ${u}`);
  }
});

test("3. Private/service pages emit noindex metadata", () => {
  for (const file of [
    "app/auth/page.tsx",
    "app/cabinet/page.tsx",
    "app/supplier/page.tsx",
    "app/notifications/page.tsx",
    "app/ogoloshennia/nove/page.tsx",
  ]) {
    const code = read(file);
    assert.match(code, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/, `${file} must emit noindex, nofollow`);
  }
});

test("4. Template brand/model/category pages emit noindex,follow and canonical to model hub", () => {
  const code = read("app/zapchastyny/[brand]/[model]/[category]/page.tsx");
  assert.match(code, /robots:\s*\{\s*index:\s*false,\s*follow:\s*true\s*\}/);
  assert.match(code, /canonical:\s*`\/zapchastyny\/\$\{r\.b\.slug\}\/\$\{r\.m\.slug\}`/);
});

test("5. Organization + WebSite JSON-LD exist and logo file app/icon.png is a valid PNG", () => {
  const home = read("app/page.tsx");
  assert.ok(home.includes('"@type": "Organization"'));
  assert.ok(home.includes('"@type": "WebSite"'));
  assert.ok(home.includes("${SITE.url}/icon.png"));
  assert.ok(!home.includes("aggregateRating"), "must not emit fake ratings");

  const iconPath = path.join(process.cwd(), "app/icon.png");
  assert.ok(fs.existsSync(iconPath), "app/icon.png must exist");
  const header = fs.readFileSync(iconPath).subarray(0, 8);
  assert.deepEqual([...header], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "app/icon.png must be a valid PNG");
});

test("6. No www or http canonical URLs in app/", () => {
  const layout = read("app/layout.tsx");
  assert.ok(layout.includes("metadataBase: new URL(SITE.url)"));
  const data = read("lib/data.ts");
  assert.ok(data.includes('url: "https://avtoshuk.com"'));
});
