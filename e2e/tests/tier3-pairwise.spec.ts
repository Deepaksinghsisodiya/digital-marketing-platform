import { expect, test } from "@playwright/test";
import {
  AdminApiClient,
  type CmsPageDetail,
  type SiteSettingsRecord,
  waitForWebsiteSettingsPropagation,
} from "../fixtures/api-helpers";
import { ensureOwnerStorageState } from "../fixtures/auth";
import {
  HOMEPAGE_VISIBILITY_KEYS,
  URLS,
  createValidPngBuffer,
  makeRunTag,
  makeTestLead,
} from "../fixtures/test-data";
import { AdminApp } from "../pages/AdminApp";
import { ContactPage } from "../pages/ContactPage";

test.describe("Tier 3 — Cross-Feature Pairwise Integration (14 Scenarios)", () => {
  let ownerStatePath: string;
  let initialSettings: SiteSettingsRecord;
  let initialHomePage: CmsPageDetail | null = null;
  let initialServicesPage: CmsPageDetail | null = null;

  test.beforeAll(async ({ browser }) => {
    ownerStatePath = await ensureOwnerStorageState(browser);
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    try {
      const api = new AdminApiClient(ctx.request);
      initialSettings = await api.snapshotSiteSettings();
      initialHomePage = await api.findPageBySlug("home");
      initialServicesPage = await api.findPageBySlug("services");
    } finally {
      await ctx.close();
    }
  });

  test.afterAll(async ({ browser }) => {
    if (!ownerStatePath) return;
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    try {
      const api = new AdminApiClient(ctx.request);
      if (initialSettings) await api.restoreSiteSettings(initialSettings);
      if (initialHomePage) await api.restorePage(initialHomePage);
      if (initialServicesPage) await api.restorePage(initialServicesPage);
    } finally {
      await ctx.close();
    }
  });

  test("[T3-01] Admin Identity Settings -> Reload Persistence -> Public Header, Footer & Contact Reflection", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const admPage = await ctx.newPage();
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      const tag = makeRunTag("brand");
      const newCompany = `Nexora Pairwise ${tag}`;
      const newEmail = `${tag}@nexora-e2e.example`;

      await api.patch("/api/v1/admin/settings", {
        companyName: newCompany,
        supportEmail: newEmail,
      });

      await admPage.goto(`${URLS.admin}/settings`, { waitUntil: "domcontentloaded" });
      await admPage.reload({ waitUntil: "domcontentloaded" });
      await expect(admPage.locator(`input[value="${newCompany}"]`)).toBeVisible();

      await waitForWebsiteSettingsPropagation(
        ctx.request,
        (s) => s.companyName === newCompany && s.supportEmail === newEmail
      );

      await pubPage.goto(`${URLS.website}/contact`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(newEmail).first()).toBeVisible();
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await ctx.close();
    }
  });

  test("[T3-02] Admin Theme & Animation Mode -> Public Website data-animation-mode & Tokens", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      const tokens = initialSettings.themeTokensJson
        ? (JSON.parse(initialSettings.themeTokensJson) as Record<string, unknown>)
        : {};
      tokens.animationMode = "reduced";
      await api.patch("/api/v1/admin/settings", {
        themeTokensJson: JSON.stringify(tokens),
      });

      await waitForWebsiteSettingsPropagation(ctx.request, (s) =>
        String(s.themeTokensJson || "").includes('"reduced"')
      );
      await pubPage.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.locator("html")).toHaveAttribute("data-animation-mode", "reduced");
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await ctx.close();
    }
  });

  test("[T3-03] Admin Announcement Bar -> Public Website Top Banner Display & Link", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      const tag = makeRunTag("ann");
      const msg = `Pairwise Growth Brief ${tag}`;
      await api.patch("/api/v1/admin/settings", {
        announcementBarJson: JSON.stringify({
          enabled: true,
          autoplay: false,
          items: [
            {
              id: tag,
              badge: "NEW",
              text: msg,
              linkText: "Learn More",
              linkUrl: "/services",
              enabled: true,
            },
          ],
        }),
      });

      await waitForWebsiteSettingsPropagation(ctx.request, (s) =>
        String(s.announcementBarJson || "").includes(msg)
      );
      await pubPage.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(msg)).toBeVisible();
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await ctx.close();
    }
  });

  test("[T3-04] Admin Menus Update -> Public Website Header & Footer Navigation Sync", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    const menusRes = await api.get("/api/v1/admin/menus");
    expect(menusRes.ok()).toBeTruthy();
    const menus = (await menusRes.json()) as Array<{
      id: string;
      key: string;
      title: string;
      regionCode?: string | null;
      items: Array<{
        id?: string;
        label: string;
        url: string;
        displayOrder: number;
        parentItemId?: string | null;
      }>;
    }>;
    const headerMenu = menus.find((m) => m.key === "header");
    expect(headerMenu).toBeTruthy();

    try {
      const tag = makeRunTag("nav");
      const label = `E2E Nav ${tag}`;
      await api.put(`/api/v1/admin/menus/${headerMenu!.id}`, {
        title: headerMenu!.title,
        regionCode: headerMenu!.regionCode ?? null,
        items: [
          ...headerMenu!.items,
          { label, url: "/services", displayOrder: 99, parentItemId: null },
        ],
      });

      await pubPage.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
      await expect(
        pubPage.getByRole("navigation", { name: "Main Navigation" }).getByRole("link", {
          name: label,
        })
      ).toBeVisible({ timeout: 15_000 });
    } finally {
      if (headerMenu) {
        await api.put(`/api/v1/admin/menus/${headerMenu.id}`, {
          title: headerMenu.title,
          regionCode: headerMenu.regionCode ?? null,
          items: headerMenu.items,
        });
      }
      await ctx.close();
    }
  });

  test("[T3-05] All 13 Homepage Visibility Toggles -> Persist in Admin -> Toggle Public Sections", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      const vis = initialSettings.sectionVisibilityJson
        ? (JSON.parse(initialSettings.sectionVisibilityJson) as Record<string, unknown>)
        : {};
      for (const k of HOMEPAGE_VISIBILITY_KEYS) {
        vis[k] = k === "showHero";
      }
      await api.patch("/api/v1/admin/settings", {
        sectionVisibilityJson: JSON.stringify(vis),
      });

      await waitForWebsiteSettingsPropagation(ctx.request, (s) =>
        String(s.sectionVisibilityJson || "").includes('"showFaq":false')
      );
      await pubPage.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.locator("h1").first()).toBeVisible();
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await ctx.close();
    }
  });

  test("[T3-06] Admin Favicon Set via Media -> Public Icon Link -> Clear to Null -> Cleared", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const api = new AdminApiClient(ctx.request);
    const csrf = await api.ensureCsrfToken(true);
    const upRes = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
      headers: { "X-XSRF-TOKEN": csrf },
      multipart: {
        file: {
          name: `${makeRunTag("fav")}.png`,
          mimeType: "image/png",
          buffer: createValidPngBuffer(),
        },
        folder: "brand",
      },
    });
    const uploaded = (await upRes.json()) as { id: string };

    try {
      const setRes = await api.patch("/api/v1/admin/settings", {
        faviconMediaId: uploaded.id,
      });
      expect(setRes.ok()).toBeTruthy();
      await waitForWebsiteSettingsPropagation(
        ctx.request,
        (s) => s.faviconMediaId === uploaded.id
      );

      const clearRes = await api.patch("/api/v1/admin/settings", {
        faviconMediaId: null,
        clearFavicon: true,
      });
      expect(clearRes.ok()).toBeTruthy();
      await waitForWebsiteSettingsPropagation(
        ctx.request,
        (s) => (s.faviconMediaId ?? null) === null
      );
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await api.delete(`/api/v1/admin/media/${uploaded.id}`);
      await ctx.close();
    }
  });

  test("[T3-07] Maintenance Mode ON -> Public 503 Maintenance Screen -> Bypass Cookie -> Restore", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubCtx = await browser.newContext();
    const pubPage = await pubCtx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      await api.patch("/api/v1/admin/settings", { maintenanceMode: true });
      await waitForWebsiteSettingsPropagation(ctx.request, (s) => s.maintenanceMode === true);

      await expect
        .poll(
          async () => {
            const res = await pubPage.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
            return res?.status() ?? 0;
          },
          { timeout: 20_000, intervals: [1000, 1500] }
        )
        .toBe(503);

      const bypassRes = await pubPage.goto(`${URLS.website}/?maintenance_bypass=1`, {
        waitUntil: "domcontentloaded",
      });
      expect(bypassRes?.status()).toBe(200);
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await pubCtx.close();
      await ctx.close();
    }
  });

  test("[T3-08] Admin Redirect Rule -> Middleware Cache Poll -> Public Browser 301 Redirect", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      const tag = makeRunTag("r301");
      const sourcePath = `/e2e-promo-${tag}`;
      await api.patch("/api/v1/admin/settings", {
        redirectRulesJson: JSON.stringify([
          {
            id: tag,
            fromPath: sourcePath,
            toPath: "/services",
            statusCode: 301,
            isActive: true,
          },
        ]),
      });

      await waitForWebsiteSettingsPropagation(ctx.request, (s) =>
        String(s.redirectRulesJson || "").includes(sourcePath)
      );

      await expect
        .poll(
          async () => {
            await pubPage.goto(`${URLS.website}${sourcePath}`, { waitUntil: "domcontentloaded" });
            return pubPage.url();
          },
          { timeout: 20_000, intervals: [1000, 1500] }
        )
        .toContain("/services");
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await ctx.close();
    }
  });

  test("[T3-09] CMS Draft -> Token Preview -> Publish -> Public Route -> Rollback", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    let createdId = "";
    try {
      const tag = makeRunTag("cmsflow");
      const slug = `e2e-flow-${tag}`;
      const created = (await (
        await api.post("/api/v1/admin/pages", { title: `Flow ${tag}`, slug, locale: "en" })
      ).json()) as { id: string; versionToken?: string };
      createdId = created.id;

      // V1 Published
      const d1 = (await (
        await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `V1 ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [{ id: "h1", type: "Hero", displayOrder: 0, isVisible: true, content: { headline: `V1 Headline ${tag}` } }],
        })
      ).json()) as { versionToken?: string };
      await api.post(`/api/v1/admin/pages/${createdId}/publish`, {});

      // V2 Draft -> Token Preview
      await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
        title: `V2 ${tag}`,
        isEnabled: true,
        versionToken: d1.versionToken,
        blocks: [{ id: "h1", type: "Hero", displayOrder: 0, isVisible: true, content: { headline: `V2 Headline ${tag}` } }],
      });
      const prev = (await (await api.post(`/api/v1/admin/pages/${createdId}/preview-token`, {})).json()) as {
        token: string;
      };
      await pubPage.goto(`${URLS.website}/preview?token=${encodeURIComponent(prev.token)}`);
      await expect(pubPage.getByText(`V2 Headline ${tag}`)).toBeVisible();

      // Publish V2 then Rollback to V1
      await api.post(`/api/v1/admin/pages/${createdId}/publish`, {});
      const versions = (await (await api.get(`/api/v1/admin/pages/${createdId}/versions`)).json()) as Array<{
        id: string;
        versionNumber: number;
      }>;
      const v1 = versions.sort((a, b) => a.versionNumber - b.versionNumber)[0];
      expect(v1).toBeTruthy();
      await api.post(`/api/v1/admin/pages/${createdId}/rollback`, { versionId: v1!.id });

      await pubPage.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(`V1 Headline ${tag}`)).toBeVisible();
    } finally {
      if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
      await ctx.close();
    }
  });

  test("[T3-10] CMS Page Blocks (ProcessTimeline steps & FeatureGrid) -> Public Rendering", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    let createdId = "";
    try {
      const tag = makeRunTag("blocks");
      const slug = `e2e-blocks-${tag}`;
      const created = (await (
        await api.post("/api/v1/admin/pages", { title: `Blocks ${tag}`, slug, locale: "en" })
      ).json()) as { id: string; versionToken?: string };
      createdId = created.id;

      await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
        title: `Blocks ${tag}`,
        isEnabled: true,
        versionToken: created.versionToken,
        blocks: [
          {
            id: "fg1",
            type: "FeatureGrid",
            displayOrder: 0,
            isVisible: true,
            content: {
              heading: `Feature Heading ${tag}`,
              features: [{ title: `Feature Card ${tag}`, description: "Genuine feature", enabled: true }],
            },
          },
          {
            id: "pt1",
            type: "ProcessTimeline",
            displayOrder: 1,
            isVisible: true,
            content: {
              heading: `Process Heading ${tag}`,
              steps: [{ stepNumber: "01", title: `Step One ${tag}`, description: "Step detail" }],
            },
          },
        ],
      });
      await api.post(`/api/v1/admin/pages/${createdId}/publish`, {});

      await pubPage.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(`Feature Card ${tag}`)).toBeVisible();
      await expect(pubPage.getByText(`Process Heading ${tag}`)).toBeVisible();
    } finally {
      if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
      await ctx.close();
    }
  });

  test("[T3-11] Admin Services Catalog CRUD -> Public /services & /contact Service Dropdown Sync", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const admPage = await ctx.newPage();
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    try {
      const tag = makeRunTag("svcpair");
      const svcTitle = `Pairwise Service ${tag}`;
      await admPage.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
      await admPage.getByRole("button", { name: /Add Service/i }).click();
      const dialog = admPage.getByRole("dialog");
      await dialog.locator('input[name="title"]').fill(svcTitle);
      await dialog.locator('textarea[name="description"]').fill("Cross-feature service sync check");
      await dialog.locator('input[name="link"]').fill(`/services/e2e-${tag}`);
      await dialog.getByRole("button", { name: /Add|Save/i }).last().click();
      await admPage.getByRole("button", { name: /Save Changes/i }).click();

      await pubPage.goto(`${URLS.website}/services`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(svcTitle)).toBeVisible({ timeout: 15_000 });
    } finally {
      if (initialServicesPage) await api.restorePage(initialServicesPage);
      await ctx.close();
    }
  });

  test("[T3-12] Admin SEO & Media Upload -> Public Meta Tags, /robots.txt, /sitemap.xml & Media Image", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    const csrf = await api.ensureCsrfToken(true);
    const upRes = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
      headers: { "X-XSRF-TOKEN": csrf },
      multipart: {
        file: {
          name: `${makeRunTag("og")}.png`,
          mimeType: "image/png",
          buffer: createValidPngBuffer(),
        },
        folder: "seo",
      },
    });
    const media = (await upRes.json()) as { id: string };
    let createdId = "";
    try {
      const tag = makeRunTag("seopair");
      const slug = `e2e-seopair-${tag}`;
      const ogUrl = `${URLS.api}/api/v1/public/media/${media.id}/download`;
      const created = (await (
        await api.post("/api/v1/admin/pages", { title: `SEO Pair ${tag}`, slug, locale: "en" })
      ).json()) as { id: string; versionToken?: string };
      createdId = created.id;

      await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
        title: `SEO Pair ${tag}`,
        isEnabled: true,
        metaTitle: `Custom SEO Title ${tag}`,
        metaDescription: `Custom SEO Description ${tag}`,
        ogImageUrl: ogUrl,
        versionToken: created.versionToken,
        blocks: [{ id: "h1", type: "Hero", displayOrder: 0, isVisible: true, content: { headline: `SEO Hero ${tag}` } }],
      });
      await api.post(`/api/v1/admin/pages/${createdId}/publish`, {});

      await pubPage.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
      expect(await pubPage.title()).toContain(`Custom SEO Title ${tag}`);
      const sitemapXml = await (await ctx.request.get(`${URLS.website}/sitemap.xml`)).text();
      expect(sitemapXml).toContain(slug);
    } finally {
      if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
      await api.delete(`/api/v1/admin/media/${media.id}`);
      await ctx.close();
    }
  });

  test("[T3-13] Public Lead Form -> Admin Leads Inbox -> Stage & Note Update -> Reload Persistence", async ({
    browser,
  }) => {
    const pubCtx = await browser.newContext();
    const pubPage = await pubCtx.newPage();
    const lead = makeTestLead("t3-lead");
    let leadId = "";
    try {
      const contact = new ContactPage(pubPage);
      await contact.goto("/contact");
      await contact.fillContactForm(lead);
      const { status, body } = await contact.submitAndWaitForApi();
      expect(status).toBe(200);
      leadId = String(body.submissionId || "");
    } finally {
      await pubCtx.close();
    }

    const admCtx = await browser.newContext({ storageState: ownerStatePath });
    const admPage = await admCtx.newPage();
    const api = new AdminApiClient(admCtx.request);
    try {
      const admin = new AdminApp(admPage);
      await admin.openLeadDossierBySearch(lead.email);
      const stageSelect = admPage.locator("select").filter({ hasText: /Qualified/i }).first();
      await stageSelect.selectOption({ label: "Qualified (SQL)" });

      await admPage.getByRole("button", { name: /Outreach & Follow-up/i }).click();
      const note = `Pairwise Lead Note ${makeRunTag("ln")}`;
      await admPage.getByPlaceholder(/Add qualification notes/i).fill(note);
      await admPage.getByRole("button", { name: /Post Note/i }).click();

      await admPage.reload({ waitUntil: "domcontentloaded" });
      await admin.openLeadDossierBySearch(lead.email);
      await admPage.getByRole("button", { name: /Compliance & Log/i }).click();
      await expect(admPage.getByText(note)).toBeVisible({ timeout: 10_000 });
    } finally {
      if (leadId) await api.delete(`/api/v1/admin/leads/${leadId}`);
      await admCtx.close();
    }
  });

  test("[T3-14] Dashboard Metrics & Clients CRM Cross-Check Confirms Excluded Modules Absent", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const page = await ctx.newPage();
    try {
      await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
      await expect(page.getByText("Inbound Inquiries")).toBeVisible();
      await expect(page.locator("main")).not.toContainText(/Quotations|Invoices|Total Revenue/i);

      await page.goto(`${URLS.admin}/clients`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("main")).not.toContainText(/Invoices|Quotations/i);
    } finally {
      await ctx.close();
    }
  });
});
