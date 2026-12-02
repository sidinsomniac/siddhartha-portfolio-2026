import { test } from "@playwright/test";
import { ROUTES } from "./routes.ts";

// Full-page captures for PR descriptions: artifacts/screenshots/<route>-<width>.png
for (const route of ROUTES) {
  test(`screenshot ${route.path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route.path);
    await page.evaluate(() => document.fonts.ready);
    const width = page.viewportSize()?.width ?? 0;
    await page.screenshot({ path: `artifacts/screenshots/${route.name}-${width}.png`, fullPage: true });
  });
}
