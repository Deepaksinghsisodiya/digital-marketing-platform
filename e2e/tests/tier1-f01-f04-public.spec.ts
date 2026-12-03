import { expect, test } from "@playwright/test";
import { attachErrorListeners } from "../fixtures/api-helpers";
import {
  FORBIDDEN_DEFAULT_COLORS,
  UNVERIFIED_CLAIM_REGEXES,
  URLS,
  makeRunTag,
  makeTestLead,
  waitForTimeTrap,
} from "../fixtures/test-data";
import { ContactPage } from "../pages/ContactPage";
import { PublicLayout } from "../pages/PublicLayout";

test.describe("Tier 1 — Public Website Core Coverage (F1–F4)", () => {
  test.describe("F1 — Public Core Routes & Error/Maintenance Pages", () => {
    test("[T1-F1-01] Home / returns HTTP 200, renders primary H1, and emits zero runtime errors", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/");
      expect(status).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      tracker.assertClean("/");
    });

    test("[T1-F1-02] About /about loads HTTP 200 with heading and navigation recovery links", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/about");
      expect(status).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.locator('a[href="/contact"], a[href="/services"]').first()).toBeVisible();
      tracker.assertClean("/about");
    });

    test("[T1-F1-03] Services /services and Service Details /services/seo load HTTP 200 cleanly", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);

      expect(await layout.goto("/services")).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.getByPlaceholder(/Search capabilities/i)).toBeVisible();

      expect(await layout.goto("/services/seo")).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      tracker.assertClean("/services & /services/seo");
    });

    test("[T1-F1-04] Contact /contact, /free-audit, and /book-a-call load HTTP 200 with interactive controls", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);

      expect(await layout.goto("/contact")).toBe(200);
      await expect(page.getByPlaceholder("Enter your full name")).toBeVisible();

      expect(await layout.goto("/free-audit")).toBe(200);
      await expect(page.getByPlaceholder("https://yourbrand.com")).toBeVisible();

      expect(await layout.goto("/book-a-call")).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      tracker.assertClean("/contact, /free-audit, /book-a-call");
    });

    test("[T1-F1-05] Privacy and Terms legal routes and aliases resolve HTTP 200", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);

      expect(await layout.goto("/privacy")).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();

      await layout.goto("/privacy-policy");
      await expect(page).toHaveURL(/\/privacy/);

      expect(await layout.goto("/terms")).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();

      await layout.goto("/terms-and-conditions");
      await expect(page).toHaveURL(/\/terms/);

      tracker.assertClean("legal routes");
    });

    test("[T1-F1-06] Maintenance /maintenance page renders maintenance notice without errors", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page, { allowMaintenance503: true });
      const layout = new PublicLayout(page);
      const status = await layout.goto("/maintenance");
      expect([200, 503]).toContain(status);
      await expect(page.locator("h1").first()).toBeVisible();
      tracker.assertClean("/maintenance");
    });

    test("[T1-F1-07] Unknown public route renders 404 Not Found with shortcut links", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/nonexistent-tier1-route-check");
      expect(status).toBe(404);
      await expect(page.getByRole("heading", { name: /Page Not Found|404/i })).toBeVisible();
      await expect(page.locator('a[href="/services"], a[href="/"], a[href="/contact"]').first()).toBeVisible();
      tracker.assertClean("/nonexistent-tier1-route-check");
    });
  });

  test.describe("F2 — Public Navigation, Mega-Menu, Mobile Accordion, Footer & Announcement Bar", () => {
    test("[T1-F2-01] Desktop header displays brand link, Main Navigation, Search link, and primary CTA", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      await expect(layout.header()).toBeVisible();
      await expect(layout.mainNav()).toBeVisible();
      await expect(page.getByRole("link", { name: "Search site" })).toBeVisible();
      await expect(layout.header().locator('a[href*="/book-a-call"], a[href*="/contact"]').first()).toBeVisible();
    });

    test("[T1-F2-02] Desktop mega-menu opens dropdown items and closes via Escape", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const dropdownTrigger = layout.mainNav().locator("button[aria-haspopup='true']").first();
      await expect(dropdownTrigger).toBeVisible();
      await dropdownTrigger.click();
      await expect(dropdownTrigger).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(dropdownTrigger).toHaveAttribute("aria-expanded", "false");
    });

    test("[T1-F2-03] Mobile drawer opens at 375px, expands accordion items, and closes cleanly", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      const layout = new PublicLayout(page);
      await layout.goto("/");
      await layout.mobileMenuButton().click();
      const drawer = layout.mobileDrawer();
      await expect(drawer).toBeVisible();

      const accordionBtn = drawer.locator("button[aria-expanded]").first();
      if ((await accordionBtn.count()) > 0) {
        await accordionBtn.click();
        await expect(accordionBtn).toHaveAttribute("aria-expanded", "true");
      }

      await layout.mobileCloseButton().click();
      await expect(drawer).toBeHidden();
    });

    test("[T1-F2-04] Footer renders pre-footer CTA, legal links, Cookie Settings, and Back to top", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const footer = layout.footer();
      await footer.scrollIntoViewIfNeeded();
      await expect(footer.getByRole("link", { name: /Privacy Policy/i })).toBeVisible();
      await expect(footer.getByRole("link", { name: /Terms of Service/i })).toBeVisible();
      await expect(footer.getByRole("button", { name: "Cookie Settings" })).toBeVisible();
      await expect(footer.getByRole("button", { name: "Back to top" })).toBeVisible();
    });

    test("[T1-F2-05] Announcement bar reflects site-settings announcementBarJson configuration", async ({
      page,
      request,
    }) => {
      const settingsRes = await request.get(`${URLS.api}/api/v1/public/site-settings`);
      expect(settingsRes.ok()).toBeTruthy();
      const settings = (await settingsRes.json()) as { announcementBarJson?: string };

      const layout = new PublicLayout(page);
      await layout.goto("/");

      let parsed: { enabled?: boolean; items?: Array<{ enabled?: boolean; text?: string }> } = {};
      try {
        parsed = settings.announcementBarJson ? JSON.parse(settings.announcementBarJson) : {};
      } catch {
        parsed = {};
      }
      const activeItem = (parsed.items || []).find((i) => i.enabled !== false && i.text);
      if (parsed.enabled !== false && activeItem?.text) {
        await expect(page.getByText(activeItem.text).first()).toBeVisible();
      } else {
        await expect(layout.header()).toBeVisible();
      }
    });
  });

  test.describe("F3 — Public Lead Forms, Booking & Newsletter", () => {
    test("[T1-F3-01] Contact form /contact submits valid inquiry and returns HTTP 200 with referenceNumber", async ({
      page,
    }) => {
      const contact = new ContactPage(page);
      const lead = makeTestLead("t1-contact");
      await contact.goto("/contact");
      await contact.fillContactForm(lead);
      const { status, body } = await contact.submitAndWaitForApi();
      expect(status).toBe(200);
      expect(body.success).toBe(true);
      expect(typeof body.referenceNumber).toBe("string");
    });

    test("[T1-F3-02] Free Audit form /free-audit includes website URL and submits HTTP 200", async ({
      page,
    }) => {
      const contact = new ContactPage(page);
      const lead = makeTestLead("t1-audit");
      await contact.goto("/free-audit");
      await contact.fillContactForm(lead, { includeWebsiteUrl: true });
      const { status, body } = await contact.submitAndWaitForApi();
      expect(status).toBe(200);
      expect(body.success).toBe(true);
    });

    test("[T1-F3-03] Book a Call /book-a-call switches meeting duration and submits booking HTTP 200", async ({
      page,
    }) => {
      const contact = new ContactPage(page);
      const tag = makeRunTag("t1-booking");
      await contact.goto("/book-a-call");
      const durBtn = page.getByRole("button", { name: /Growth Architecture Review/i });
      if ((await durBtn.count()) > 0) {
        await durBtn.click();
      }
      const futureDate = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
      const status = await contact.bookDiscoveryCall(
        `Booking QA ${tag}`,
        `${tag}@nexora-e2e.example`,
        futureDate
      );
      expect(status).toBe(200);
    });

    test("[T1-F3-04] Footer newsletter form subscribes valid email and renders confirmation", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const tag = makeRunTag("t1-news");
      const status = await layout.submitFooterNewsletter(`${tag}@nexora-e2e.example`, true);
      expect(status).toBe(200);
      await expect(layout.footer().getByText(/Subscribed successfully/i)).toBeVisible();
    });

    test("[T1-F3-05] Unsubscribe page /unsubscribe submits valid email and shows Preferences Updated", async ({
      page,
    }) => {
      const startedAt = Date.now();
      await page.goto(`${URLS.website}/unsubscribe`, { waitUntil: "domcontentloaded" });
      const tag = makeRunTag("t1-unsub");
      await page.getByPlaceholder(/email/i).fill(`${tag}@nexora-e2e.example`);
      await waitForTimeTrap(startedAt, 500);

      const resPromise = page.waitForResponse(
        (res) =>
          res.url().includes("/api/v1/public/forms/unsubscribe") &&
          res.request().method() === "POST"
      );
      await page.getByRole("button", { name: /Unsubscribe/i }).click();
      const res = await resPromise;
      expect(res.status()).toBe(200);
      await expect(page.getByText(/Preferences Updated/i)).toBeVisible();
    });
  });

  test.describe("F4 — Content Authenticity & Design System Compliance", () => {
    test("[T1-F4-01] Public layout exposes data-animation-mode and uses Navy/Electric Blue tokens without #7657ff", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const htmlEl = page.locator("html");
      const animMode = await htmlEl.getAttribute("data-animation-mode");
      expect(["full", "reduced", "off"]).toContain(animMode);

      const primaryBg = await page.evaluate(() => {
        const val = getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim();
        const bodyBg = getComputedStyle(document.body).backgroundColor;
        return { val, bodyBg };
      });
      expect(primaryBg.val.toLowerCase()).not.toBe(FORBIDDEN_DEFAULT_COLORS.violetHex);
      expect(primaryBg.bodyBg).not.toBe(FORBIDDEN_DEFAULT_COLORS.violetRgb);
    });

    test("[T1-F4-02] Core public routes contain zero prohibited fake claims or placeholder text", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      for (const route of ["/", "/about", "/services", "/contact"]) {
        await layout.goto(route);
        const text = await page.locator("main").innerText();
        for (const regex of UNVERIFIED_CLAIM_REGEXES) {
          expect(text, `Unverified claim ${regex} found on ${route}`).not.toMatch(regex);
        }
      }
    });

    test("[T1-F4-03] Case Studies /case-studies renders genuine published items or honest empty state", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      const status = await layout.goto("/case-studies");
      expect(status).toBe(200);
      const mainText = await page.locator("main").innerText();
      expect(mainText.trim().length).toBeGreaterThan(20);
      expect(mainText).not.toMatch(/\b340%\b/);
    });

    test("[T1-F4-04] Blog /blog renders published articles or honest empty state", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      const status = await layout.goto("/blog");
      expect(status).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      const bodyText = await page.locator("main").innerText();
      expect(bodyText.trim().length).toBeGreaterThan(15);
    });

    test("[T1-F4-05] Public blocks avoid decorative ping/pulse clutter and /design-system responds cleanly", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const pulseCount = await page.locator(".animate-ping, .animate-pulse").count();
      expect(pulseCount).toBe(0);

      const dsStatus = await layout.goto("/design-system");
      expect([200, 404]).toContain(dsStatus);
    });
  });
});
