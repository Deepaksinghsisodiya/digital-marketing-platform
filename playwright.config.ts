import { defineConfig, devices } from "@playwright/test";

const websiteUrl = process.env.E2E_WEBSITE_URL || "http://localhost:3000";
const adminUrl = process.env.E2E_ADMIN_URL || "http://localhost:5173";
const apiUrl = process.env.E2E_API_URL || "http://localhost:5201";
const disableWebServer = Boolean(process.env.E2E_NO_WEBSERVER);

export default defineConfig({
  testDir: "./e2e/tests",
  outputDir: "./test-results/artifacts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    baseURL: websiteUrl,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  ...(disableWebServer
    ? {}
    : {
        webServer: [
          {
            command:
              "dotnet run --project backend/src/Nexora.Api/Nexora.Api.csproj --no-launch-profile",
            url: `${apiUrl}/health/ready`,
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
          },
          {
            command: "pnpm --filter @nexora/website dev",
            url: websiteUrl,
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
          },
          {
            command: "pnpm --filter @nexora/admin dev",
            url: adminUrl,
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
          },
        ],
      }),
});
