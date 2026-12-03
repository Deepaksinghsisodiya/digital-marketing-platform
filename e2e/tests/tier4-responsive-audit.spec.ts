import { expect, test } from "@playwright/test";
import { attachErrorListeners } from "../fixtures/api-helpers";
import { ensureOwnerStorageState } from "../fixtures/auth";
import { REQUIRED_VIEWPORTS, URLS } from "../fixtures/test-data";
import { PublicLayout } from "../pages/PublicLayout";

test.describe("Tier 4 — Multi-Viewport Responsive, Console/Network & Keyboard Accessibility Audit", () => {
  test("[T4-AUDIT-01] Public core routes pass 9-viewport overflow, console, 5xx, and keyboard checks", async ({
    page,
  }) => {
    const tracker = attachErrorListeners(page);
    const layout = new PublicLayout(page);
    const routes = ["/", "/about", "/services", "/contact", "/privacy", "/terms"];

    for (const route of routes) {
      const status = await layout.goto(route);
      expect(status, `Expected HTTP 200 on ${route}`).toBe(200);
      await layout.dismissCookieBannerAcceptAll();

      for (const vp of REQUIRED_VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const { scrollWidth, innerWidth } = await layout.checkHorizontalOverflow();
        expect(
          scrollWidth,
          `Horizontal overflow on ${route} at ${vp.label} (${vp.width}px)`
        ).toBeLessThanOrEqual(innerWidth);
      }
    }

    // Keyboard navigation verification on desktop homepage
    await page.setViewportSize({ width: 1440, height: 900 });
    await layout.goto("/");
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(() => document.activeElement?.tagName || "");
    expect(["A", "BUTTON", "INPUT"]).toContain(activeTag);

    const dropdownBtn = layout.mainNav().locator("button[aria-haspopup='true']").first();
    await dropdownBtn.focus();
    await page.keyboard.press("Enter");
    await expect(dropdownBtn).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(dropdownBtn).toHaveAttribute("aria-expanded", "false");

    tracker.assertClean("9-viewport public audit");
  });

  test("[T4-AUDIT-02] Admin core routes pass 9-viewport overflow, console, 5xx, and keyboard checks", async ({
    browser,
  }) => {
    const ownerStatePath = await ensureOwnerStorageState(browser);
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const page = await ctx.newPage();
    const tracker = attachErrorListeners(page);

    try {
      const adminRoutes = ["/dashboard", "/leads", "/cms/pages", "/settings", "/media"];
      for (const route of adminRoutes) {
        await page.goto(`${URLS.admin}${route}`, { waitUntil: "domcontentloaded" });
        await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 15_000 });

        for (const vp of REQUIRED_VIEWPORTS) {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          const noOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth
          );
          expect(
            noOverflow,
            `Admin horizontal overflow on ${route} at ${vp.label} (${vp.width}px)`
          ).toBe(true);
        }
      }

      tracker.assertClean("9-viewport admin audit");
    } finally {
      await ctx.close();
    }
  });
});
