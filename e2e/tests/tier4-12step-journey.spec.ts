import { expect, test } from "@playwright/test";
import {
  AdminApiClient,
  type CmsPageDetail,
  type SiteSettingsRecord,
  attachErrorListeners,
  waitForWebsiteSettingsPropagation,
} from "../fixtures/api-helpers";
import { ensureOwnerStorageState } from "../fixtures/auth";
import {
  HOMEPAGE_VISIBILITY_KEYS,
  URLS,
  makeRunTag,
  makeTestLead,
} from "../fixtures/test-data";
import { AdminApp } from "../pages/AdminApp";
import { ContactPage } from "../pages/ContactPage";
import { PublicLayout } from "../pages/PublicLayout";

test.describe("Tier 4 — Complete 12-Step Visitor-to-Admin-to-Website Journey (R5)", () => {
  test("[T4-12STEP] End-to-end 12-step visitor inquiry -> Admin CRM & dynamic CMS/Settings -> Website reflection", async ({
    browser,
  }) => {
    const ownerStatePath = await ensureOwnerStorageState(browser);
    const admCtx = await browser.newContext({ storageState: ownerStatePath });
    const admApi = new AdminApiClient(admCtx.request);
    const initialSettings: SiteSettingsRecord = await admApi.snapshotSiteSettings();
    const initialHomePage: CmsPageDetail | null = await admApi.findPageBySlug("home");
    const initialServicesPage: CmsPageDetail | null = await admApi.findPageBySlug("services");

    const pubCtx = await browser.newContext();
    const pubPage = await pubCtx.newPage();
    const admPage = await admCtx.newPage();
    const pubTracker = attachErrorListeners(pubPage);
    const admTracker = attachErrorListeners(admPage);

    const tag = makeRunTag("12step");
    const lead = makeTestLead(tag);
    let submittedLeadId = "";
    let createdPageId = "";

    try {
      await test.step("Step 1: Public visitor browses Home, About, Services & navigates via header", async () => {
        const layout = new PublicLayout(pubPage);
        expect(await layout.goto("/")).toBe(200);
        await expect(pubPage.locator("h1").first()).toBeVisible();
        await layout.dismissCookieBannerAcceptAll();

        expect(await layout.goto("/about")).toBe(200);
        expect(await layout.goto("/services")).toBe(200);
        await expect(pubPage.getByPlaceholder(/Search capabilities/i)).toBeVisible();
      });

      await test.step("Step 2: Visitor submits genuine inquiry on /contact (respecting 3s time-trap)", async () => {
        const contact = new ContactPage(pubPage);
        await contact.goto("/contact");
        await contact.fillContactForm(lead);
        const { status, body } = await contact.submitAndWaitForApi();
        expect(status).toBe(200);
        expect(body.success).toBe(true);
        submittedLeadId = String(body.submissionId || "");
      });

      await test.step("Step 3: Admin logs in and verifies Dashboard genuine KPIs (zero excluded modules)", async () => {
        await admPage.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        await expect(admPage.getByRole("heading", { name: /Executive Overview/i })).toBeVisible();
        await expect(admPage.getByText("Inbound Inquiries")).toBeVisible();
        await expect(admPage.locator("aside")).not.toContainText(/\b(Tasks|Quotations|Invoices)\b/i);
      });

      await test.step("Step 4: Admin locates visitor inquiry in /leads, updates stage & adds internal note", async () => {
        const admin = new AdminApp(admPage);
        await admin.openLeadDossierBySearch(lead.email);
        const stageSelect = admPage.locator("select").filter({ hasText: /Qualified/i }).first();
        await stageSelect.selectOption({ label: "Qualified (SQL)" });

        await admPage.getByRole("button", { name: /Outreach & Follow-up/i }).click();
        await admPage.getByPlaceholder(/Add qualification notes/i).fill(`12-step note ${tag}`);
        await admPage.getByRole("button", { name: /Post Note/i }).click();
      });

      await test.step("Step 5: Admin updates Website Identity, Theme & Announcement Bar", async () => {
        const tokens = initialSettings.themeTokensJson
          ? (JSON.parse(initialSettings.themeTokensJson) as Record<string, unknown>)
          : {};
        tokens.animationMode = "reduced";
        await admApi.patch("/api/v1/admin/settings", {
          companyName: `Nexora 12Step ${tag}`,
          themeTokensJson: JSON.stringify(tokens),
          announcementBarJson: JSON.stringify({
            enabled: true,
            autoplay: false,
            items: [
              {
                id: tag,
                badge: "LIVE",
                text: `12-Step Journey Announcement ${tag}`,
                linkText: "Explore",
                linkUrl: "/services",
                enabled: true,
              },
            ],
          }),
        });
      });

      await test.step("Step 6: Admin configures homepage section visibility toggles & SEO robotsDisallowPaths", async () => {
        const vis = initialSettings.sectionVisibilityJson
          ? (JSON.parse(initialSettings.sectionVisibilityJson) as Record<string, unknown>)
          : {};
        for (const k of HOMEPAGE_VISIBILITY_KEYS) {
          if (typeof vis[k] !== "boolean") vis[k] = true;
        }
        vis.showFaq = false;
        vis.robotsDisallowPaths = `/preview, /api/, /e2e-private-${tag}`;
        await admApi.patch("/api/v1/admin/settings", {
          sectionVisibilityJson: JSON.stringify(vis),
        });
      });

      await test.step("Step 7: Admin adds a service in Services Catalog and publishes", async () => {
        await admPage.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await admPage.getByRole("button", { name: /Add Service/i }).click();
        const dialog = admPage.getByRole("dialog");
        await dialog.locator('input[name="title"]').fill(`12Step Service ${tag}`);
        await dialog.locator('textarea[name="description"]').fill(`End-to-end service ${tag}`);
        await dialog.locator('input[name="link"]').fill(`/services/e2e-${tag}`);
        await dialog.getByRole("button", { name: /Add|Save/i }).last().click();
        await admPage.getByRole("button", { name: /Save Changes/i }).click();
      });

      await test.step("Step 8: Admin creates, previews, and publishes a CMS landing page + 301 redirect", async () => {
        const created = (await (
          await admApi.post("/api/v1/admin/pages", {
            title: `12Step Page ${tag}`,
            slug: `e2e-12step-${tag}`,
            locale: "en",
          })
        ).json()) as { id: string; versionToken?: string };
        createdPageId = created.id;

        await admApi.put(`/api/v1/admin/pages/${createdPageId}/draft`, {
          title: `12Step Page ${tag}`,
          isEnabled: true,
          metaTitle: `12Step Meta ${tag}`,
          versionToken: created.versionToken,
          blocks: [
            {
              id: "hero-12",
              type: "Hero",
              displayOrder: 0,
              isVisible: true,
              content: { headline: `12Step Published Hero ${tag}` },
            },
          ],
        });
        await admApi.post(`/api/v1/admin/pages/${createdPageId}/publish`, {});

        await admApi.patch("/api/v1/admin/settings", {
          redirectRulesJson: JSON.stringify([
            {
              id: tag,
              fromPath: `/go-${tag}`,
              toPath: `/e2e-12step-${tag}`,
              statusCode: 301,
              isActive: true,
            },
          ]),
        });
      });

      await test.step("Step 9: Admin reloads /leads and /settings to confirm backend persistence", async () => {
        const admin = new AdminApp(admPage);
        await admin.openLeadDossierBySearch(lead.email);
        await admPage.getByRole("button", { name: /Compliance & Log/i }).click();
        await expect(admPage.getByText(`12-step note ${tag}`)).toBeVisible({ timeout: 10_000 });

        await admPage.goto(`${URLS.admin}/settings`, { waitUntil: "domcontentloaded" });
        await expect(admPage.locator(`input[value="Nexora 12Step ${tag}"]`)).toBeVisible();
      });

      await test.step("Step 10: Public website reflects updated announcement, animation mode, service, and robots.txt", async () => {
        await waitForWebsiteSettingsPropagation(admCtx.request, (s) =>
          String(s.announcementBarJson || "").includes(`12-Step Journey Announcement ${tag}`)
        );
        await pubPage.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
        await expect(pubPage.locator("html")).toHaveAttribute("data-animation-mode", "reduced");
        await expect(pubPage.getByText(`12-Step Journey Announcement ${tag}`)).toBeVisible();

        await pubPage.goto(`${URLS.website}/services`, { waitUntil: "domcontentloaded" });
        await expect(pubPage.getByText(`12Step Service ${tag}`)).toBeVisible({ timeout: 15_000 });

        const robotsTxt = await (await pubCtx.request.get(`${URLS.website}/robots.txt`)).text();
        expect(robotsTxt).toContain(`/e2e-private-${tag}`);
      });

      await test.step("Step 11: Public 301 redirect routes visitor to newly published CMS page", async () => {
        await expect
          .poll(
            async () => {
              await pubPage.goto(`${URLS.website}/go-${tag}`, { waitUntil: "domcontentloaded" });
              return pubPage.url();
            },
            { timeout: 20_000, intervals: [1000, 1500] }
          )
          .toContain(`/e2e-12step-${tag}`);
        await expect(pubPage.getByText(`12Step Published Hero ${tag}`)).toBeVisible();
      });

      await test.step("Step 12: Zero console/pageerror/5xx errors occurred across entire journey", async () => {
        pubTracker.assertClean("12-Step Public Journey");
        admTracker.assertClean("12-Step Admin Journey");
      });
    } finally {
      await admApi.restoreSiteSettings(initialSettings);
      if (initialHomePage) await admApi.restorePage(initialHomePage);
      if (initialServicesPage) await admApi.restorePage(initialServicesPage);
      if (createdPageId) await admApi.delete(`/api/v1/admin/pages/${createdPageId}`);
      if (submittedLeadId) await admApi.delete(`/api/v1/admin/leads/${submittedLeadId}`);
      await pubCtx.close();
      await admCtx.close();
    }
  });
});
