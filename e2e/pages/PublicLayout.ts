import { expect, type Locator, type Page } from "@playwright/test";
import { URLS, waitForTimeTrap } from "../fixtures/test-data";

export class PublicLayout {
  constructor(private readonly page: Page) {}

  async goto(path = "/"): Promise<number> {
    const target = path.startsWith("http") ? path : `${URLS.website}${path}`;
    const res = await this.page.goto(target, { waitUntil: "domcontentloaded" });
    return res?.status() ?? 0;
  }

  header(): Locator {
    return this.page.locator("header").first();
  }

  mainNav(): Locator {
    return this.page.getByRole("navigation", { name: "Main Navigation" });
  }

  footer(): Locator {
    return this.page.locator("footer").first();
  }

  mobileMenuButton(): Locator {
    return this.page.getByRole("button", { name: "Open Mobile Menu" });
  }

  mobileDrawer(): Locator {
    return this.page.getByRole("dialog", { name: "Mobile Navigation" });
  }

  mobileCloseButton(): Locator {
    return this.page.getByRole("button", { name: "Close menu" });
  }

  cookieDialog(): Locator {
    return this.page.getByRole("dialog", { name: "Cookie and Privacy Consent" });
  }

  async openCookieBannerIfPresent(): Promise<void> {
    const dialog = this.cookieDialog();
    if (await dialog.isVisible()) return;
    const settingsBtn = this.footer().getByRole("button", { name: "Cookie Settings" });
    if (await settingsBtn.isVisible()) {
      await settingsBtn.click();
    }
    await expect(dialog).toBeVisible({ timeout: 5_000 });
  }

  async dismissCookieBannerAcceptAll(): Promise<void> {
    const dialog = this.cookieDialog();
    try {
      await dialog.waitFor({ state: "visible", timeout: 2_000 });
      await dialog.getByRole("button", { name: "Accept All" }).click();
      await expect(dialog).toBeHidden();
    } catch {
      // Cookie banner did not appear or was already dismissed
    }
  }

  async submitFooterNewsletter(email: string, waitMinTimeTrap = true): Promise<number> {
    const startedAt = Date.now();
    const footer = this.footer();
    const emailInput = footer.getByPlaceholder("name@company.com");
    await emailInput.scrollIntoViewIfNeeded();
    await emailInput.fill(email);

    if (waitMinTimeTrap) {
      await waitForTimeTrap(startedAt, 3300);
    }

    const responsePromise = this.page.waitForResponse(
      (res) =>
        res.url().includes("/api/v1/public/forms/") &&
        res.url().includes("/submissions") &&
        res.request().method() === "POST"
    );

    await footer.getByRole("button", { name: "Subscribe" }).click();
    const res = await responsePromise;
    return res.status();
  }

  async checkHorizontalOverflow(): Promise<{ scrollWidth: number; innerWidth: number }> {
    return this.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
  }
}
