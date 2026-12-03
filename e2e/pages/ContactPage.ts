import { expect, type Locator, type Page } from "@playwright/test";
import { URLS, type TestLeadData, waitForTimeTrap } from "../fixtures/test-data";

export class ContactPage {
  private mountedAtMs = Date.now();

  constructor(private readonly page: Page) {}

  async goto(route: "/contact" | "/free-audit" | "/book-a-call" = "/contact"): Promise<void> {
    const formConfigPromise = this.page
      .waitForResponse(
        (res) => res.url().includes("/api/v1/public/forms/") && res.request().method() === "GET",
        { timeout: 10_000 }
      )
      .catch(() => null);

    await this.page.goto(`${URLS.website}${route}`, { waitUntil: "domcontentloaded" });
    await formConfigPromise;
    this.mountedAtMs = Date.now();
  }

  fullNameInput(): Locator {
    return this.page.getByPlaceholder("Enter your full name");
  }

  emailInput(): Locator {
    return this.page.getByPlaceholder("name@company.com");
  }

  phoneInput(): Locator {
    return this.page.getByPlaceholder("+91 98765 43210");
  }

  companyInput(): Locator {
    return this.page.getByPlaceholder("Your company name");
  }

  websiteUrlInput(): Locator {
    return this.page.getByPlaceholder("https://yourbrand.com");
  }

  serviceSelect(): Locator {
    return this.page.locator("form select").first();
  }

  budgetSelect(): Locator {
    return this.page.locator("form select").nth(1);
  }

  detailsTextarea(): Locator {
    return this.page.getByPlaceholder(/Tell us about your target audience/i);
  }

  consentCheckbox(): Locator {
    return this.page.getByRole("checkbox", { name: /consent to Nexora/i });
  }

  submitButton(labelPattern: RegExp = /Submit Inquiry|Claim Free 20-Point Audit Report/i): Locator {
    return this.page.getByRole("button", { name: labelPattern });
  }

  async fillContactForm(
    data: Partial<TestLeadData>,
    options: { includeWebsiteUrl?: boolean; checkConsent?: boolean } = {}
  ): Promise<void> {
    if (data.fullName !== undefined) await this.fullNameInput().fill(data.fullName);
    if (data.email !== undefined) await this.emailInput().fill(data.email);
    if (data.phone !== undefined) await this.phoneInput().fill(data.phone);
    if (data.company !== undefined) await this.companyInput().fill(data.company);
    if (options.includeWebsiteUrl && data.websiteUrl !== undefined) {
      await this.websiteUrlInput().fill(data.websiteUrl);
    }
    if (data.service !== undefined) {
      const sel = this.serviceSelect();
      if ((await sel.count()) > 0) {
        const hasOption = await sel
          .locator(`option[value="${data.service}"]`)
          .count();
        if (hasOption > 0) {
          await sel.selectOption(data.service);
        }
      }
    }
    if (data.budget !== undefined) {
      const budget = this.budgetSelect();
      if ((await budget.count()) > 0) {
        const hasOpt = await budget.locator("option").allTextContents();
        if (hasOpt.some((t) => t.includes(data.budget!))) {
          await budget.selectOption({ label: data.budget });
        }
      }
    }
    if (data.message !== undefined) await this.detailsTextarea().fill(data.message);
    if (options.checkConsent !== false) {
      const cb = this.consentCheckbox();
      if (!(await cb.isChecked())) {
        await cb.check();
      }
    }
  }

  async submitAndWaitForApi(
    options: { waitMinTimeTrap?: boolean; labelPattern?: RegExp } = {}
  ): Promise<{ status: number; body: Record<string, unknown> }> {
    if (options.waitMinTimeTrap !== false) {
      await waitForTimeTrap(this.mountedAtMs, 3400);
    }
    const responsePromise = this.page.waitForResponse(
      (res) =>
        res.url().includes("/api/v1/public/forms/") &&
        res.url().includes("/submissions") &&
        res.request().method() === "POST"
    );
    await this.submitButton(options.labelPattern).click();
    const res = await responsePromise;
    let body: Record<string, unknown> = {};
    try {
      body = (await res.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }
    return { status: res.status(), body };
  }

  async bookDiscoveryCall(name: string, email: string, dateStr: string): Promise<number> {
    await expect(this.page.getByText(/Introductory Discovery Call/i)).toBeVisible();
    await this.page.getByPlaceholder("John Doe").fill(name);
    await this.page.getByPlaceholder("john@company.com").fill(email);
    await this.page.locator('input[type="date"]').fill(dateStr);

    await waitForTimeTrap(this.mountedAtMs, 3400);
    const responsePromise = this.page.waitForResponse(
      (res) =>
        res.url().includes("/api/v1/public/forms/") &&
        res.url().includes("/submissions") &&
        res.request().method() === "POST"
    );
    await this.page
      .getByRole("button", { name: /Confirm (15|30|45)-Min Calendar Reservation/i })
      .click();
    const res = await responsePromise;
    return res.status();
  }
}
