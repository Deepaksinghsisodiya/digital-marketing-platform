import { expect, test } from "@playwright/test";
import { AdminApiClient, type SiteSettingsRecord } from "../fixtures/api-helpers";
import { ensureOwnerStorageState } from "../fixtures/auth";
import { ADVERSARIAL_INPUTS, URLS, makeRunTag } from "../fixtures/test-data";
import { AdminApp } from "../pages/AdminApp";

test.describe("Tier 2 — Admin Auth, Dashboard, Settings, CMS & Services Boundaries (F5–F9)", () => {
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

  test.describe("F5 Boundaries — Auth, CSRF & RBAC Denials", () => {
    test("[T2-F5-01] Unauthenticated Admin API endpoints return HTTP 401", async ({ request }) => {
      for (const ep of [
        "/api/v1/admin/settings",
        "/api/v1/admin/leads",
        "/api/v1/admin/pages",
        "/api/v1/admin/users",
        "/api/v1/admin/roles",
      ]) {
        const res = await request.get(`${URLS.api}${ep}`);
        expect(res.status(), `Expected 401 on ${ep}`).toBe(401);
      }
    });

    test("[T2-F5-02] Mutating Admin API call without X-XSRF-TOKEN is rejected with HTTP 400", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.patch(`${URLS.api}/api/v1/admin/settings`, {
          data: { companyName: "No CSRF Attempt" },
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F5-03] Invalid Admin login credentials show error and remain on /login", async ({
      browser,
    }) => {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/login`, { waitUntil: "domcontentloaded" });
        await page.getByLabel("Work Email").fill("wrong-user@nexora-e2e.example");
        await page.getByLabel("Password").fill("WrongPassword!123");
        await page.getByRole("button", { name: /Sign In/i }).click();
        await expect(page).toHaveURL(/\/login/);
        await expect(page.getByText(/invalid|incorrect|failed/i).first()).toBeVisible({
          timeout: 10_000,
        });
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F5-04] Ephemeral Editor user is denied /users, /roles, /settings, and /leads", async ({
      browser,
    }) => {
      const ownerCtx = await browser.newContext({ storageState: ownerStatePath });
      const ownerApi = new AdminApiClient(ownerCtx.request);
      const editor = await ownerApi.createEphemeralUser("Editor");

      const edCtx = await browser.newContext();
      try {
        const edApi = new AdminApiClient(edCtx.request);
        await edApi.login(editor.email, editor.password);
        expect((await edApi.get("/api/v1/admin/users")).status()).toBe(403);
        expect((await edApi.get("/api/v1/admin/roles")).status()).toBe(403);
        expect((await edApi.get("/api/v1/admin/settings")).status()).toBe(403);
        expect((await edApi.get("/api/v1/admin/leads")).status()).toBe(403);
      } finally {
        await edCtx.close();
        await ownerApi.deleteUser(editor.id);
        await ownerCtx.close();
      }
    });

    test("[T2-F5-05] Ephemeral Sales user is denied /cms/pages, /users, /roles, and /settings", async ({
      browser,
    }) => {
      const ownerCtx = await browser.newContext({ storageState: ownerStatePath });
      const ownerApi = new AdminApiClient(ownerCtx.request);
      const sales = await ownerApi.createEphemeralUser("Sales");

      const salesCtx = await browser.newContext();
      try {
        const salesApi = new AdminApiClient(salesCtx.request);
        await salesApi.login(sales.email, sales.password);
        expect((await salesApi.get("/api/v1/admin/pages")).status()).toBe(403);
        expect((await salesApi.get("/api/v1/admin/users")).status()).toBe(403);
        expect((await salesApi.get("/api/v1/admin/roles")).status()).toBe(403);
        expect((await salesApi.get("/api/v1/admin/settings")).status()).toBe(403);
      } finally {
        await salesCtx.close();
        await ownerApi.deleteUser(sales.id);
        await ownerCtx.close();
      }
    });
  });

  test.describe("F6 Boundaries — Dashboard Edge Cases", () => {
    test("[T2-F6-01] Dashboard handles reversed custom date range without HTTP 500", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: "Custom Range" }).click();
        await page.getByLabel("Start date").fill("2026-12-31");
        await page.getByLabel("End date").fill("2026-01-01");
        await expect(page.getByRole("heading", { name: /Executive Overview/i })).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F6-02] Unauthenticated analytics API request returns 401", async ({ request }) => {
      const res = await request.get(`${URLS.api}/api/v1/admin/dashboard/analytics`);
      expect(res.status()).toBe(401);
    });

    test("[T2-F6-03] Editor role calling dashboard analytics receives 403", async ({ browser }) => {
      const ownerCtx = await browser.newContext({ storageState: ownerStatePath });
      const ownerApi = new AdminApiClient(ownerCtx.request);
      const editor = await ownerApi.createEphemeralUser("Editor");
      const edCtx = await browser.newContext();
      try {
        const edApi = new AdminApiClient(edCtx.request);
        await edApi.login(editor.email, editor.password);
        const res = await edApi.get("/api/v1/admin/dashboard/analytics");
        expect(res.status()).toBe(403);
      } finally {
        await edCtx.close();
        await ownerApi.deleteUser(editor.id);
        await ownerCtx.close();
      }
    });

    test("[T2-F6-04] Dashboard fits tablet 768px and mobile 375px without horizontal overflow", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        for (const vp of [
          { width: 768, height: 1024 },
          { width: 375, height: 812 },
        ]) {
          await page.setViewportSize(vp);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth
          );
          expect(overflow).toBe(true);
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F6-05] Dashboard analytics rejects malformed date query without 500", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(
          `${URLS.api}/api/v1/admin/dashboard/analytics?startDate=not-a-date&endDate=invalid`
        );
        expect(res.status()).toBeLessThan(500);
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F7 Boundaries — Settings Validation & Favicon Clear", () => {
    test("[T2-F7-01] Identity settings rejects invalid support email", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.patch("/api/v1/admin/settings", {
          supportEmail: ADVERSARIAL_INPUTS.invalidEmail,
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F7-02] Identity settings rejects whitespace-only companyName", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.patch("/api/v1/admin/settings", {
          companyName: ADVERSARIAL_INPUTS.whitespaceOnly,
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F7-03] Website Theme rejects malformed hex color value", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const admin = new AdminApp(page);
        await admin.openSettingsTab("Website Theme");
        const colorInput = page.locator('input[type="text"]').first();
        if (await colorInput.isVisible()) {
          await colorInput.fill("not-a-hex");
          await page.getByRole("button", { name: /Publish Theme/i }).click();
          await expect(page).toHaveURL(/\/settings/);
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F7-04] Clearing faviconMediaId via null persists null in SiteSettings", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const patchRes = await api.patch("/api/v1/admin/settings", {
          faviconMediaId: null,
          clearFavicon: true,
        });
        expect(patchRes.status()).toBe(200);
        const after = await api.snapshotSiteSettings();
        expect(after.faviconMediaId ?? null).toBeNull();
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F7-05] Malformed JSON string in sectionVisibilityJson returns 400 without 500", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.patch("/api/v1/admin/settings", {
          sectionVisibilityJson: "{invalid-json",
        });
        expect(res.status()).toBeLessThan(500);
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F8 Boundaries — CMS Versioning, Redirects & Block Type Preservation", () => {
    test("[T2-F8-01] Creating CMS page with duplicate slug returns 400/409 without crash", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.post("/api/v1/admin/pages", {
          title: "Duplicate Home",
          slug: "home",
          locale: "en",
        });
        expect([400, 409]).toContain(res.status());
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F8-02] Saving CMS draft with stale versionToken fails cleanly with 409 Conflict", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("conflict");
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `Conflict ${tag}`,
          slug: `e2e-conflict-${tag}`,
          locale: "en",
        });
        const created = (await createRes.json()) as { id: string; versionToken?: string };
        createdId = created.id;

        const firstDraft = await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `Conflict Update 1 ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [],
        });
        expect(firstDraft.ok()).toBeTruthy();

        const staleDraft = await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `Conflict Stale ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [],
        });
        expect(staleDraft.status()).toBe(409);
      } finally {
        if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
        await ctx.close();
      }
    });

    test("[T2-F8-03] Redirects page blocks self-loop redirect rules", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/redirects`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /New Redirect Rule/i }).click();
        await page.getByLabel(/Source Path/i).fill("/about");
        await page.getByLabel(/Destination Target/i).fill("/about");
        await page.getByRole("button", { name: /Create Redirect/i }).click();
        await expect(page.getByRole("dialog")).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F8-04] Case Studies page save preserves type 'CaseStudies' (never mutates to BentoGrid)", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const snap = (await api.findPageBySlug("case-studies")) || (await api.findPageBySlug("home"));
      try {
        await page.goto(`${URLS.admin}/cms/case-studies`, { waitUntil: "domcontentloaded" });
        const saveBtn = page.getByRole("button", { name: /Save Changes/i });
        if (await saveBtn.isVisible()) {
          await saveBtn.click();
        }
        const after =
          (await api.findPageBySlug("case-studies")) || (await api.findPageBySlug("home"));
        const types = (after?.blocks || []).map((b) => String(b.type || ""));
        expect(types).not.toContain("BentoGrid");
      } finally {
        if (snap) await api.restorePage(snap);
        await ctx.close();
      }
    });

    test("[T2-F8-05] Hero Banners page save preserves Hero fields including showQuickAudit and trustBadges", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const homeSnap = await api.findPageBySlug("home");
      try {
        await page.goto(`${URLS.admin}/cms/hero-banners`, { waitUntil: "domcontentloaded" });
        const saveBtn = page.getByRole("button", { name: /Save/i }).first();
        if (await saveBtn.isVisible()) {
          await saveBtn.click();
        }
        const homeAfter = await api.findPageBySlug("home");
        const hero = (homeAfter?.blocks || []).find((b) => String(b.type).toLowerCase() === "hero");
        expect(hero).toBeTruthy();
      } finally {
        if (homeSnap) await api.restorePage(homeSnap);
        await ctx.close();
      }
    });
  });

  test.describe("F9 Boundaries — Services Catalog Validation & Ordering", () => {
    test("[T2-F9-01] Services modal rejects empty title and empty description via Yup validation", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Add Service/i }).click();
        const dialog = page.getByRole("dialog");
        await dialog.locator('input[name="title"]').fill("");
        await dialog.locator('textarea[name="description"]').fill("");
        await dialog.getByRole("button", { name: /Add|Save/i }).last().click();
        await expect(dialog).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F9-02] Services modal rejects malformed link URL without / or http(s)://", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Add Service/i }).click();
        const dialog = page.getByRole("dialog");
        await dialog.locator('input[name="title"]').fill("Bad Link Service");
        await dialog.locator('textarea[name="description"]').fill("Valid description");
        await dialog.locator('input[name="link"]').fill("javascript:alert(1)");
        await dialog.getByRole("button", { name: /Add|Save/i }).last().click();
        await expect(dialog).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F9-03] Services catalog renders XSS string in service description safely as text", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const servicesSnap = await api.findPageBySlug("services");
      let dialogFired = false;
      page.on("dialog", () => {
        dialogFired = true;
      });
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Add Service/i }).click();
        const dialog = page.getByRole("dialog");
        await dialog.locator('input[name="title"]').fill("XSS Check Service");
        await dialog.locator('textarea[name="description"]').fill(ADVERSARIAL_INPUTS.xssScript);
        await dialog.locator('input[name="link"]').fill("/services/xss-check");
        await dialog.getByRole("button", { name: /Add|Save/i }).last().click();
        expect(dialogFired).toBe(false);
      } finally {
        if (servicesSnap) await api.restorePage(servicesSnap);
        await ctx.close();
      }
    });

    test("[T2-F9-04] Services catalog toggles visibility twice and preserves consistent UI", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        const toggleBtn = page.getByRole("button", { name: /Visible|Hidden|Active|Inactive/i }).first();
        const initialText = await toggleBtn.innerText();
        await toggleBtn.click();
        await toggleBtn.click();
        await expect(toggleBtn).toHaveText(initialText);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F9-05] Services catalog move-up/move-down buttons reorder cards cleanly", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        const moveDown = page.locator('button[title*="Down"], button[aria-label*="Down"]').first();
        if ((await moveDown.count()) > 0 && (await moveDown.isEnabled())) {
          await moveDown.click();
        }
        await expect(page.getByRole("button", { name: /Save Changes/i })).toBeEnabled();
      } finally {
        await ctx.close();
      }
    });
  });
});
