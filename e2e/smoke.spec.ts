import { expect, test } from "@playwright/test";
import { expectNoA11yViolations } from "./axe.ts";
import { ROUTES } from "./routes.ts";

for (const route of ROUTES) {
  test.describe(route.path, () => {
    test("loads with exactly one h1 and no requests to Google Fonts", async ({ page }) => {
      const external: string[] = [];
      page.on("request", (req) => {
        if (/fonts\.(googleapis|gstatic)\.com/.test(req.url())) external.push(req.url());
      });
      const res = await page.goto(route.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(external).toEqual([]);
    });

    test("has no axe violations", async ({ page }) => {
      await page.goto(route.path);
      await expectNoA11yViolations(page);
    });

    test("never scrolls sideways", async ({ page }) => {
      await page.goto(route.path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("runs no animations with reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route.path);
      const running = await page.evaluate(() => document.getAnimations().length);
      expect(running).toBe(0);
    });

    test("first Tab reveals the skip link, which targets main", async ({ page, isMobile }) => {
      test.skip(isMobile, "keyboard path is checked on desktop");
      await page.goto(route.path);
      await page.keyboard.press("Tab");
      const skip = page.locator(".skip-link");
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await expect(page.locator("main#main")).toHaveCount(1);
    });
  });
}
