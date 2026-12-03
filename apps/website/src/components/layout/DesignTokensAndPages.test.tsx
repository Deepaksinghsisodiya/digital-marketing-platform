import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import {
  NEXORA_BLUE_PRESET,
  SYSTEM_THEME_PRESETS,
  resolveTheme,
  themeToCss,
  tokens,
} from "@nexora/design-tokens";

const mocks = vi.hoisted(() => ({
  getPublicSiteSettings: vi.fn(),
  getPublicMenu: vi.fn(),
  getPreviewPage: vi.fn(),
}));

vi.mock("@/lib/cms", () => ({
  getPublicSiteSettings: mocks.getPublicSiteSettings,
  getPublicMenu: mocks.getPublicMenu,
  getPreviewPage: mocks.getPreviewPage,
}));

vi.mock("@/components/blocks/BlockRenderer", () => ({
  BlockRenderer: ({ blocks }: { blocks: Array<{ id: string }> }) =>
    React.createElement("div", { "data-testid": "mock-blocks" }, `blocks:${blocks.length}`),
}));

import NotFound from "@/app/not-found";
import PreviewPage from "@/app/preview/page";

describe("@nexora/design-tokens Navy & Electric Blue unification", () => {
  it("defaults resolveTheme() and SYSTEM_THEME_PRESETS[0] to NEXORA_BLUE_PRESET while preserving legacy presets", () => {
    expect(SYSTEM_THEME_PRESETS[0]?.id).toBe("nexora-blue");
    const def = resolveTheme();
    expect(def.id).toBe("nexora-blue");
    expect(def.colors.light.primary).toBe("#2563EB");
    expect(def.colors.light.navy).toBe("#0A192F");

    const css = themeToCss(NEXORA_BLUE_PRESET);
    expect(css).toContain("--nexora-primary-rgb: 37 99 235;");
    expect(css).toContain("--nexora-blue: #2563EB;");
    expect(tokens.colors.navy).toContain("#0F172A");

    // Legacy preset still resolves cleanly for Admin compatibility
    const legacy = resolveTheme({ id: "cyber-emerald" });
    expect(legacy.id).toBe("cyber-emerald");
  });
});

describe("not-found.tsx & preview/page.tsx layout integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders NotFound safely with Header, Footer, and custom CMS text when backend returns settings & menus", async () => {
    mocks.getPublicSiteSettings.mockResolvedValue({
      companyName: "Nexora",
      defaultRegion: "IN",
      supportedRegions: ["IN"],
      timeZoneId: "Asia/Kolkata",
      supportEmail: "hello@nexora.digital",
      supportPhone: "+18005550199",
      sectionVisibilityJson: JSON.stringify({
        notFoundTitle: "Custom Missing Title",
        notFoundMessage: "Custom missing description.",
      }),
    });
    mocks.getPublicMenu.mockImplementation(async (key: string) => ({
      id: `menu-${key}`,
      key,
      title: key,
      items: [
        {
          id: `${key}-1`,
          label: key === "header" ? "HeaderServices" : "FooterResources",
          url: "/services",
          displayOrder: 0,
          children: [],
        },
      ],
    }));

    const element = await NotFound();
    const html = renderToString(element);

    expect(html).toContain('id="main-content"');
    expect(html).toContain("Custom Missing Title");
    expect(html).toContain("Custom missing description.");
    expect(html).toContain("HeaderServices");
    expect(html).toContain("Cookie Settings");
    expect(html).toContain("grid-cols-1 sm:grid-cols-3");
    expect(html).not.toContain("/blog");
    expect(html).not.toMatch(/amber-/);
  });

  it("renders NotFound gracefully when CMS returns null (offline backend)", async () => {
    mocks.getPublicSiteSettings.mockResolvedValue(null);
    mocks.getPublicMenu.mockResolvedValue(null);

    const element = await NotFound();
    const html = renderToString(element);

    expect(html).toContain("Page Not Found");
    expect(html).toContain('id="main-content"');
  });

  it("renders PreviewPage with headerMenu, footerMenu, relative preview bar, and no animate-pulse", async () => {
    mocks.getPreviewPage.mockResolvedValue({
      id: "p1",
      slug: "landing-draft",
      locale: "en",
      title: "Draft Landing",
      noIndex: true,
      versionNumber: 2,
      blocks: [{ id: "b1" }],
      publishedAtUtc: "2026-12-01T00:00:00Z",
    });
    mocks.getPublicSiteSettings.mockResolvedValue({
      companyName: "Nexora",
      defaultRegion: "IN",
      supportedRegions: ["IN"],
      timeZoneId: "Asia/Kolkata",
      supportEmail: "hello@nexora.digital",
      supportPhone: "+18005550199",
    });
    mocks.getPublicMenu.mockImplementation(async (key: string) => ({
      id: `prev-${key}`,
      key,
      title: key,
      items: [
        {
          id: `${key}-item`,
          label: key === "header" ? "PreviewNavLink" : "PreviewFooterCol",
          url: "/services",
          displayOrder: 0,
          children:
            key === "footer"
              ? [{ id: "fc-1", label: "PreviewFooterChild", url: "/services/seo", displayOrder: 0, children: [] }]
              : [],
        },
      ],
    }));

    const element = await PreviewPage({ searchParams: Promise.resolve({ token: "valid-token" }) });
    const html = renderToString(element);

    expect(html).toContain("DRAFT PREVIEW MODE");
    expect(html).toContain("relative z-50");
    expect(html).not.toContain("sticky top-0 z-50 bg-amber-500");
    expect(html).not.toContain("animate-pulse");
    expect(html).toContain("PreviewNavLink");
    expect(html).toContain("PreviewFooterChild");
    expect(html).toContain('id="main-content"');
  });
});
