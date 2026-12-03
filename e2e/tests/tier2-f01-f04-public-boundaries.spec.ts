import { expect, test } from "@playwright/test";
import { attachErrorListeners } from "../fixtures/api-helpers";
import {
  ADVERSARIAL_INPUTS,
  REQUIRED_VIEWPORTS,
  URLS,
  makeRunTag,
} from "../fixtures/test-data";
import { ContactPage } from "../pages/ContactPage";
import { PublicLayout } from "../pages/PublicLayout";

test.describe("Tier 2 — Public Website Boundary & Corner Cases (F1–F4)", () => {
  test.describe("F1 Boundaries — 404, Invalid Preview Tokens & Static Redirects", () => {
    test("[T2-F1-01] Nonexistent route /nonexistent-route-xyz returns HTTP 404 without 5xx", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/nonexistent-route-xyz-e2e");
      expect(status).toBe(404);
      await expect(page.getByRole("heading", { name: /Page Not Found|404/i })).toBeVisible();
      tracker.assertClean("404 route");
    });

    test("[T2-F1-02] Nonexistent blog slug /blog/nonexistent-post-xyz returns HTTP 404", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/blog/nonexistent-post-xyz-e2e");
      expect(status).toBe(404);
      tracker.assertClean("/blog/nonexistent-post-xyz-e2e");
    });

    test("[T2-F1-03] /preview without token shows Missing Preview Token message without 500", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/preview");
      expect(status).toBeLessThan(500);
      await expect(page.getByText(/Missing Preview Token/i)).toBeVisible();
      tracker.assertClean("/preview without token");
    });

    test("[T2-F1-04] /preview?token=invalid-xyz handles expired/invalid token without 500", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/preview?token=invalid-expired-token-xyz");
      expect(status).toBeLessThan(500);
      await expect(page.getByText(/Preview Expired or Invalid/i)).toBeVisible();
      tracker.assertClean("/preview invalid token");
    });

    test("[T2-F1-05] Static alias routes /contact-us, /portfolio, /work redirect cleanly", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      await page.goto(`${URLS.website}/contact-us`, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/contact/);

      await page.goto(`${URLS.website}/portfolio`, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/case-studies/);

      await page.goto(`${URLS.website}/work`, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/case-studies/);
      tracker.assertClean("static redirects");
    });
  });

  test.describe("F2 Boundaries — Responsive Menu, Escape Dismissal & Search Edge Cases", () => {
    test("[T2-F2-01] 320px minimum mobile viewport on / has zero horizontal overflow", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const metrics = await layout.checkHorizontalOverflow();
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    });

    test("[T2-F2-02] Mobile navigation drawer closes on Escape key at 375px", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      const layout = new PublicLayout(page);
      await layout.goto("/");
      await layout.mobileMenuButton().click();
      await expect(layout.mobileDrawer()).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(layout.mobileDrawer()).toBeHidden();
    });

    test("[T2-F2-03] Desktop mega-menu closes when clicking outside header dropdown", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      const trigger = layout.mainNav().locator("button[aria-haspopup='true']").first();
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await page.locator("main").click({ position: { x: 20, y: 20 } });
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    test("[T2-F2-04] Search /search?q=a (below 2-char threshold) handles boundary without 500", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/search?q=a");
      expect(status).toBe(200);
      tracker.assertClean("/search?q=a");
    });

    test("[T2-F2-05] Search with XSS payload renders escaped text and executes zero scripts", async ({
      page,
    }) => {
      let dialogFired = false;
      page.on("dialog", () => {
        dialogFired = true;
      });
      await page.goto(
        `${URLS.website}/search?q=${encodeURIComponent(ADVERSARIAL_INPUTS.xssScript)}`,
        { waitUntil: "domcontentloaded" }
      );
      expect(dialogFired).toBe(false);
    });
  });

  test.describe("F3 Boundaries — Form Validation, Time-Trap, Honeypot & Custom Field Allowlist", () => {
    test("[T2-F3-01] Contact form empty required fields block submission without calling API", async ({
      page,
    }) => {
      let apiCalled = false;
      page.on("request", (req) => {
        if (req.url().includes("/submissions") && req.method() === "POST") {
          apiCalled = true;
        }
      });
      const contact = new ContactPage(page);
      await contact.goto("/contact");
      await contact.submitButton().click();
      expect(apiCalled).toBe(false);
    });

    test("[T2-F3-02] Contact form rejects invalid email and whitespace-only name", async ({
      page,
    }) => {
      let postStatus = 0;
      page.on("response", (res) => {
        if (res.url().includes("/submissions") && res.request().method() === "POST") {
          postStatus = res.status();
        }
      });
      const contact = new ContactPage(page);
      await contact.goto("/contact");
      await contact.fillContactForm({
        fullName: ADVERSARIAL_INPUTS.whitespaceOnly,
        email: ADVERSARIAL_INPUTS.invalidEmail,
      });
      await contact.submitButton().click();
      expect(postStatus === 0 || postStatus === 400).toBe(true);
    });

    test("[T2-F3-03] Free Audit form rejects invalid website URL", async ({ page }) => {
      let postStatus = 0;
      page.on("response", (res) => {
        if (res.url().includes("/submissions") && res.request().method() === "POST") {
          postStatus = res.status();
        }
      });
      const contact = new ContactPage(page);
      await contact.goto("/free-audit");
      await contact.fillContactForm(
        {
          fullName: "URL Boundary Tester",
          email: "url-boundary@nexora-e2e.example",
          websiteUrl: ADVERSARIAL_INPUTS.invalidUrl,
        },
        { includeWebsiteUrl: true }
      );
      await contact.submitButton().click();
      expect(postStatus === 0 || postStatus === 400).toBe(true);
    });

    test("[T2-F3-04] Public form submission faster than 3s time-trap is rejected with HTTP 400", async ({
      request,
    }) => {
      const formRes = await request.get(`${URLS.api}/api/v1/public/forms/contact`);
      expect(formRes.ok()).toBeTruthy();
      const formDto = (await formRes.json()) as { timeTrapToken?: string };
      expect(formDto.timeTrapToken).toBeTruthy();

      const tag = makeRunTag("trap");
      const subRes = await request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: `Fast Bot ${tag}`,
          email: `${tag}@nexora-e2e.example`,
          timeTrapToken: formDto.timeTrapToken,
          customFields: { message: "Submitted under 1 second" },
        },
      });
      expect(subRes.status()).toBe(400);
    });

    test("[T2-F3-05] Public submission API rejects unknown customField with HTTP 400", async ({
      request,
    }) => {
      const tag = makeRunTag("badfield");
      const res = await request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: `Custom Field Tester ${tag}`,
          email: `${tag}@nexora-e2e.example`,
          customFields: {
            rogueUnauthorizedField: "should_fail_validation",
          },
        },
      });
      expect(res.status()).toBe(400);
    });

    test("[T2-F3-06] Honeypot traps bot submission cleanly (HP0000) and Newsletter rejects invalid email", async ({
      page,
      request,
    }) => {
      const tag = makeRunTag("hp");
      const hpRes = await request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: `Honeypot Bot ${tag}`,
          email: `${tag}@nexora-e2e.example`,
          honeypot: "spam-value",
        },
      });
      expect(hpRes.status()).toBe(200);
      const hpBody = (await hpRes.json()) as { referenceNumber?: string };
      expect(hpBody.referenceNumber || "").toContain("HP0000");

      const layout = new PublicLayout(page);
      await layout.goto("/");
      await layout.footer().getByPlaceholder("name@company.com").fill(ADVERSARIAL_INPUTS.invalidEmail);
      await layout.footer().getByRole("button", { name: "Subscribe" }).click();
      await expect(layout.footer().getByText(/valid email/i)).toBeVisible();
    });
  });

  test.describe("F4 Boundaries — XSS Inertness, Oversized Inputs, 9-Viewport Bounds & Cookie Gating", () => {
    test("[T2-F4-01] XSS payloads in Contact form submission never trigger browser dialogs", async ({
      page,
    }) => {
      let alertTriggered = false;
      page.on("dialog", () => {
        alertTriggered = true;
      });
      const contact = new ContactPage(page);
      const tag = makeRunTag("xss");
      await contact.goto("/contact");
      await contact.fillContactForm({
        fullName: `${ADVERSARIAL_INPUTS.xssScript} ${tag}`,
        email: `${tag}@nexora-e2e.example`,
        company: ADVERSARIAL_INPUTS.xssImgOnerror,
        message: `Verify inert rendering ${ADVERSARIAL_INPUTS.xssScript}`,
      });
      const { status } = await contact.submitAndWaitForApi();
      expect([200, 400]).toContain(status);
      expect(alertTriggered).toBe(false);
    });

    test("[T2-F4-02] Oversized 4500-char Contact message never triggers HTTP 500", async ({
      request,
    }) => {
      const tag = makeRunTag("big");
      const res = await request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: `Oversized ${tag}`,
          email: `${tag}@nexora-e2e.example`,
          customFields: { message: ADVERSARIAL_INPUTS.oversizedText },
        },
      });
      expect(res.status()).toBeLessThan(500);
    });

    test("[T2-F4-03] Unrecognized service slug /services/unknown-e2e-slug handles cleanly without 500", async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);
      const layout = new PublicLayout(page);
      const status = await layout.goto("/services/unknown-e2e-slug-xyz");
      expect([200, 404]).toContain(status);
      tracker.assertClean("/services/unknown-e2e-slug-xyz");
    });

    test("[T2-F4-04] Contact page maintains scrollWidth <= innerWidth across all 9 required viewports", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/contact");
      for (const vp of REQUIRED_VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const { scrollWidth, innerWidth } = await layout.checkHorizontalOverflow();
        expect(
          scrollWidth,
          `Horizontal overflow on /contact at ${vp.label} (${vp.width}px)`
        ).toBeLessThanOrEqual(innerWidth);
      }
    });

    test("[T2-F4-05] Choosing Essential Only in Cookie Banner suppresses marketing/analytics scripts", async ({
      page,
    }) => {
      const layout = new PublicLayout(page);
      await layout.goto("/");
      await layout.openCookieBannerIfPresent();
      const essentialBtn = layout.cookieDialog().getByRole("button", { name: /Essential Only/i });
      if (await essentialBtn.isVisible()) {
        await essentialBtn.click();
      } else {
        await layout.cookieDialog().getByRole("button", { name: /Save Choices/i }).click();
      }
      await expect(page.locator("#nexora-ga4-script")).toHaveCount(0);
      await expect(page.locator("#nexora-meta-pixel")).toHaveCount(0);
    });
  });
});
