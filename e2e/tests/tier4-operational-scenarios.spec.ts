import { expect, test } from "@playwright/test";
import {
  AdminApiClient,
  type SiteSettingsRecord,
  attachErrorListeners,
  waitForWebsiteSettingsPropagation,
} from "../fixtures/api-helpers";
import { ensureOwnerStorageState, loginAdminViaUi } from "../fixtures/auth";
import {
  URLS,
  createValidPngBuffer,
  makeRunTag,
} from "../fixtures/test-data";
import { PublicLayout } from "../pages/PublicLayout";

test.describe("Tier 4 — Real-World Operational Scenarios", () => {
  let ownerStatePath: string;
  let initialSettings: SiteSettingsRecord;

  test.beforeAll(async ({ browser }) => {
    ownerStatePath = await ensureOwnerStorageState(browser);
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    try {
      const api = new AdminApiClient(ctx.request);
      initialSettings = await api.snapshotSiteSettings();
    } finally {
      await ctx.close();
    }
  });

  test.afterAll(async ({ browser }) => {
    if (!ownerStatePath || !initialSettings) return;
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    try {
      const api = new AdminApiClient(ctx.request);
      await api.restoreSiteSettings(initialSettings);
    } finally {
      await ctx.close();
    }
  });

  test("[T4-OPS-01] Editorial Lifecycle: Create -> Draft -> Token Preview -> Publish -> Rollback -> Delete", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    let pageId = "";
    try {
      const tag = makeRunTag("editorial");
      const slug = `e2e-editorial-${tag}`;
      const created = (await (
        await api.post("/api/v1/admin/pages", { title: `Editorial ${tag}`, slug, locale: "en" })
      ).json()) as { id: string; versionToken?: string };
      pageId = created.id;

      const d1 = (await (
        await api.put(`/api/v1/admin/pages/${pageId}/draft`, {
          title: `Editorial V1 ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [{ id: "h1", type: "Hero", displayOrder: 0, isVisible: true, content: { headline: `Initial Release ${tag}` } }],
        })
      ).json()) as { versionToken?: string };
      await api.post(`/api/v1/admin/pages/${pageId}/publish`, {});

      await api.put(`/api/v1/admin/pages/${pageId}/draft`, {
        title: `Editorial V2 ${tag}`,
        isEnabled: true,
        versionToken: d1.versionToken,
        blocks: [{ id: "h1", type: "Hero", displayOrder: 0, isVisible: true, content: { headline: `Updated Release ${tag}` } }],
      });
      const preview = (await (await api.post(`/api/v1/admin/pages/${pageId}/preview-token`, {})).json()) as {
        token: string;
      };
      await pubPage.goto(`${URLS.website}/preview?token=${encodeURIComponent(preview.token)}`);
      await expect(pubPage.getByText(`Updated Release ${tag}`)).toBeVisible();

      await api.post(`/api/v1/admin/pages/${pageId}/publish`, {});
      const versions = (await (await api.get(`/api/v1/admin/pages/${pageId}/versions`)).json()) as Array<{
        id: string;
        versionNumber: number;
      }>;
      const firstVer = versions.sort((a, b) => a.versionNumber - b.versionNumber)[0];
      await api.post(`/api/v1/admin/pages/${pageId}/rollback`, { versionId: firstVer!.id });

      await pubPage.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(`Initial Release ${tag}`)).toBeVisible();
    } finally {
      if (pageId) await api.delete(`/api/v1/admin/pages/${pageId}`);
      await ctx.close();
    }
  });

  test("[T4-OPS-02] Maintenance Window Lifecycle: Enable 503 -> Bypass Cookie -> Restore 200", async ({
    browser,
  }) => {
    const admCtx = await browser.newContext({ storageState: ownerStatePath });
    const visitorCtx = await browser.newContext();
    const visitorPage = await visitorCtx.newPage();
    const api = new AdminApiClient(admCtx.request);
    try {
      await api.patch("/api/v1/admin/settings", { maintenanceMode: true });
      await waitForWebsiteSettingsPropagation(admCtx.request, (s) => s.maintenanceMode === true);

      await expect
        .poll(
          async () => {
            const res = await visitorPage.goto(`${URLS.website}/services`, {
              waitUntil: "domcontentloaded",
            });
            return res?.status() ?? 0;
          },
          { timeout: 20_000, intervals: [1000, 1500] }
        )
        .toBe(503);

      const bypass = await visitorPage.goto(`${URLS.website}/?maintenance_bypass=1`, {
        waitUntil: "domcontentloaded",
      });
      expect(bypass?.status()).toBe(200);

      await api.patch("/api/v1/admin/settings", { maintenanceMode: false });
      await waitForWebsiteSettingsPropagation(admCtx.request, (s) => s.maintenanceMode === false);

      const freshCtx = await browser.newContext();
      const freshPage = await freshCtx.newPage();
      try {
        await expect
          .poll(
            async () => {
              const res = await freshPage.goto(`${URLS.website}/`, {
                waitUntil: "domcontentloaded",
              });
              return res?.status() ?? 0;
            },
            { timeout: 20_000, intervals: [1000, 1500] }
          )
          .toBe(200);
      } finally {
        await freshCtx.close();
      }
    } finally {
      await api.restoreSiteSettings(initialSettings);
      await visitorCtx.close();
      await admCtx.close();
    }
  });

  test("[T4-OPS-03] Privacy & Marketing Compliance: Cookie Preferences + Newsletter + Unsubscribe", async ({
    page,
  }) => {
    const tracker = attachErrorListeners(page);
    const layout = new PublicLayout(page);
    await layout.goto("/");
    await layout.openCookieBannerIfPresent();
    const customize = layout.cookieDialog().getByRole("button", { name: /Customize/i });
    if (await customize.isVisible()) {
      await customize.click();
    }
    const saveBtn = layout.cookieDialog().getByRole("button", { name: /Save Choices/i });
    await saveBtn.click();

    const tag = makeRunTag("privacy");
    const email = `${tag}@nexora-e2e.example`;
    const subStatus = await layout.submitFooterNewsletter(email, true);
    expect(subStatus).toBe(200);

    await page.goto(`${URLS.website}/unsubscribe?email=${encodeURIComponent(email)}`, {
      waitUntil: "domcontentloaded",
    });
    const unsubPromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/v1/public/forms/unsubscribe") && res.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Unsubscribe/i }).click();
    expect((await unsubPromise).status()).toBe(200);
    await expect(page.getByText(/Preferences Updated/i)).toBeVisible();
    tracker.assertClean("Privacy & Unsubscribe Scenario");
  });

  test("[T4-OPS-04] Media Asset Lifecycle: Upload PNG -> Embed in Page -> Usage Check -> Cleanup", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ storageState: ownerStatePath });
    const pubPage = await ctx.newPage();
    const api = new AdminApiClient(ctx.request);
    const csrf = await api.ensureCsrfToken(true);
    const tag = makeRunTag("media");
    const upRes = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
      headers: { "X-XSRF-TOKEN": csrf },
      multipart: {
        file: {
          name: `${tag}.png`,
          mimeType: "image/png",
          buffer: createValidPngBuffer(),
        },
        folder: "general",
      },
    });
    expect(upRes.ok()).toBeTruthy();
    const media = (await upRes.json()) as { id: string };
    let pageId = "";
    try {
      const slug = `e2e-media-${tag}`;
      const imageUrl = `${URLS.api}/api/v1/public/media/${media.id}/download`;
      const created = (await (
        await api.post("/api/v1/admin/pages", { title: `Media ${tag}`, slug, locale: "en" })
      ).json()) as { id: string; versionToken?: string };
      pageId = created.id;

      await api.put(`/api/v1/admin/pages/${pageId}/draft`, {
        title: `Media ${tag}`,
        isEnabled: true,
        ogImageUrl: imageUrl,
        versionToken: created.versionToken,
        blocks: [{ id: "h1", type: "Hero", displayOrder: 0, isVisible: true, content: { headline: `Media Hero ${tag}`, imageUrl } }],
      });
      await api.post(`/api/v1/admin/pages/${pageId}/publish`, {});

      await pubPage.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
      await expect(pubPage.getByText(`Media Hero ${tag}`)).toBeVisible();

      const usageRes = await api.get(`/api/v1/admin/media/${media.id}/usage`);
      expect(usageRes.status()).toBe(200);
    } finally {
      if (pageId) await api.delete(`/api/v1/admin/pages/${pageId}`);
      await api.delete(`/api/v1/admin/media/${media.id}`);
      await ctx.close();
    }
  });

  test("[T4-OPS-05] Staff Onboarding & RBAC Isolation: Owner Invites Editor & Sales -> Scoped Access -> Cleanup", async ({
    browser,
  }) => {
    const ownerCtx = await browser.newContext({ storageState: ownerStatePath });
    const ownerApi = new AdminApiClient(ownerCtx.request);
    const editor = await ownerApi.createEphemeralUser("Editor");
    const sales = await ownerApi.createEphemeralUser("Sales");

    const edCtx = await browser.newContext();
    const edPage = await edCtx.newPage();
    const salesCtx = await browser.newContext();
    const salesPage = await salesCtx.newPage();

    try {
      await loginAdminViaUi(edPage, { email: editor.email, password: editor.password });
      await edPage.goto(`${URLS.admin}/cms/pages`, { waitUntil: "domcontentloaded" });
      await expect(edPage.getByRole("heading", { name: /Website Visual Studio/i })).toBeVisible();
      await edPage.goto(`${URLS.admin}/users`, { waitUntil: "domcontentloaded" });
      await expect(edPage.getByText(/Access Denied|403/i).first()).toBeVisible();

      await loginAdminViaUi(salesPage, { email: sales.email, password: sales.password });
      await salesPage.goto(`${URLS.admin}/leads`, { waitUntil: "domcontentloaded" });
      await expect(salesPage.getByRole("heading", { name: /Leads & Inbound Funnel/i })).toBeVisible();
      await salesPage.goto(`${URLS.admin}/settings`, { waitUntil: "domcontentloaded" });
      await expect(salesPage.getByText(/Access Denied|403/i).first()).toBeVisible();
    } finally {
      await edCtx.close();
      await salesCtx.close();
      await ownerApi.deleteUser(editor.id);
      await ownerApi.deleteUser(sales.id);
      await ownerCtx.close();
    }
  });
});
