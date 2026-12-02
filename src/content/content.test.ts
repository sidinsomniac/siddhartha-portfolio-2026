import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Accented, Href, findPlaceholders, Hero, Media, parseContent, RichText, Site } from "./schema.ts";
import { claimViolations, strings } from "./claims.ts";
import { site } from "./site.ts";

const CONTENT_DIR = fileURLToPath(new URL("./", import.meta.url));
// Every module that holds site copy. claims.ts holds the banned list itself; schema.ts holds rules.
const contentFiles = readdirSync(CONTENT_DIR).filter(
  (f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && !["claims.ts", "schema.ts"].includes(f),
);

// ---------- Schema rules ----------

test("a broken field fails with its path", () => {
  const bad = structuredClone(site) as Record<string, unknown>;
  (bad.meta as Record<string, unknown>).title = "";
  assert.throws(() => parseContent("site", Site, bad), /Invalid content in "site"[\s\S]*meta\.title/);
});

test("meta title over 60 characters is rejected", () => {
  const bad = { ...site, meta: { ...site.meta, title: "x".repeat(61) } };
  assert.throws(() => parseContent("site", Site, bad), /meta\.title/);
});

test("hrefs must be https, mailto, a path, an anchor or a placeholder", () => {
  for (const ok of ["https://github.com/sidinsomniac", "mailto:a@b.c", "/privacy", "#contact", "[CAL link]"])
    assert.ok(Href.safeParse(ok).success, ok);
  for (const bad of ["http://insecure.example", "//evil.example", "javascript:alert(1)", "work"])
    assert.ok(!Href.safeParse(bad).success, bad);
});

test("the cyan accent must be a word of the headline", () => {
  assert.ok(Accented.safeParse({ text: "Built so release day is boring", accent: "boring" }).success);
  assert.ok(!Accented.safeParse({ text: "Built so release day is boring", accent: "exciting" }).success);
});

test("bold markers must pair up", () => {
  assert.ok(RichText.safeParse("cut release time by **20%**").success);
  assert.ok(!RichText.safeParse("cut release time by **20%").success);
});

test("media is an image with alt text, or a bracketed placeholder", () => {
  assert.ok(Media.safeParse({ kind: "image", src: "/media/ops-overview.jpg", alt: "Overview", ratio: "16 / 10" }).success);
  assert.ok(!Media.safeParse({ kind: "image", src: "/media/ops-overview.jpg", alt: "", ratio: "16 / 10" }).success);
  assert.ok(!Media.safeParse({ kind: "image", src: "/media/Client Shot.JPG", alt: "x", ratio: "16 / 10" }).success);
  assert.ok(Media.safeParse({ kind: "placeholder", label: "[IMG] 1:1", ratio: "1 / 1" }).success === false);
  assert.ok(Media.safeParse({ kind: "placeholder", label: "[IMG 1:1]", ratio: "1 / 1" }).success);
});

test("hero intro video URL is optional, and must be a URL when set", () => {
  const shape = Hero.shape.intro;
  assert.ok(shape.safeParse({ button: "Watch the intro", ariaLabel: "Watch the 90-second intro video" }).success);
  assert.ok(!shape.safeParse({ url: "not a url", button: "x", ariaLabel: "y" }).success);
});

// ---------- Placeholders ----------

test("placeholders are found with their paths", () => {
  const found = findPlaceholders({ hero: { chips: ["Figma", "[confirm stack]"] }, cta: { href: "[CAL link]" } });
  assert.deepEqual(found, ["hero.chips[1]", "cta.href"]);
});

test("strict mode (production) rejects any placeholder", () => {
  const data = { ...site, footer: { ...site.footer, built: "[confirm host]" } };
  process.env.CONTENT_STRICT = "1";
  try {
    assert.throws(() => parseContent("site", Site, data), /Placeholders left in "site": footer\.built/);
  } finally {
    delete process.env.CONTENT_STRICT;
  }
  assert.doesNotThrow(() => parseContent("site", Site, data));
});

// ---------- Claims guard ----------

test("each banned claim is caught", () => {
  for (const bad of [
    "50+ projects delivered",
    "15+ years of experience",
    "10 years shipping",
    "Built FinTech payment engines",
    "bug-free releases",
    "serving millions of users",
  ])
    assert.ok(claimViolations(bad).length > 0, bad);
});

test("AskDisha never carries a user figure; the CoRover chatbots may", () => {
  assert.ok(claimViolations("Built the frontend for Disha, used by 100k+ people daily").length > 0);
  assert.equal(claimViolations("The frontend for Disha, IRCTC's NLP-powered AI chatbot and India's largest.").length, 0);
  assert.equal(claimViolations("100k+ users on the GST, KSRTC and NPCI chatbots I also built at CoRover").length, 0);
  assert.equal(claimViolations("9+ years shipping production software, since 2017").length, 0);
});

test("site content holds no banned claim (raw files and parsed values)", async () => {
  assert.ok(contentFiles.length > 0);
  for (const file of contentFiles) {
    const raw = readFileSync(new URL(file, import.meta.url), "utf8");
    const rawHits = raw.split("\n").flatMap(claimViolations);
    assert.deepEqual(rawHits, [], file);
    const mod = (await import(new URL(file, import.meta.url).href)) as Record<string, unknown>;
    assert.deepEqual(strings(mod).flatMap(claimViolations), [], file);
  }
});
