import fs from "node:fs";
import path from "node:path";
import { expect, type Browser, type Page } from "@playwright/test";
import { URLS } from "./test-data";

export interface AdminCredentials {
  email: string;
  password: string;
  newPassword?: string;
}

export const OWNER_STORAGE_STATE_PATH = path.resolve(
  process.cwd(),
  "test-results",
  ".auth",
  "owner.json"
);

export function getAdminCredentials(): AdminCredentials {
  const email =
    process.env.E2E_ADMIN_EMAIL ||
    process.env.SEED_ADMIN_EMAIL ||
    "admin@nexora.local";
  const password =
    process.env.E2E_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD || "";

  if (!password) {
    throw new Error(
      "Missing Admin credentials for E2E tests. Set E2E_ADMIN_PASSWORD (or SEED_ADMIN_PASSWORD) and optionally E2E_ADMIN_EMAIL / SEED_ADMIN_EMAIL before running Admin E2E tests."
    );
  }

  return {
    email,
    password,
    newPassword: process.env.E2E_ADMIN_NEW_PASSWORD,
  };
}

export async function loginAdminViaUi(
  page: Page,
  credentials: AdminCredentials = getAdminCredentials()
): Promise<void> {
  await page.goto(`${URLS.admin}/login`, { waitUntil: "domcontentloaded" });

  await page.getByLabel("Work Email").fill(credentials.email);
  await page.getByLabel("Password").fill(credentials.password);
  await page.getByRole("button", { name: /Sign In/i }).click();

  await page.waitForURL(
    (url) =>
      url.pathname.startsWith("/dashboard") ||
      url.pathname.startsWith("/auth/change-password"),
    { timeout: 20_000 }
  );

  if (page.url().includes("/auth/change-password")) {
    const nextPassword = credentials.newPassword;
    if (!nextPassword) {
      throw new Error(
        "Admin account has MustChangePassword=true and redirected to /auth/change-password. Set E2E_ADMIN_NEW_PASSWORD or clear MustChangePassword on the seeded test admin account."
      );
    }
    await page.getByLabel("Current Password").fill(credentials.password);
    await page.getByLabel("New Password").fill(nextPassword);
    await page.getByLabel("Confirm New Password").fill(nextPassword);
    await page.getByRole("button", { name: /Update Password & Continue/i }).click();
    await page.waitForURL((url) => url.pathname.startsWith("/dashboard"), {
      timeout: 20_000,
    });
  }

  await expect(page.getByRole("heading", { name: /Executive Overview/i })).toBeVisible({
    timeout: 15_000,
  });
}

export async function ensureOwnerStorageState(browser: Browser): Promise<string> {
  fs.mkdirSync(path.dirname(OWNER_STORAGE_STATE_PATH), { recursive: true });

  if (fs.existsSync(OWNER_STORAGE_STATE_PATH)) {
    const checkCtx = await browser.newContext({
      storageState: OWNER_STORAGE_STATE_PATH,
    });
    try {
      const meRes = await checkCtx.request.get(`${URLS.api}/api/v1/auth/me`);
      if (meRes.ok()) {
        return OWNER_STORAGE_STATE_PATH;
      }
    } finally {
      await checkCtx.close();
    }
  }

  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await loginAdminViaUi(page);
    await context.storageState({ path: OWNER_STORAGE_STATE_PATH });
  } finally {
    await context.close();
  }

  return OWNER_STORAGE_STATE_PATH;
}
