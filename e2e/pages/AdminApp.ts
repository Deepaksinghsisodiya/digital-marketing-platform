import { expect, type Page } from "@playwright/test";
import { URLS } from "../fixtures/test-data";

export class AdminApp {
  constructor(private readonly page: Page) {}

  async goto(route: string): Promise<void> {
    const target = route.startsWith("http") ? route : `${URLS.admin}${route}`;
    await this.page.goto(target, { waitUntil: "domcontentloaded" });
  }

  async openSidebarGroup(groupName: "Core Business" | "Website & CMS" | "Marketing & Proof" | "System & Security"): Promise<void> {
    const btn = this.page.locator("aside").getByRole("button", { name: new RegExp(groupName, "i") });
    if ((await btn.count()) > 0) {
      const expanded = await btn.getAttribute("aria-expanded");
      if (expanded === "false") {
        await btn.click();
      }
    }
  }

  async navigateViaSidebar(
    groupName: "Core Business" | "Website & CMS" | "Marketing & Proof" | "System & Security",
    linkName: string | RegExp
  ): Promise<void> {
    await this.openSidebarGroup(groupName);
    await this.page.locator("aside").getByRole("link", { name: linkName }).click();
  }

  async logout(): Promise<void> {
    await this.page.locator('button[title="Account menu"]').click();
    await this.page.getByRole("button", { name: /^Sign Out$/i }).click();
    await this.page.waitForURL((url) => url.pathname.startsWith("/login"), {
      timeout: 15_000,
    });
  }

  async openSettingsTab(tabLabel: string | RegExp): Promise<void> {
    await this.goto("/settings");
    await expect(
      this.page.getByRole("heading", { name: /Platform Master Configuration/i })
    ).toBeVisible();
    await this.page
      .getByRole("navigation", { name: "Settings navigation" })
      .getByRole("button", { name: tabLabel })
      .click();
  }

  async openLeadDossierBySearch(query: string): Promise<void> {
    await this.goto("/leads");
    await expect(this.page.getByRole("heading", { name: /Leads & Inbound Funnel/i })).toBeVisible();
    const tableBtn = this.page.getByRole("button", { name: /Table Directory/i });
    if (await tableBtn.isVisible()) {
      await tableBtn.click();
    }
    const searchInput = this.page.getByPlaceholder(/Search leads by name, email/i);
    await searchInput.fill(query);
    const row = this.page.locator("tr", { hasText: query }).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    const dossierBtn = row.getByRole("button", { name: /Dossier/i });
    if ((await dossierBtn.count()) > 0) {
      await dossierBtn.click();
    } else {
      await row.click();
    }
    await expect(this.page.getByRole("button", { name: "Overview" })).toBeVisible();
  }
}
