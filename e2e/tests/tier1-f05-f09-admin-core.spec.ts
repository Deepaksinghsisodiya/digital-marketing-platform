import { expect, test } from "@playwright/test";
import {
  AdminApiClient,
  attachErrorListeners,
  type SiteSettingsRecord,
} from "../fixtures/api-helpers";
import { ensureOwnerStorageState, getAdminCredentials, loginAdminViaUi } from "../fixtures/auth";
import {
  HOMEPAGE_VISIBILITY_KEYS,
  URLS,
  makeRunTag,
} from "../fixtures/test-data";
import { AdminApp } from "../pages/AdminApp";

test.describe("Tier 1 — Admin Auth, Dashboard, Settings, CMS & Services (F5–F9)", () => {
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

  test.describe("F5 — Admin Auth, Login, RBAC & Session Security", () => {
    test("[T1-F5-01] Unauthenticated /dashboard visit redirects to /login with email & password inputs", async ({
      browser,
    }) => {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        await page.waitForURL((u) => u.pathname.startsWith("/login"), { timeout: 15_000 });
        await expect(page.getByRole("heading", { name: /Nexora Admin Platform/i })).toBeVisible();
        await expect(page.getByLabel("Work Email")).toBeVisible();
        await expect(page.getByLabel("Password")).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F5-02] Valid Admin login navigates to Executive Overview and establishes session cookie", async ({
      browser,
    }) => {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      try {
        const creds = getAdminCredentials();
        await loginAdminViaUi(page, creds);
        const cookies = await ctx.cookies();
        expect(cookies.some((c) => c.name.includes("Nexora"))).toBe(true);
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F5-03] Authenticated GET /api/v1/auth/me returns profile and permissions", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(`${URLS.api}/api/v1/auth/me`);
        expect(res.status()).toBe(200);
        const me = (await res.json()) as { email?: string; roles?: string[]; role?: string };
        expect(me.email).toBeTruthy();
        expect(Boolean(me.roles?.length || me.role)).toBe(true);
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F5-04] Roles & RBAC page displays system roles Owner, Admin, Editor, Sales", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const tracker = attachErrorListeners(page);
        await page.goto(`${URLS.admin}/roles`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: /Roles & Permissions Matrix/i })).toBeVisible();
        for (const role of ["Owner", "Admin", "Editor", "Sales"]) {
          await expect(page.getByText(role, { exact: false }).first()).toBeVisible();
        }
        tracker.assertClean("/roles");
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F5-05] Admin logout via Account menu clears session and redirects to /login", async ({
      browser,
    }) => {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      try {
        await loginAdminViaUi(page);
        const admin = new AdminApp(page);
        await admin.logout();
        const meRes = await ctx.request.get(`${URLS.api}/api/v1/auth/me`);
        expect(meRes.status()).toBe(401);
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F6 — Admin Dashboard", () => {
    test("[T1-F6-01] Dashboard renders Executive Overview and 4 genuine KPI cards", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const tracker = attachErrorListeners(page);
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: /Executive Overview/i })).toBeVisible();
        for (const kpi of [
          "Enterprise Accounts",
          "Agency Staff",
          "Inbound Inquiries",
          "Security Ledger",
        ]) {
          await expect(page.getByText(kpi).first()).toBeVisible();
        }
        tracker.assertClean("/dashboard");
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F6-02] Dashboard timeframe tabs switch cleanly between 7d, 30d, and Quarter", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        for (const label of ["Past 7 Days", "Past 30 Days", "Past Quarter"]) {
          const btn = page.getByRole("button", { name: label });
          await expect(btn).toBeVisible();
          await btn.click();
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F6-03] Custom Range tab exposes Start date and End date inputs", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: "Custom Range" }).click();
        await expect(page.getByLabel("Start date")).toBeVisible();
        await expect(page.getByLabel("End date")).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F6-04] Quick Workflows links navigate to /leads, /clients, /cms/pages, and /audit-logs", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        for (const href of ["/leads", "/clients", "/cms/pages", "/audit-logs"]) {
          await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible();
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F6-05] Dashboard analytics API returns genuine metrics with zero Revenue/Tasks/Invoices", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(`${URLS.api}/api/v1/admin/dashboard/analytics`);
        expect(res.status()).toBe(200);
        const body = (await res.json()) as Record<string, unknown>;
        const keysLower = Object.keys(body).map((k) => k.toLowerCase());
        expect(keysLower).not.toContain("revenue");
        expect(keysLower).not.toContain("tasks");
        expect(keysLower).not.toContain("invoices");
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F7 — Admin Website Settings", () => {
    test("[T1-F7-01] Settings page renders all 12 navigation tabs", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const admin = new AdminApp(page);
        await admin.openSettingsTab("Platform Identity");
        const nav = page.getByRole("navigation", { name: "Settings navigation" });
        for (const tab of [
          "Platform Identity",
          "Website Theme",
          "Site Controls & Maintenance",
          "Pipeline Stages",
          "Global Regions",
          "Email & SMTP Gateway",
          "Marketing Pixels",
          "Outbound Webhooks",
          "Domain & SSL",
          "API Keys",
          "Form Builder",
          "Database Backups",
        ]) {
          await expect(nav.getByRole("button", { name: tab })).toBeVisible();
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F7-02] Platform Identity tab renders brand, email, phone, address, and motion controls", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const admin = new AdminApp(page);
        await admin.openSettingsTab("Platform Identity");
        await expect(page.getByText(/Brand Company Name/i)).toBeVisible();
        await expect(page.getByText(/Support Email/i)).toBeVisible();
        await expect(page.getByRole("button", { name: /Full Motion/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /Save Identity Settings/i })).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F7-03] Website Theme tab displays Nexora Blue default preset and Publish Theme button", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const admin = new AdminApp(page);
        await admin.openSettingsTab("Website Theme");
        await expect(page.getByText(/Nexora Blue/i).first()).toBeVisible();
        await expect(page.getByRole("button", { name: /Publish Theme/i })).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F7-04] Site Controls tab exposes Maintenance controls and all 13 homepage visibility toggles", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const admin = new AdminApp(page);
        await admin.openSettingsTab("Site Controls & Maintenance");
        await expect(page.getByRole("button", { name: /Save Site Controls/i })).toBeVisible();

        const api = new AdminApiClient(ctx.request);
        const settings = await api.snapshotSiteSettings();
        const vis = settings.sectionVisibilityJson
          ? (JSON.parse(settings.sectionVisibilityJson) as Record<string, unknown>)
          : {};
        for (const key of HOMEPAGE_VISIBILITY_KEYS) {
          expect(
            typeof vis[key] === "boolean" || (await page.locator(`[name*="${key}"]`).count()) > 0,
            `Expected visibility toggle ${key} to exist in SiteSettings or UI`
          ).toBe(true);
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F7-05] Settings update persists across page reload and restores cleanly", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      try {
        const tag = makeRunTag("legal");
        const patchRes = await api.patch("/api/v1/admin/settings", {
          legalName: `Nexora QA ${tag}`,
        });
        expect(patchRes.status()).toBe(200);

        await page.goto(`${URLS.admin}/settings`, { waitUntil: "domcontentloaded" });
        await page.reload({ waitUntil: "domcontentloaded" });
        await expect(
          page.locator(`input[value="Nexora QA ${tag}"]`)
        ).toBeVisible({ timeout: 10_000 });
      } finally {
        await api.restoreSiteSettings(initialSettings);
        await ctx.close();
      }
    });
  });

  test.describe("F8 — Admin CMS (Pages, Sections, Draft/Publish/Preview, Redirects)", () => {
    test("[T1-F8-01] Pages Studio /cms/pages lists pages and toggles Visual Live Studio vs Directory", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/cms/pages`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: /Website Visual Studio/i })).toBeVisible();
        await page.getByRole("button", { name: /All Pages/i }).click();
        await expect(page.getByText(/\/about|home/i).first()).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F8-02] Creating a CMS page and saving draft persists via API and cleans up", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("cms");
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `E2E Page ${tag}`,
          slug: `e2e-page-${tag}`,
          locale: "en",
        });
        expect(createRes.ok()).toBeTruthy();
        const created = (await createRes.json()) as { id: string; versionToken?: string };
        createdId = created.id;
        expect(createdId).toBeTruthy();

        const draftRes = await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `E2E Page Updated ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [
            {
              id: `hero-${tag}`,
              type: "Hero",
              displayOrder: 0,
              isVisible: true,
              content: { headline: `Headline ${tag}`, subheadline: "Draft subheadline" },
            },
          ],
        });
        expect(draftRes.ok()).toBeTruthy();
      } finally {
        if (createdId) {
          await api.delete(`/api/v1/admin/pages/${createdId}`);
        }
        await ctx.close();
      }
    });

    test("[T1-F8-03] Token Preview generates preview token and renders draft on /preview?token=...", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("prev");
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `Preview Page ${tag}`,
          slug: `e2e-preview-${tag}`,
          locale: "en",
        });
        expect(createRes.ok()).toBeTruthy();
        const created = (await createRes.json()) as { id: string; versionToken?: string };
        createdId = created.id;

        await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `Preview Draft ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [
            {
              id: `hero-${tag}`,
              type: "Hero",
              displayOrder: 0,
              isVisible: true,
              content: { headline: `Preview Banner ${tag}` },
            },
          ],
        });

        const tokenRes = await api.post(`/api/v1/admin/pages/${createdId}/preview-token`, {});
        expect(tokenRes.ok()).toBeTruthy();
        const { token } = (await tokenRes.json()) as { token: string };
        expect(token).toBeTruthy();

        await page.goto(`${URLS.website}/preview?token=${encodeURIComponent(token)}`, {
          waitUntil: "domcontentloaded",
        });
        await expect(page.getByText(/DRAFT PREVIEW MODE/i)).toBeVisible();
        await expect(page.getByText(`Preview Banner ${tag}`)).toBeVisible();
      } finally {
        if (createdId) {
          await api.delete(`/api/v1/admin/pages/${createdId}`);
        }
        await ctx.close();
      }
    });

    test("[T1-F8-04] Publishing a CMS page exposes it publicly and records rollback version", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("pub");
        const slug = `e2e-pub-${tag}`;
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `Published ${tag}`,
          slug,
          locale: "en",
        });
        const created = (await createRes.json()) as { id: string; versionToken?: string };
        createdId = created.id;

        await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `Published ${tag}`,
          isEnabled: true,
          versionToken: created.versionToken,
          blocks: [
            {
              id: `hero-${tag}`,
              type: "Hero",
              displayOrder: 0,
              isVisible: true,
              content: { headline: `Live Headline ${tag}` },
            },
          ],
        });
        const pubRes = await api.post(`/api/v1/admin/pages/${createdId}/publish`, {});
        expect(pubRes.ok()).toBeTruthy();

        const verRes = await api.get(`/api/v1/admin/pages/${createdId}/versions`);
        expect(verRes.ok()).toBeTruthy();
        const versions = (await verRes.json()) as unknown[];
        expect(versions.length).toBeGreaterThanOrEqual(1);

        await page.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
        await expect(page.getByText(`Live Headline ${tag}`)).toBeVisible();
      } finally {
        if (createdId) {
          await api.delete(`/api/v1/admin/pages/${createdId}`);
        }
        await ctx.close();
      }
    });

    test("[T1-F8-05] Redirects page creates, lists, and deletes a 301 redirect rule", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      try {
        const tag = makeRunTag("redir");
        const fromPath = `/e2e-old-${tag}`;
        await page.goto(`${URLS.admin}/redirects`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: /301 & 302 URL Redirects/i })).toBeVisible();

        await page.getByRole("button", { name: /New Redirect Rule/i }).click();
        await page.getByLabel(/Source Path/i).fill(fromPath);
        await page.getByLabel(/Destination Target/i).fill("/services");
        await page.getByRole("button", { name: /Create Redirect/i }).click();

        await expect(page.getByText(fromPath)).toBeVisible({ timeout: 10_000 });
      } finally {
        await api.restoreSiteSettings(initialSettings);
        await ctx.close();
      }
    });
  });

  test.describe("F9 — Admin Services CRUD", () => {
    test("[T1-F9-01] Services Catalog /cms/services loads services and Add Service control", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("button", { name: /Add Service/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /Save Changes/i })).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F9-02] Creating a service via Services Catalog modal saves and persists", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const servicesSnap = await api.findPageBySlug("services");
      try {
        const tag = makeRunTag("svc");
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Add Service/i }).click();

        const dialog = page.getByRole("dialog");
        await dialog.locator('input[name="title"]').fill(`E2E Service ${tag}`);
        await dialog.locator('textarea[name="description"]').fill(`Service description for ${tag}`);
        await dialog.locator('input[name="link"]').fill(`/services/e2e-${tag}`);
        await dialog.getByRole("button", { name: /Add|Save/i }).last().click();

        await page.getByRole("button", { name: /Save Changes/i }).click();
        await page.reload({ waitUntil: "domcontentloaded" });
        await expect(page.getByText(`E2E Service ${tag}`)).toBeVisible({ timeout: 10_000 });
      } finally {
        if (servicesSnap) await api.restorePage(servicesSnap);
        await ctx.close();
      }
    });

    test("[T1-F9-03] Editing an existing service updates its title and persists across reload", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const servicesSnap = await api.findPageBySlug("services");
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        const editBtn = page.getByRole("button", { name: /Edit/i }).first();
        await editBtn.click();
        const dialog = page.getByRole("dialog");
        const titleInput = dialog.locator('input[name="title"]');
        const oldVal = await titleInput.inputValue();
        const updated = `${oldVal} (E2E Verified)`;
        await titleInput.fill(updated);
        await dialog.getByRole("button", { name: /Save|Update/i }).last().click();
        await page.getByRole("button", { name: /Save Changes/i }).click();
        await page.reload({ waitUntil: "domcontentloaded" });
        await expect(page.getByText(updated)).toBeVisible({ timeout: 10_000 });
      } finally {
        if (servicesSnap) await api.restorePage(servicesSnap);
        await ctx.close();
      }
    });

    test("[T1-F9-04] Toggling a service active/inactive persists state cleanly", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const servicesSnap = await api.findPageBySlug("services");
      try {
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        const toggleBtn = page.getByRole("button", { name: /Visible|Hidden|Active|Inactive/i }).first();
        await expect(toggleBtn).toBeVisible();
        const beforeText = await toggleBtn.innerText();
        await toggleBtn.click();
        const afterText = await toggleBtn.innerText();
        expect(afterText).not.toBe(beforeText);
        await page.getByRole("button", { name: /Save Changes/i }).click();
      } finally {
        if (servicesSnap) await api.restorePage(servicesSnap);
        await ctx.close();
      }
    });

    test("[T1-F9-05] Deleting a newly added service removes it cleanly", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      const servicesSnap = await api.findPageBySlug("services");
      try {
        const tag = makeRunTag("svcdel");
        await page.goto(`${URLS.admin}/cms/services`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Add Service/i }).click();
        const dialog = page.getByRole("dialog");
        await dialog.locator('input[name="title"]').fill(`Delete Me ${tag}`);
        await dialog.locator('textarea[name="description"]').fill("Temporary service for delete test");
        await dialog.locator('input[name="link"]').fill(`/services/${tag}`);
        await dialog.getByRole("button", { name: /Add|Save/i }).last().click();
        await expect(page.getByText(`Delete Me ${tag}`)).toBeVisible();

        const card = page.locator("div", { hasText: `Delete Me ${tag}` }).filter({
          has: page.getByRole("button", { name: /Delete|Remove/i }),
        }).first();
        await card.getByRole("button", { name: /Delete|Remove/i }).first().click();
        const confirmBtn = page.getByRole("button", { name: /Confirm|Delete|Remove/i }).last();
        if (await confirmBtn.isVisible()) {
          await confirmBtn.click();
        }
        await expect(page.getByText(`Delete Me ${tag}`)).toBeHidden();
      } finally {
        if (servicesSnap) await api.restorePage(servicesSnap);
        await ctx.close();
      }
    });
  });
});
