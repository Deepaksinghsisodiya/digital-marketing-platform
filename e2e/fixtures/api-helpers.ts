import { expect, type APIRequestContext, type APIResponse, type Page } from "@playwright/test";
import { URLS, makeRunTag } from "./test-data";

export interface RuntimeErrorTracker {
  consoleErrors: string[];
  pageErrors: string[];
  serverErrors: { url: string; status: number }[];
  reset: () => void;
  assertClean: (contextLabel?: string) => void;
}

export interface ErrorListenerOptions {
  allowMaintenance503?: boolean;
  ignoreStatusPredicate?: (url: string, status: number) => boolean;
}

export function attachErrorListeners(
  page: Page,
  options: ErrorListenerOptions = {}
): RuntimeErrorTracker {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const serverErrors: { url: string; status: number }[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      // Browser logs failed HTTP resources to console as well; keep tracked cleanly
      consoleErrors.push(text);
    }
  });

  page.on("pageerror", (err) => {
    pageErrors.push(err.message || String(err));
  });

  page.on("response", (res) => {
    const status = res.status();
    const url = res.url();
    if (status >= 500) {
      if (options.allowMaintenance503 && status === 503) {
        return;
      }
      if (options.ignoreStatusPredicate?.(url, status)) {
        return;
      }
      serverErrors.push({ url, status });
    }
  });

  return {
    consoleErrors,
    pageErrors,
    serverErrors,
    reset() {
      consoleErrors.length = 0;
      pageErrors.length = 0;
      serverErrors.length = 0;
    },
    assertClean(contextLabel = "page") {
      expect(
        pageErrors,
        `Uncaught pageerror on ${contextLabel}: ${pageErrors.join(" | ")}`
      ).toEqual([]);
      expect(
        serverErrors,
        `HTTP 5xx responses on ${contextLabel}: ${JSON.stringify(serverErrors)}`
      ).toEqual([]);
      expect(
        consoleErrors,
        `Console errors on ${contextLabel}: ${consoleErrors.join(" | ")}`
      ).toEqual([]);
    },
  };
}

export interface SiteSettingsRecord {
  companyName?: string;
  legalName?: string;
  supportEmail?: string;
  supportPhone?: string;
  address?: string;
  defaultRegion?: string;
  timeZoneId?: string;
  logoMediaId?: string | null;
  faviconMediaId?: string | null;
  bookingUrl?: string;
  sectionVisibilityJson?: string;
  themeTokensJson?: string;
  socialLinksJson?: string;
  trackingCodesJson?: string;
  announcementBarJson?: string;
  redirectRulesJson?: string;
  maintenanceMode?: boolean;
  maintenanceStartAtUtc?: string | null;
  maintenanceEndAtUtc?: string | null;
  [key: string]: unknown;
}

export interface CmsPageDetail {
  id: string;
  slug: string;
  locale: string;
  title: string;
  status: number;
  isEnabled: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  noIndex: boolean;
  versionToken?: string;
  publishedVersionId?: string | null;
  blocks: Array<Record<string, unknown>>;
}

export class AdminApiClient {
  private csrfToken: string | null = null;

  constructor(private readonly request: APIRequestContext) {}

  async ensureCsrfToken(forceRefresh = false): Promise<string> {
    if (this.csrfToken && !forceRefresh) {
      return this.csrfToken;
    }
    const res = await this.request.get(`${URLS.api}/api/v1/auth/csrf`);
    expect(res.ok(), `GET /api/v1/auth/csrf failed with ${res.status()}`).toBeTruthy();
    const body = (await res.json()) as { token?: string; csrfToken?: string };
    const token = body.token || body.csrfToken || "";
    if (!token) {
      const state = await this.request.storageState();
      const xsrfCookie = state.cookies.find((c) => c.name.includes("Antiforgery") || c.name.includes("XSRF"));
      this.csrfToken = xsrfCookie?.value || "";
    } else {
      this.csrfToken = token;
    }
    return this.csrfToken;
  }

  private async sendWithCsrf(
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    data?: unknown
  ): Promise<APIResponse> {
    const url = path.startsWith("http") ? path : `${URLS.api}${path}`;
    const token = await this.ensureCsrfToken();
    const headers: Record<string, string> = {
      "X-XSRF-TOKEN": token,
      "X-Correlation-Id": `e2e-${Date.now()}`,
    };
    let res = await this.request.fetch(url, { method, headers, data });
    if (res.status() === 400) {
      const text = await res.text();
      if (text.includes("CSRF_TOKEN_INVALID") || text.toLowerCase().includes("antiforgery")) {
        const refreshed = await this.ensureCsrfToken(true);
        res = await this.request.fetch(url, {
          method,
          headers: { ...headers, "X-XSRF-TOKEN": refreshed },
          data,
        });
      }
    }
    return res;
  }

  async get(path: string): Promise<APIResponse> {
    const url = path.startsWith("http") ? path : `${URLS.api}${path}`;
    return this.request.get(url, {
      headers: { "X-Correlation-Id": `e2e-${Date.now()}` },
    });
  }

  async post(path: string, data?: unknown): Promise<APIResponse> {
    return this.sendWithCsrf("POST", path, data);
  }

  async put(path: string, data?: unknown): Promise<APIResponse> {
    return this.sendWithCsrf("PUT", path, data);
  }

  async patch(path: string, data?: unknown): Promise<APIResponse> {
    return this.sendWithCsrf("PATCH", path, data);
  }

  async delete(path: string): Promise<APIResponse> {
    return this.sendWithCsrf("DELETE", path);
  }

  async login(email: string, password: string): Promise<{ mustChangePassword?: boolean }> {
    await this.ensureCsrfToken(true);
    const res = await this.post("/api/v1/auth/login", {
      email,
      password,
      rememberMe: false,
    });
    expect(res.ok(), `API login failed for ${email}: HTTP ${res.status()} ${await res.text()}`).toBeTruthy();
    await this.ensureCsrfToken(true);
    return (await res.json()) as { mustChangePassword?: boolean };
  }

  async snapshotSiteSettings(): Promise<SiteSettingsRecord> {
    const res = await this.get("/api/v1/admin/settings");
    expect(res.ok(), `Snapshot settings failed: HTTP ${res.status()}`).toBeTruthy();
    return (await res.json()) as SiteSettingsRecord;
  }

  async restoreSiteSettings(snapshot: SiteSettingsRecord): Promise<void> {
    const payload: Record<string, unknown> = {
      companyName: snapshot.companyName,
      legalName: snapshot.legalName,
      supportEmail: snapshot.supportEmail,
      supportPhone: snapshot.supportPhone,
      address: snapshot.address,
      defaultRegion: snapshot.defaultRegion,
      timeZoneId: snapshot.timeZoneId,
      logoMediaId: snapshot.logoMediaId ?? null,
      faviconMediaId: snapshot.faviconMediaId ?? null,
      bookingUrl: snapshot.bookingUrl,
      sectionVisibilityJson: snapshot.sectionVisibilityJson,
      themeTokensJson: snapshot.themeTokensJson,
      socialLinksJson: snapshot.socialLinksJson,
      trackingCodesJson: snapshot.trackingCodesJson,
      announcementBarJson: snapshot.announcementBarJson,
      redirectRulesJson: snapshot.redirectRulesJson,
      maintenanceMode: Boolean(snapshot.maintenanceMode),
      maintenanceStartAtUtc: snapshot.maintenanceStartAtUtc ?? null,
      maintenanceEndAtUtc: snapshot.maintenanceEndAtUtc ?? null,
    };
    const res = await this.patch("/api/v1/admin/settings", payload);
    expect(res.ok(), `Restore settings failed: HTTP ${res.status()} ${await res.text()}`).toBeTruthy();
  }

  async findPageBySlug(slug: string): Promise<CmsPageDetail | null> {
    const listRes = await this.get("/api/v1/admin/pages?pageSize=100");
    expect(listRes.ok()).toBeTruthy();
    const body = (await listRes.json()) as
      | CmsPageDetail[]
      | { items?: CmsPageDetail[] };
    const items = Array.isArray(body) ? body : body.items || [];
    const found = items.find((p) => p.slug === slug);
    if (!found) return null;
    const detailRes = await this.get(`/api/v1/admin/pages/${found.id}`);
    expect(detailRes.ok()).toBeTruthy();
    return (await detailRes.json()) as CmsPageDetail;
  }

  async restorePage(snapshot: CmsPageDetail): Promise<void> {
    const currentRes = await this.get(`/api/v1/admin/pages/${snapshot.id}`);
    if (!currentRes.ok()) return;
    const current = (await currentRes.json()) as CmsPageDetail;
    const draftRes = await this.put(`/api/v1/admin/pages/${snapshot.id}/draft`, {
      title: snapshot.title,
      isEnabled: snapshot.isEnabled,
      metaTitle: snapshot.metaTitle,
      metaDescription: snapshot.metaDescription,
      canonicalUrl: snapshot.canonicalUrl,
      ogImageUrl: snapshot.ogImageUrl,
      noIndex: snapshot.noIndex,
      versionToken: current.versionToken,
      blocks: snapshot.blocks,
    });
    expect(draftRes.ok(), `Restore draft failed: HTTP ${draftRes.status()} ${await draftRes.text()}`).toBeTruthy();
    if (snapshot.status === 2) {
      const pubRes = await this.post(`/api/v1/admin/pages/${snapshot.id}/publish`, {});
      expect(pubRes.ok(), `Restore publish failed: HTTP ${pubRes.status()}`).toBeTruthy();
    }
  }

  async createEphemeralUser(roleName: "Editor" | "Sales" | "Admin"): Promise<{
    id: string;
    email: string;
    password: string;
  }> {
    const tag = makeRunTag(roleName.toLowerCase());
    const email = `${tag}@nexora-e2e.example`;
    const password = `Nexora!Qa${Date.now()}#9`;
    const res = await this.post("/api/v1/admin/users/invite", {
      fullName: `E2E ${roleName} ${tag}`,
      email,
      roleName,
      initialPassword: password,
      mustChangePassword: false,
    });
    expect(
      res.ok(),
      `Failed to invite ephemeral ${roleName}: HTTP ${res.status()} ${await res.text()}`
    ).toBeTruthy();
    const created = (await res.json()) as { id: string; userId?: string };
    return {
      id: created.id || created.userId || "",
      email,
      password,
    };
  }

  async deleteUser(userId: string): Promise<void> {
    if (!userId) return;
    await this.delete(`/api/v1/admin/users/${userId}`);
  }
}

export async function waitForWebsiteSettingsPropagation(
  request: APIRequestContext,
  predicate: (settings: SiteSettingsRecord) => boolean,
  timeoutMs = 20_000
): Promise<SiteSettingsRecord> {
  let latest: SiteSettingsRecord = {};
  await expect
    .poll(
      async () => {
        const res = await request.get(`${URLS.api}/api/v1/public/site-settings`);
        if (!res.ok()) return false;
        latest = (await res.json()) as SiteSettingsRecord;
        return predicate(latest);
      },
      { timeout: timeoutMs, intervals: [500, 1000, 1500] }
    )
    .toBe(true);
  return latest;
}
