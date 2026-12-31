/* Unit tests for blog post validation and the picture helpers.
   Run: node --test app/lib/post-validation.test.ts */

import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePostInput, type RawPostInput } from "./post-validation.ts";
import { imageSize, imageUrl, normaliseImageUrl, parseImageRef, photoSrcSet, shareImage } from "./post-types.ts";
import { breadcrumbList, jsonLdText } from "./search-data.ts";

const BODY = JSON.stringify([
  { id: "a", type: "heading", level: 2, text: "The headline" },
  { id: "b", type: "paragraph", text: "The standard rate band went up." },
]);

const raw = (over: Partial<RawPostInput> = {}): RawPostInput => ({
  title: "Budget 2027: what changed",
  slug: "",
  excerpt: "The income tax bands, USC and the new credits, in plain English.",
  category: "news",
  cover: JSON.stringify({ kind: "curated", key: "deskFinance" }),
  blocks: BODY,
  ...over,
});

const draft = { publishing: false };
const publish = { publishing: true };

test("a complete post validates, with the slug made from the title", () => {
  const result = validatePostInput(raw(), publish);
  assert.ok(result.ok);
  assert.equal(result.value.slug, "budget-2027-what-changed");
  assert.deepEqual(result.value.cover, { kind: "curated", key: "deskFinance" });
  assert.equal(result.value.blocks.length, 2);
});

test("a draft needs only a title", () => {
  assert.ok(validatePostInput(raw({ excerpt: "", blocks: "[]" }), draft).ok);
});

test("publishing needs the summary and some content", () => {
  const result = validatePostInput(raw({ excerpt: "", blocks: "[]" }), publish);
  assert.ok(!result.ok);
  assert.ok(result.errors.excerpt);
  assert.ok(result.errors.blocks);
});

test("a body that is not valid JSON is reported on the body", () => {
  const result = validatePostInput(raw({ blocks: "{not json" }), draft);
  assert.ok(!result.ok);
  assert.match(result.errors.blocks ?? "", /Could not read the post/);
});

test("a missing title is reported on the title, not the slug", () => {
  const result = validatePostInput(raw({ title: "   " }), draft);
  assert.ok(!result.ok);
  assert.ok(result.errors.title);
  assert.equal(result.errors.slug, undefined);
});

test("over-long title and summary are refused", () => {
  const result = validatePostInput(raw({ title: "x".repeat(141), excerpt: "y".repeat(301) }), draft);
  assert.ok(!result.ok);
  assert.ok(result.errors.title);
  assert.ok(result.errors.excerpt);
});

test("a typed slug is tidied into URL form", () => {
  const result = validatePostInput(raw({ slug: "  Budget 2027 & You!  " }), draft);
  assert.ok(result.ok);
  assert.equal(result.value.slug, "budget-2027-and-you");
});

test("whitespace in title and summary is collapsed", () => {
  const result = validatePostInput(raw({ title: "  Two   spaces ", excerpt: "a\n\nb" }), draft);
  assert.ok(result.ok);
  assert.equal(result.value.title, "Two spaces");
  assert.equal(result.value.excerpt, "a b");
});

test("an unknown category is refused", () => {
  const result = validatePostInput(raw({ category: "crypto" }), draft);
  assert.ok(!result.ok);
  assert.ok(result.errors.category);
});

test("covers: curated, Unsplash and uploads are accepted; others are not", () => {
  for (const cover of [
    { kind: "curated", key: "office" },
    { kind: "unsplash", url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f" },
    { kind: "upload", id: "6ac8bec794b4d24f0671f0a1", width: 2000, height: 1125 },
  ]) {
    assert.ok(validatePostInput(raw({ cover: JSON.stringify(cover) }), draft).ok, cover.kind);
  }
  for (const cover of [
    { kind: "curated", key: "footerLand" },
    { kind: "unsplash", url: "https://unsplash.com/photos/abc123" },
    { kind: "unsplash", url: "https://images.unsplash.com.evil.example/photo-1" },
    { kind: "upload", id: "nope" },
    null,
  ]) {
    const result = validatePostInput(raw({ cover: JSON.stringify(cover) }), draft);
    assert.ok(!result.ok && result.errors.cover, JSON.stringify(cover));
  }
});

test("normaliseImageUrl keeps the address's own sizing", () => {
  const url = normaliseImageUrl("https://images.unsplash.com/photo-1?w=800&q=80");
  assert.ok(url);
  const params = new URL(url).searchParams;
  assert.equal(params.get("w"), "800");
  assert.equal(params.get("q"), "80");
  assert.equal(params.get("auto"), "format");
});

test("imageUrl sizes Unsplash pictures and picks an upload's small copy", () => {
  const unsplash = imageUrl({ kind: "unsplash", url: "https://images.unsplash.com/photo-1?w=1600" }, 900);
  assert.equal(new URL(unsplash).searchParams.get("w"), "900");
  const curated = new URL(imageUrl({ kind: "curated", key: "office" }, 320));
  assert.equal(curated.hostname, "images.unsplash.com");
  assert.equal(curated.searchParams.get("w"), "320");
  const upload = { kind: "upload" as const, id: "6ac8bec794b4d24f0671f0a1", width: 2000, height: 1000 };
  assert.equal(imageUrl(upload, 600), "/media/6ac8bec794b4d24f0671f0a1?size=small");
  assert.equal(imageUrl(upload, 1600), "/media/6ac8bec794b4d24f0671f0a1");
});

test("Unsplash pictures keep a measured size, but only as a sane pair", () => {
  const url = "https://images.unsplash.com/photo-1554224155-6726b3ff858f";
  const withSize = parseImageRef({ kind: "unsplash", url, width: 3200.4, height: 1836 });
  assert.ok(withSize && withSize.kind === "unsplash");
  assert.equal(withSize.width, 3200);
  assert.equal(withSize.height, 1836);
  for (const bad of [{ width: 3200 }, { width: -1, height: 10 }, { width: 1e9, height: 10 }, { width: "x", height: 2 }]) {
    const ref = parseImageRef({ kind: "unsplash", url, ...bad });
    assert.ok(ref && ref.kind === "unsplash" && ref.width === undefined && ref.height === undefined, JSON.stringify(bad));
  }
});

test("imageSize knows curated photos, uploads, and measured Unsplash links", () => {
  assert.deepEqual(imageSize({ kind: "curated", key: "office" }), { width: 1600, height: 1068 });
  assert.deepEqual(imageSize({ kind: "upload", id: "6ac8bec794b4d24f0671f0a1", width: 2000, height: 1148 }), { width: 2000, height: 1148 });
  assert.equal(imageSize({ kind: "unsplash", url: "https://images.unsplash.com/photo-1" }), null);
});

test("parseImageRef rounds an upload's size and refuses junk", () => {
  assert.deepEqual(parseImageRef({ kind: "upload", id: "6ac8bec794b4d24f0671f0a1", width: 10.4, height: "x" }), {
    kind: "upload",
    id: "6ac8bec794b4d24f0671f0a1",
    width: 10,
    height: 1,
  });
  assert.equal(parseImageRef("curated"), null);
  assert.equal(parseImageRef({ kind: "upload", id: "6AC8BEC794B4D24F0671F0A1" }), null);
});

test("a photo is offered at each width up to the one asked for, an upload at none", () => {
  const src = "https://images.unsplash.com/photo-1?w=1600&q=70";
  assert.equal(
    photoSrcSet(src),
    [640, 960, 1280, 1600].map((w) => `https://images.unsplash.com/photo-1?w=${w}&q=70 ${w}w`).join(", "),
  );
  assert.deepEqual(photoSrcSet(src, 900)?.match(/ \d+w/g), [" 640w", " 900w"]);
  assert.deepEqual(photoSrcSet(src, 1920)?.match(/ \d+w/g), [" 640w", " 960w", " 1280w", " 1600w"]);
  // A fixed crop keeps its shape at every width.
  assert.match(photoSrcSet("https://images.unsplash.com/photo-1?w=1280&h=480") ?? "", /w=640&h=240 640w/);
  assert.equal(photoSrcSet("/media/0123456789abcdef01234567"), undefined);
  assert.equal(photoSrcSet("https://images.unsplash.com.evil.example/photo-1"), undefined);
});

test("the share picture is 1200x630, or an upload's own size", () => {
  const photo = shareImage({ kind: "unsplash", url: "https://images.unsplash.com/photo-1?fit=max&w=300" });
  const url = new URL(photo.url);
  assert.deepEqual(
    [url.searchParams.get("w"), url.searchParams.get("h"), url.searchParams.get("fit"), photo.width, photo.height],
    ["1200", "630", "crop", 1200, 630],
  );
  assert.deepEqual(shareImage({ kind: "upload", id: "0123456789abcdef01234567", width: 1800, height: 1200 }), {
    url: "/media/0123456789abcdef01234567",
    width: 1800,
    height: 1200,
  });
});

const SITE = "https://www.irishfintax.ie";

test("the trail for search engines is absolute, in the page's language, without unlinked steps", () => {
  const items = [{ label: "Inicio", href: "/" }, { label: "Herramientas" }, { label: "IVA" }];
  assert.deepEqual(breadcrumbList(items, "es", SITE)?.itemListElement, [
    { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/es` },
    // The page itself: no address of its own, so the search engine takes the page's.
    { "@type": "ListItem", position: 2, name: "IVA" },
  ]);
  // The blog's one indexed address is the English one.
  assert.deepEqual(
    breadcrumbList(
      [{ label: "Inicio", href: "/" }, { label: "Artículos", href: "/blog" }, { label: "Tax", href: "/blog?category=tax" }],
      "es",
      SITE,
    )?.itemListElement.map((e) => e.item),
    [`${SITE}/es`, `${SITE}/blog`, `${SITE}/blog?category=tax`],
  );
  // One step is not a trail.
  assert.equal(breadcrumbList([{ label: "Home", href: "/" }], "en", SITE), null);
});

test("structured data cannot close its own script tag", () => {
  const text = jsonLdText({ name: "</script><script>alert(1)</script>" });
  assert.ok(!text.includes("<"));
  assert.equal(JSON.parse(text).name, "</script><script>alert(1)</script>");
});
