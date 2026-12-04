import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Fails with a readable list when axe finds any WCAG A/AA violation. */
export async function expectNoA11yViolations(page: Page) {
  // Contrast is judged on the settled page, not halfway through an entry fade. Scroll-driven
  // animations are left alone: they never "finish" on their own.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline).map((a) => a.finished)),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = violations.map(
    (v) => `${v.impact ?? "?"} · ${v.id}: ${v.help}\n    ${v.nodes.map((n) => n.target.join(" ")).join("\n    ")}`,
  );
  expect(summary, "axe violations").toEqual([]);
}
