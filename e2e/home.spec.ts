import { expect, test, type Page } from "@playwright/test";
import { contact, experience, hero } from "../src/content/home.ts";
import { site } from "../src/content/site.ts";

const YOUTUBE = /youtube|ytimg|googlevideo/;
const isPaused = (page: Page) => page.locator("#top video").evaluate((v: HTMLVideoElement) => v.paused);

test.describe("hero reel", () => {
  test("stays on its poster under reduced motion, and can still be played", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const video = page.locator("#top video");
    await expect(video).toHaveAttribute("poster", hero.reel.poster.src);
    await page.waitForTimeout(800);
    expect(await isPaused(page)).toBe(true);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

    await page.getByRole("button", { name: hero.reel.play }).click();
    await expect.poll(() => isPaused(page)).toBe(false);
  });

  test("autoplays on screen, and the pause button works by keyboard", async ({ page }) => {
    await page.goto("/");
    // On phones the reel sits below the fold and waits until it is scrolled to.
    await page.locator("#top video").scrollIntoViewIfNeeded();
    await expect.poll(() => isPaused(page)).toBe(false);

    const pause = page.getByRole("button", { name: hero.reel.pause });
    await pause.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => isPaused(page)).toBe(true);
    const play = page.getByRole("button", { name: hero.reel.play });
    await expect(play).toBeFocused();

    await page.keyboard.press("Space");
    await expect.poll(() => isPaused(page)).toBe(false);
    await expect(page.getByRole("button", { name: hero.reel.pause })).toBeFocused();
  });
});

test.describe("intro video", () => {
  test("loads nothing from YouTube until clicked, then embeds the no-cookie player", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (req) => {
      if (YOUTUBE.test(new URL(req.url()).hostname)) calls.push(req.url());
    });
    // Never reach the real YouTube from tests.
    await page.route(/youtube|ytimg|googlevideo/, (route) => route.fulfill({ status: 204, body: "" }));

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(calls).toEqual([]);

    await page.getByRole("button", { name: hero.intro.button }).click();
    const frame = page.locator("#top iframe");
    await expect(frame).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/qL6Ux7qhCzc\?rel=0/);
    await expect(frame).toHaveAttribute("title", hero.intro.ariaLabel);

    // Focus goes to Close; Escape closes and hands focus back.
    await expect(page.getByRole("button", { name: hero.intro.close })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(frame).toHaveCount(0);
    await expect(page.getByRole("button", { name: hero.intro.button })).toBeFocused();
  });
});

test.describe("experience", () => {
  test("tabs follow the arrow keys, Home and End", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones get an accordion instead of tabs");
    await page.goto("/");
    const tabs = page.getByRole("tablist", { name: experience.tabsLabel }).getByRole("tab");
    const [first, second] = experience.roles;
    await tabs.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toContainText(second!.summary);
    await page.keyboard.press("End");
    await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(page.getByRole("tabpanel")).toContainText(first!.summary);
  });

  test("phones get one open role and the rest folded", async ({ page, isMobile }) => {
    test.skip(!isMobile, "desktop uses tabs");
    await page.goto("/");
    const details = page.locator("#experience details");
    await expect(details).toHaveCount(experience.roles.length);
    await expect(details.first()).toHaveAttribute("open", "");
    await expect(page.getByRole("tablist")).toBeHidden();
  });
});

test("swipe rows take keyboard focus only when they scroll", async ({ page, isMobile }) => {
  await page.goto("/");
  for (const list of [page.locator("#work ul[aria-labelledby='more-title']"), page.locator("#reviews ul[aria-label]")]) {
    if (isMobile) await expect(list).toHaveAttribute("tabindex", "0");
    else await expect(list).not.toHaveAttribute("tabindex", /.*/);
  }
});

test.describe("contact form", () => {
  const fill = async (page: Page) => {
    const form = page.getByRole("form", { name: contact.form.label });
    await form.getByLabel(contact.form.name.label).fill("Test Person");
    await form.getByLabel(contact.form.email.label).fill("test@example.com");
    await form.getByLabel(contact.form.message.label).fill("Hello");
    return form;
  };

  test("an empty submit names each missing field and focuses the first, without sending", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/contact", (route) => {
      calls++;
      return route.fulfill({ json: { ok: true } });
    });
    await page.goto("/");
    const form = page.getByRole("form", { name: contact.form.label });
    await form.getByRole("button", { name: contact.form.submit }).click();
    const name = form.getByLabel(contact.form.name.label);
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription(contact.form.fieldErrors.name);
    await expect(form.getByText(contact.form.fieldErrors.email)).toBeVisible();
    await expect(form.getByText(contact.form.fieldErrors.message)).toBeVisible();
    expect(calls).toBe(0);
  });

  test("a sent message swaps the form for a thank-you that names the sender", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/api/contact", async (route) => {
      sent = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto("/");
    const form = await fill(page);
    await form.getByText(contact.form.intents[0]!.label).click();
    await form.getByRole("button", { name: contact.form.submit }).click();
    const thanks = page.getByRole("status").filter({ hasText: "Test Person" });
    await expect(thanks).toHaveText(contact.form.success.replace("{name}", "Test Person"));
    await expect(thanks).toBeFocused();
    expect(sent).toMatchObject({ name: "Test Person", email: "test@example.com", message: "Hello", intent: contact.form.intents[0]!.value, website: "" });
  });

  test("a failed send keeps the message and says to email instead", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 502, json: { error: "Couldn't send" } }));
    await page.goto("/");
    const form = await fill(page);
    await form.getByRole("button", { name: contact.form.submit }).click();
    await expect(form.getByRole("alert")).toHaveText(contact.form.error);
    await expect(page).toHaveURL(/\/$/);
    await expect(form.getByLabel(contact.form.message.label)).toHaveValue("Hello");
  });
});

test.describe("phone menu", () => {
  test("opens a sheet, closes on Esc with focus back, and a link closes it", async ({ page, isMobile }) => {
    test.skip(!isMobile, "desktop shows the links inline");
    await page.goto("/");
    const open = page.getByRole("button", { name: site.nav.openMenu });
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await open.click();
    const sheet = page.getByRole("dialog", { name: site.nav.label });
    await expect(sheet).toBeVisible();
    await expect(open).toHaveAttribute("aria-expanded", "true");
    // The links, "Let's talk" and the résumé
    await expect(sheet.getByRole("link")).toHaveCount(site.nav.links.length + 2);
    await expect(sheet.getByRole("link", { name: hero.ctas.resume.label })).toHaveAttribute("href", hero.ctas.resume.href);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await sheet.getByRole("link", { name: site.nav.links[0]!.label, exact: true }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(new RegExp(site.nav.links[0]!.href + "$"));
  });
});

test("the header marks the section being read, and steps its button back at Contact", async ({ page }) => {
  // Jump instantly: the page scrolls smoothly, and a long glide would only slow the test down
  const jump = (id: string) => page.evaluate((el) => document.getElementById(el)?.scrollIntoView({ behavior: "instant" }), id);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: site.nav.label });
  await jump("experience");
  await expect(nav.locator("a[aria-current=location]").first()).toHaveAttribute("href", "#experience");
  await jump("contact");
  await expect(nav.getByRole("link", { name: site.nav.cta.label })).toHaveAttribute("aria-current", "location");
});

test("the form's privacy link opens /privacy, whose header leads back to home sections", async ({ page, isMobile }) => {
  test.skip(isMobile, "the header links are checked on desktop; the phone menu reuses them");
  await page.goto("/");
  await page.getByRole("link", { name: contact.form.privacy.label }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  const nav = page.getByRole("navigation", { name: site.nav.label });
  await expect(nav.getByRole("link", { name: site.nav.links[0]!.label, exact: true })).toHaveAttribute("href", "/#work");
  await expect(nav.locator("[aria-current]")).toHaveCount(0);
});
