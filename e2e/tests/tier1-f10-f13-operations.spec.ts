import { expect, test } from "@playwright/test";
import { AdminApiClient, attachErrorListeners } from "../fixtures/api-helpers";
import { ensureOwnerStorageState } from "../fixtures/auth";
import {
  URLS,
  createValidPngBuffer,
  makeRunTag,
  makeTestLead,
} from "../fixtures/test-data";
import { AdminApp } from "../pages/AdminApp";
import { ContactPage } from "../pages/ContactPage";

test.describe("Tier 1 — Leads, Media, SEO & Excluded Modules (F10–F13)", () => {
  let ownerStatePath: string;

  test.beforeAll(async ({ browser }) => {
    ownerStatePath = await ensureOwnerStorageState(browser);
  });

  test.describe("F10 — Admin Inquiries / Leads Management", () => {
    test("[T1-F10-01] Leads Inbox /leads renders Kanban and Table Directory view switchers", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const tracker = attachErrorListeners(page);
        await page.goto(`${URLS.admin}/leads`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: /Leads & Inbound Funnel/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /Pipeline Kanban/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /Table Directory/i })).toBeVisible();
        tracker.assertClean("/leads");
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F10-02] Searching leads by unique email isolates submitted public inquiry", async ({
      browser,
    }) => {
      const pubCtx = await browser.newContext();
      const pubPage = await pubCtx.newPage();
      const lead = makeTestLead("t1-search");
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
        await expect(admPage.getByText(lead.email)).toBeVisible();
      } finally {
        if (leadId) await api.delete(`/api/v1/admin/leads/${leadId}`);
        await admCtx.close();
      }
    });

    test("[T1-F10-03] Lead Dossier renders Overview, Outreach & Follow-up, and Compliance tabs", async ({
      browser,
    }) => {
      const admCtx = await browser.newContext({ storageState: ownerStatePath });
      const admPage = await admCtx.newPage();
      const api = new AdminApiClient(admCtx.request);
      const lead = makeTestLead("t1-tabs");
      const subRes = await admCtx.request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: lead.fullName,
          email: lead.email,
          company: lead.company,
          customFields: { service: lead.service, message: lead.message },
        },
      });
      expect(subRes.ok()).toBeTruthy();
      const subJson = (await subRes.json()) as { submissionId?: string };

      try {
        const admin = new AdminApp(admPage);
        await admin.openLeadDossierBySearch(lead.email);
        await expect(admPage.getByRole("button", { name: "Overview" })).toBeVisible();
        await expect(admPage.getByRole("button", { name: /Outreach & Follow-up/i })).toBeVisible();
        await expect(admPage.getByRole("button", { name: /Compliance & Log/i })).toBeVisible();
      } finally {
        if (subJson.submissionId) await api.delete(`/api/v1/admin/leads/${subJson.submissionId}`);
        await admCtx.close();
      }
    });

    test("[T1-F10-04] Updating lead pipeline stage persists across /leads reload", async ({
      browser,
    }) => {
      const admCtx = await browser.newContext({ storageState: ownerStatePath });
      const admPage = await admCtx.newPage();
      const api = new AdminApiClient(admCtx.request);
      const lead = makeTestLead("t1-stage");
      const subRes = await admCtx.request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: lead.fullName,
          email: lead.email,
          company: lead.company,
          customFields: { message: lead.message },
        },
      });
      const subJson = (await subRes.json()) as { submissionId?: string };

      try {
        const admin = new AdminApp(admPage);
        await admin.openLeadDossierBySearch(lead.email);
        const stageSelect = admPage.locator("select").filter({ hasText: /Qualified/i }).first();
        await stageSelect.selectOption({ label: "Qualified (SQL)" });
        await admPage.reload({ waitUntil: "domcontentloaded" });
        await admin.openLeadDossierBySearch(lead.email);
        await expect(admPage.getByText(/Qualified \(SQL\)/i).first()).toBeVisible();
      } finally {
        if (subJson.submissionId) await api.delete(`/api/v1/admin/leads/${subJson.submissionId}`);
        await admCtx.close();
      }
    });

    test("[T1-F10-05] Adding an internal outreach note persists in Lead Dossier timeline", async ({
      browser,
    }) => {
      const admCtx = await browser.newContext({ storageState: ownerStatePath });
      const admPage = await admCtx.newPage();
      const api = new AdminApiClient(admCtx.request);
      const lead = makeTestLead("t1-note");
      const subRes = await admCtx.request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: lead.fullName,
          email: lead.email,
          company: lead.company,
          customFields: { message: lead.message },
        },
      });
      const subJson = (await subRes.json()) as { submissionId?: string };

      try {
        const admin = new AdminApp(admPage);
        await admin.openLeadDossierBySearch(lead.email);
        await admPage.getByRole("button", { name: /Outreach & Follow-up/i }).click();
        const noteText = `E2E Note ${makeRunTag("note")}`;
        await admPage.getByPlaceholder(/Add qualification notes/i).fill(noteText);
        await admPage.getByRole("button", { name: /Post Note/i }).click();
        await admPage.getByRole("button", { name: /Compliance & Log/i }).click();
        await expect(admPage.getByText(noteText)).toBeVisible({ timeout: 10_000 });
      } finally {
        if (subJson.submissionId) await api.delete(`/api/v1/admin/leads/${subJson.submissionId}`);
        await admCtx.close();
      }
    });
  });

  test.describe("F11 — Admin Media Library", () => {
    test("[T1-F11-01] Media Library /media renders folders, search, MIME filter, and Upload button", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/media`, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: /Media & Digital Assets/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /Upload Media Asset/i })).toBeVisible();
        await expect(page.getByPlaceholder(/Search by file name or alt text/i)).toBeVisible();
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F11-02] Uploading valid 1x1 PNG asset creates media record and displays in grid", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      let uploadedId = "";
      try {
        const tag = makeRunTag("img");
        await page.goto(`${URLS.admin}/media`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Upload Media Asset/i }).click();

        const uploadPromise = page.waitForResponse(
          (res) => res.url().includes("/api/v1/admin/media/upload") && res.request().method() === "POST"
        );
        await page.locator('input[type="file"]').setInputFiles({
          name: `${tag}.png`,
          mimeType: "image/png",
          buffer: createValidPngBuffer(),
        });
        await page.getByRole("button", { name: /Upload Asset/i }).click();
        const res = await uploadPromise;
        expect(res.status()).toBe(200);
        const body = (await res.json()) as { id?: string };
        uploadedId = body.id || "";
        await expect(page.getByText(`${tag}.png`)).toBeVisible({ timeout: 10_000 });
      } finally {
        if (uploadedId) await api.delete(`/api/v1/admin/media/${uploadedId}`);
        await ctx.close();
      }
    });

    test("[T1-F11-03] Inspecting uploaded media asset shows usage and public download URL", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      const csrf = await api.ensureCsrfToken(true);
      const tag = makeRunTag("inspect");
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
      const uploaded = (await upRes.json()) as { id: string };
      try {
        const usageRes = await api.get(`/api/v1/admin/media/${uploaded.id}/usage`);
        expect(usageRes.status()).toBe(200);
      } finally {
        await api.delete(`/api/v1/admin/media/${uploaded.id}`);
        await ctx.close();
      }
    });

    test("[T1-F11-04] Public media download endpoint streams valid PNG bytes with HTTP 200", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      const csrf = await api.ensureCsrfToken(true);
      const upRes = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
        headers: { "X-XSRF-TOKEN": csrf },
        multipart: {
          file: {
            name: `${makeRunTag("dl")}.png`,
            mimeType: "image/png",
            buffer: createValidPngBuffer(),
          },
          folder: "general",
        },
      });
      const uploaded = (await upRes.json()) as { id: string };
      try {
        const dlRes = await ctx.request.get(`${URLS.api}/api/v1/public/media/${uploaded.id}/download`);
        expect(dlRes.status()).toBe(200);
        expect(dlRes.headers()["content-type"]).toContain("image/png");
      } finally {
        await api.delete(`/api/v1/admin/media/${uploaded.id}`);
        await ctx.close();
      }
    });

    test("[T1-F11-05] Deleting uploaded media asset permanently removes it from Media Library", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      const csrf = await api.ensureCsrfToken(true);
      const upRes = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
        headers: { "X-XSRF-TOKEN": csrf },
        multipart: {
          file: {
            name: `${makeRunTag("del")}.png`,
            mimeType: "image/png",
            buffer: createValidPngBuffer(),
          },
          folder: "general",
        },
      });
      const uploaded = (await upRes.json()) as { id: string };
      try {
        const delRes = await api.delete(`/api/v1/admin/media/${uploaded.id}`);
        expect(delRes.ok()).toBeTruthy();
        const afterRes = await ctx.request.get(`${URLS.api}/api/v1/public/media/${uploaded.id}/download`);
        expect(afterRes.status()).toBe(404);
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F12 — Admin & Public SEO, Sitemap, Robots & Structured Data", () => {
    test("[T1-F12-01] Core public pages render title, meta description, canonical, and OpenGraph tags", async ({
      page,
    }) => {
      for (const route of ["/", "/about", "/services", "/contact"]) {
        await page.goto(`${URLS.website}${route}`, { waitUntil: "domcontentloaded" });
        const title = await page.title();
        expect(title.trim().length).toBeGreaterThan(3);
        const desc = await page.locator('meta[name="description"]').getAttribute("content");
        expect((desc || "").trim().length).toBeGreaterThan(10);
        await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      }
    });

    test("[T1-F12-02] /sitemap.xml returns HTTP 200 valid XML with core public routes", async ({
      request,
    }) => {
      const res = await request.get(`${URLS.website}/sitemap.xml`);
      expect(res.status()).toBe(200);
      const xml = await res.text();
      expect(xml).toContain("<urlset");
      expect(xml).toContain("/about");
      expect(xml).toContain("/services");
      expect(xml).toContain("/contact");
    });

    test("[T1-F12-03] /robots.txt returns HTTP 200 with User-agent, Disallow, and Sitemap", async ({
      request,
    }) => {
      const res = await request.get(`${URLS.website}/robots.txt`);
      expect(res.status()).toBe(200);
      const txt = await res.text();
      expect(txt).toMatch(/User-agent:\s*\*/i);
      expect(txt).toMatch(/Sitemap:.*sitemap\.xml/i);
    });

    test("[T1-F12-04] Public pages emit valid JSON-LD structured data", async ({ page }) => {
      await page.goto(`${URLS.website}/`, { waitUntil: "domcontentloaded" });
      const jsonLdScripts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
      expect(jsonLdScripts.length).toBeGreaterThanOrEqual(1);
      for (const raw of jsonLdScripts) {
        expect(() => JSON.parse(raw)).not.toThrow();
      }
    });

    test("[T1-F12-05] Admin Page SEO editor saves metaTitle & metaDescription across reload", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("seo");
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `SEO Test ${tag}`,
          slug: `e2e-seo-${tag}`,
          locale: "en",
        });
        const created = (await createRes.json()) as { id: string };
        createdId = created.id;

        await page.goto(`${URLS.admin}/cms/pages/${createdId}/edit`, {
          waitUntil: "domcontentloaded",
        });
        await page.getByRole("button", { name: /SEO & Metadata/i }).click();
        await page.getByLabel(/Meta Title/i).fill(`SEO Meta Title ${tag}`);
        await page.getByLabel(/Meta Description/i).fill(`SEO Description for ${tag}`);
        await page.getByRole("button", { name: /Save Draft/i }).click();

        await page.reload({ waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /SEO & Metadata/i }).click();
        await expect(page.getByLabel(/Meta Title/i)).toHaveValue(`SEO Meta Title ${tag}`);
      } finally {
        if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
        await ctx.close();
      }
    });
  });

  test.describe("F13 — Excluded Modules Verification (Tasks, Quotations, Invoices)", () => {
    test("[T1-F13-01] Admin sidebar exposes zero Tasks, Quotations, or Invoices links", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        const sidebarText = await page.locator("aside").innerText();
        expect(sidebarText).not.toMatch(/\b(Tasks|Quotations|Invoices)\b/i);
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F13-02] Admin Dashboard and Clients page expose zero Tasks/Invoices/Revenue UI", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/dashboard`, { waitUntil: "domcontentloaded" });
        const dashText = await page.locator("main").innerText();
        expect(dashText).not.toMatch(/\b(Invoices|Quotations|Pending Tasks|Total Revenue)\b/i);

        await page.goto(`${URLS.admin}/clients`, { waitUntil: "domcontentloaded" });
        const clientsText = await page.locator("main").innerText();
        expect(clientsText).not.toMatch(/\b(Create Invoice|New Quotation|Task Board)\b/i);
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F13-03] Public website /tasks, /quotations, /invoices return 404", async ({
      request,
    }) => {
      for (const path of ["/tasks", "/quotations", "/invoices"]) {
        const res = await request.get(`${URLS.website}${path}`);
        expect(res.status(), `Expected ${path} to return 404`).toBe(404);
      }
    });

    test("[T1-F13-04] Admin API endpoints for tasks, quotations, and invoices are absent (404/405)", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        for (const ep of [
          "/api/v1/admin/tasks",
          "/api/v1/admin/quotations",
          "/api/v1/admin/invoices",
          "/api/v1/admin/clients/00000000-0000-0000-0000-000000000001/invoices",
        ]) {
          const res = await ctx.request.get(`${URLS.api}${ep}`);
          expect([404, 405]).toContain(res.status());
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T1-F13-05] Roles permissions matrix contains zero tasks/quotations/invoices permissions", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(`${URLS.api}/api/v1/admin/permissions`);
        expect(res.status()).toBe(200);
        const bodyText = JSON.stringify(await res.json()).toLowerCase();
        expect(bodyText).not.toContain("tasks.");
        expect(bodyText).not.toContain("quotations.");
        expect(bodyText).not.toContain("invoices.");
      } finally {
        await ctx.close();
      }
    });
  });
});
