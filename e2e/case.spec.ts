import { expect, test } from "@playwright/test";
import { caseChrome, cases } from "../src/content/cases/index.ts";
import { work } from "../src/content/home.ts";

const first = cases[0]!;
const second = cases[1]!;

test("a card opens its case study; Next and All work lead on and back", async ({ page }) => {
  await page.goto("/");
  const card = work.featured.find((p) => p.slug === first.slug)!;
  await page.locator("#work").getByRole("link", { name: card.title, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/work/${first.slug}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(first.title);

  await page.getByRole("link", { name: new RegExp(second.title) }).filter({ hasText: caseChrome.next }).click();
  await expect(page).toHaveURL(new RegExp(`/work/${second.slug}$`));
  await page.getByRole("link", { name: caseChrome.all.label }).click();
  await expect(page).toHaveURL(/\/#work$/);
});

test("the whole card is the link, and its preview is part of the target", async ({ page }) => {
  await page.goto("/");
  const li = page.locator(`#work li#${first.slug}`);
  await expect(li.getByRole("link")).toHaveCount(1);
  // Clicking the screenshot, not the title, still opens the page
  await li.locator("img").first().click({ force: true });
  await expect(page).toHaveURL(new RegExp(`/work/${first.slug}$`));
});

for (const width of [1440, 1280, 768, 390]) {
  test(`cards in a row line up at ${width}px, with no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    // Cards stretch to their row anyway; what must match is the height of each card's preview
    const boxes = await page.locator("#work > ul > li").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const first = el.querySelector("article > :first-child")!;
        // A captioned preview is a figure; compare the picture, not the caption under it
        const preview = (first.tagName === "FIGURE" ? first.firstElementChild! : first).getBoundingClientRect();
        return { top: Math.round(r.top), height: preview.height };
      }),
    );
    const rows = new Map<number, number[]>();
    for (const b of boxes) rows.set(b.top, [...(rows.get(b.top) ?? []), b.height]);
    for (const heights of rows.values()) expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2); // sub-pixel rounding
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}

test("each diagram has a list version, and the picture scrolls on its own on phones", async ({ page }) => {
  const withDiagram = cases.find((c) => c.blocks.some((b) => b.kind === "diagram"))!;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/work/${withDiagram.slug}`);
  await expect(page.getByRole("region", { name: caseChrome.diagramScroll })).toBeVisible();
  await page.getByText(caseChrome.diagramList).first().click();
  await expect(page.locator("details[open] ol li").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test("a screenshot opens full size, and Esc closes it with focus back on the thumbnail", async ({ page }) => {
  const withGallery = cases.find((c) => c.blocks.some((b) => b.kind === "gallery"))!;
  await page.goto(`/work/${withGallery.slug}`);
  const thumb = page.getByRole("button", { name: new RegExp(`^${caseChrome.enlarge}`) }).first();
  await thumb.click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(thumb).toBeFocused();
});

test("Play links open the hosted game in a new tab, on the card and on the page", async ({ page }) => {
  const game = work.featured.find((p) => p.play)!;
  await page.goto("/");
  const cardPlay = page.locator(`#work li#${game.slug}`).getByRole("link", { name: new RegExp(`^${game.play!.label}`) });
  await expect(cardPlay).toHaveAttribute("href", game.play!.href);
  await expect(cardPlay).toHaveAttribute("target", "_blank");
  await expect(cardPlay).toHaveAttribute("rel", /noopener/);
  await page.goto(`/work/${game.slug}`);
  const pagePlay = page.getByRole("link", { name: new RegExp(`^${game.play!.label}`) });
  await expect(pagePlay).toHaveAttribute("href", game.play!.href);
  await expect(pagePlay).toHaveAttribute("target", "_blank");
});
