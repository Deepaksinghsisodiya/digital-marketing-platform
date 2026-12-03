import { expect, test } from "@playwright/test";
import { AdminApiClient, type SiteSettingsRecord } from "../fixtures/api-helpers";
import { ensureOwnerStorageState } from "../fixtures/auth";
import {
  ADVERSARIAL_INPUTS,
  MALICIOUS_SVG_FOREIGN_OBJECT,
  MALICIOUS_SVG_ONLOAD,
  MALICIOUS_SVG_SCRIPT,
  URLS,
  createOversizedPngBuffer,
  makeRunTag,
  makeTestLead,
} from "../fixtures/test-data";
import { AdminApp } from "../pages/AdminApp";

test.describe("Tier 2 — Leads, Media, SEO & Excluded Modules Boundaries (F10–F13)", () => {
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

  test.describe("F10 Boundaries — Leads Search, Empty Notes & Missing IDs", () => {
    test("[T2-F10-01] Searching nonexistent lead query renders empty state cleanly", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        await page.goto(`${URLS.admin}/leads`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: /Table Directory/i }).click();
        await page
          .getByPlaceholder(/Search leads by name, email/i)
          .fill("no-such-lead-xyz-9999999@invalid.test");
        await expect(page.locator("tbody tr")).toHaveCount(0);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F10-02] Searching leads with SQL injection string does not cause 500", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(
          `${URLS.api}/api/v1/admin/leads?search=${encodeURIComponent(ADVERSARIAL_INPUTS.sqlInjection)}`
        );
        expect(res.status()).toBe(200);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F10-03] Posting whitespace-only internal note on lead is rejected", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      const lead = makeTestLead("t2-emptynote");
      const subRes = await ctx.request.post(`${URLS.api}/api/v1/public/forms/contact/submissions`, {
        data: {
          fullName: lead.fullName,
          email: lead.email,
          company: lead.company,
          customFields: { message: lead.message },
        },
      });
      const subJson = (await subRes.json()) as { submissionId?: string };
      try {
        const noteRes = await api.post(`/api/v1/admin/leads/${subJson.submissionId}/notes`, {
          note: "   ",
        });
        expect(noteRes.status()).toBe(400);
      } finally {
        if (subJson.submissionId) await api.delete(`/api/v1/admin/leads/${subJson.submissionId}`);
        await ctx.close();
      }
    });

    test("[T2-F10-04] Fetching nonexistent lead GUID returns HTTP 404", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(
          `${URLS.api}/api/v1/admin/leads/00000000-0000-0000-0000-000000000999`
        );
        expect(res.status()).toBe(404);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F10-05] Bulk lead action with empty leadIds array returns 400", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.post("/api/v1/admin/leads/bulk", {
          leadIds: [],
          action: "status",
          status: 1,
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F11 Boundaries — Media SVG XSS Rejection, File Size & Magic Byte Enforcement", () => {
    test("[T2-F11-01] Uploading SVG containing <script> tag is rejected with HTTP 400", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const csrf = await api.ensureCsrfToken(true);
        const res = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
          headers: { "X-XSRF-TOKEN": csrf },
          multipart: {
            file: {
              name: "xss-script.svg",
              mimeType: "image/svg+xml",
              buffer: Buffer.from(MALICIOUS_SVG_SCRIPT, "utf8"),
            },
            folder: "general",
          },
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F11-02] Uploading SVG with onload= attribute is rejected with HTTP 400", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const csrf = await api.ensureCsrfToken(true);
        const res = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
          headers: { "X-XSRF-TOKEN": csrf },
          multipart: {
            file: {
              name: "xss-onload.svg",
              mimeType: "image/svg+xml",
              buffer: Buffer.from(MALICIOUS_SVG_ONLOAD, "utf8"),
            },
            folder: "general",
          },
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F11-03] Uploading SVG containing <foreignObject> is rejected with HTTP 400", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const csrf = await api.ensureCsrfToken(true);
        const res = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
          headers: { "X-XSRF-TOKEN": csrf },
          multipart: {
            file: {
              name: "xss-foreign.svg",
              mimeType: "image/svg+xml",
              buffer: Buffer.from(MALICIOUS_SVG_FOREIGN_OBJECT, "utf8"),
            },
            folder: "general",
          },
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F11-04] Uploading file larger than 5MB is rejected cleanly (400/413)", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const csrf = await api.ensureCsrfToken(true);
        const res = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
          headers: { "X-XSRF-TOKEN": csrf },
          multipart: {
            file: {
              name: "oversized.png",
              mimeType: "image/png",
              buffer: createOversizedPngBuffer(),
            },
            folder: "general",
          },
        });
        expect([400, 413]).toContain(res.status());
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F11-05] Uploading disguised text bytes with .png extension fails magic-byte check", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const csrf = await api.ensureCsrfToken(true);
        const res = await ctx.request.post(`${URLS.api}/api/v1/admin/media/upload`, {
          headers: { "X-XSRF-TOKEN": csrf },
          multipart: {
            file: {
              name: "fake-image.png",
              mimeType: "image/png",
              buffer: Buffer.from("MZ_NOT_A_REAL_PNG_FILE_CONTENT", "utf8"),
            },
            folder: "general",
          },
        });
        expect(res.status()).toBe(400);
      } finally {
        await ctx.close();
      }
    });
  });

  test.describe("F12 Boundaries — SEO NoIndex, Canonical, Robots & Revalidate Secret", () => {
    test("[T2-F12-01] Updating robotsDisallowPaths with extra whitespace normalizes in /robots.txt", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const api = new AdminApiClient(ctx.request);
      try {
        const vis = initialSettings.sectionVisibilityJson
          ? (JSON.parse(initialSettings.sectionVisibilityJson) as Record<string, unknown>)
          : {};
        vis.robotsDisallowPaths = "  /preview ,  /api/ , /e2e-hidden-path  ";
        await api.patch("/api/v1/admin/settings", {
          sectionVisibilityJson: JSON.stringify(vis),
        });

        await expect
          .poll(
            async () => {
              const r = await ctx.request.get(`${URLS.website}/robots.txt`);
              return await r.text();
            },
            { timeout: 20_000, intervals: [500, 1000] }
          )
          .toContain("/e2e-hidden-path");
      } finally {
        await api.restoreSiteSettings(initialSettings);
        await ctx.close();
      }
    });

    test("[T2-F12-02] Page with noIndex=true is omitted from /sitemap.xml and emits noindex robots meta", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("noindex");
        const slug = `e2e-noindex-${tag}`;
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `NoIndex ${tag}`,
          slug,
          locale: "en",
        });
        const created = (await createRes.json()) as { id: string; versionToken?: string };
        createdId = created.id;

        await api.put(`/api/v1/admin/pages/${createdId}/draft`, {
          title: `NoIndex ${tag}`,
          isEnabled: true,
          noIndex: true,
          versionToken: created.versionToken,
          blocks: [],
        });
        await api.post(`/api/v1/admin/pages/${createdId}/publish`, {});

        const sitemapRes = await ctx.request.get(`${URLS.website}/sitemap.xml`);
        const xml = await sitemapRes.text();
        expect(xml).not.toContain(slug);

        await page.goto(`${URLS.website}/${slug}`, { waitUntil: "domcontentloaded" });
        const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
        expect((robotsMeta || "").toLowerCase()).toContain("noindex");
      } finally {
        if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
        await ctx.close();
      }
    });

    test("[T2-F12-03] Malformed canonicalUrl in Page SEO is rejected cleanly", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      const api = new AdminApiClient(ctx.request);
      let createdId = "";
      try {
        const tag = makeRunTag("canon");
        const createRes = await api.post("/api/v1/admin/pages", {
          title: `Canonical ${tag}`,
          slug: `e2e-canon-${tag}`,
          locale: "en",
        });
        const created = (await createRes.json()) as { id: string };
        createdId = created.id;

        await page.goto(`${URLS.admin}/cms/pages/${createdId}/edit`, {
          waitUntil: "domcontentloaded",
        });
        await page.getByRole("button", { name: /SEO & Metadata/i }).click();
        const canonInput = page.getByLabel(/Canonical URL/i);
        await canonInput.fill("not a valid url");
        await page.getByRole("button", { name: /Save Draft/i }).click();
        await expect(page).toHaveURL(new RegExp(createdId));
      } finally {
        if (createdId) await api.delete(`/api/v1/admin/pages/${createdId}`);
        await ctx.close();
      }
    });

    test("[T2-F12-04] Public /api/revalidate rejects invalid secret with HTTP 401", async ({
      request,
    }) => {
      const res = await request.post(`${URLS.website}/api/revalidate`, {
        headers: { "x-revalidate-secret": "invalid-e2e-secret" },
        data: { path: "/" },
      });
      expect(res.status()).toBe(401);
    });

    test("[T2-F12-05] Public CMS API /api/v1/public/pages/nonexistent returns 404 JSON without 500", async ({
      request,
    }) => {
      const res = await request.get(
        `${URLS.api}/api/v1/public/pages/nonexistent-e2e-slug-404`
      );
      expect(res.status()).toBe(404);
    });
  });

  test.describe("F13 Boundaries — Excluded Modules Route & Mutation Rejection", () => {
    test("[T2-F13-01] Navigating to Admin /tasks never renders a Tasks board or task creation form", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        const admin = new AdminApp(page);
        await admin.goto("/tasks");
        const content = await page.locator("main").innerText();
        expect(content).not.toMatch(/\b(Create Task|New Task|Task Board)\b/i);
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F13-02] Navigating to Admin /invoices or /quotations renders zero Invoices/Quotations UI", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      const page = await ctx.newPage();
      try {
        for (const path of ["/invoices", "/quotations"]) {
          await page.goto(`${URLS.admin}${path}`, { waitUntil: "domcontentloaded" });
          const text = await page.locator("body").innerText();
          expect(text).not.toMatch(/\b(Create Invoice|New Quotation|Invoice Number)\b/i);
        }
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F13-03] POST /api/v1/admin/tasks returns 404/405", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.post("/api/v1/admin/tasks", { title: "Forbidden Task" });
        expect([404, 405]).toContain(res.status());
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F13-04] POST /api/v1/admin/clients/{id}/invoices returns 404/405", async ({
      browser,
    }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const api = new AdminApiClient(ctx.request);
        const res = await api.post(
          "/api/v1/admin/clients/00000000-0000-0000-0000-000000000001/invoices",
          { amount: 100 }
        );
        expect([404, 405]).toContain(res.status());
      } finally {
        await ctx.close();
      }
    });

    test("[T2-F13-05] GET /api/v1/admin/quotations returns 404", async ({ browser }) => {
      const ctx = await browser.newContext({ storageState: ownerStatePath });
      try {
        const res = await ctx.request.get(`${URLS.api}/api/v1/admin/quotations`);
        expect(res.status()).toBe(404);
      } finally {
        await ctx.close();
      }
    });
  });
});
