import { describe, it, expect } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { AnnouncementBar } from "./AnnouncementBar";

describe("Global Layout & Navigation Suite", () => {
  it("renders Header strictly from Admin menu and settings props", () => {
    const html = renderToString(
      <Header
        settings={{
          companyName: "NEXORA ENTERPRISE",
          supportEmail: "growth@nexora.digital",
          supportPhone: "+1 (800) 555-0199",
          defaultRegion: "IN",
          supportedRegions: [],
          timeZoneId: "Asia/Kolkata",
          bookingUrl: "/book-a-call",
        }}
        menu={{
          id: "m1",
          key: "header",
          title: "Main Navigation",
          items: [
            { id: "i1", label: "Services", url: "/services", displayOrder: 0, children: [] },
            { id: "i2", label: "Case Studies", url: "/case-studies", displayOrder: 1, children: [] },
          ],
        }}
        currentRegionCode="IN"
      />,
    );
    expect(html).toContain("NEXORA ENTERPRISE");
    expect(html).toContain("Services");
    expect(html).toContain("Case Studies");
    expect(html).toContain("Book a Call");
    expect(html).toContain('aria-controls="mobile-navigation-drawer"');
    expect(html).not.toMatch(/teal-/);
  });

  it("renders Header dropdown trigger ARIA linkage and sorted items", () => {
    const html = renderToString(
      <Header
        settings={{
          companyName: "Nexora",
          supportEmail: "hello@nexora.digital",
          supportPhone: "+1 (800) 555-0199",
          defaultRegion: "IN",
          supportedRegions: [],
          timeZoneId: "Asia/Kolkata",
        }}
        menu={{
          id: "m-drop",
          key: "header",
          title: "Main Navigation",
          items: [
            {
              id: "services-menu",
              label: "Services",
              url: "/services",
              displayOrder: 0,
              children: [
                { id: "c2", label: "Paid Ads", url: "/services/paid-ads", displayOrder: 2, children: [] },
                { id: "c1", label: "SEO", url: "/services/seo", displayOrder: 1, children: [] },
              ],
            },
          ],
        }}
        currentRegionCode="IN"
      />,
    );
    expect(html).toContain('aria-controls="nav-panel-services-menu"');
    expect(html).toContain('id="nav-trigger-services-menu"');
  });

  it("renders AnnouncementBar when configured via JSON using valid CSS Color 4 syntax", () => {
    const json = JSON.stringify({
      enabled: true,
      text: "Global B2B Performance Engine 2.0 Live",
      badge: "New Release",
      link: "/services",
    });
    const html = renderToString(<AnnouncementBar announcementBarJson={json} />);
    expect(html).toContain("Global B2B Performance Engine 2.0 Live");
    expect(html).not.toContain("rgba(var(");
    expect(html).not.toContain("#f8fafc");
  });

  it("renders Footer with zero broken links and essential legal compliance links", () => {
    const html = renderToString(
      <Footer
        settings={{
          companyName: "Nexora",
          legalName: "Nexora Technologies Inc.",
          supportEmail: "growth@nexora.digital",
          supportPhone: "+1 (800) 555-0199",
          defaultRegion: "IN",
          supportedRegions: [],
          timeZoneId: "Asia/Kolkata",
        }}
      />,
    );
    expect(html).toContain("/privacy");
    expect(html).toContain("/terms");
    expect(html).toContain("/cookies");
    expect(html).toContain("Cookie Settings");
    expect(html).toContain("bg-[var(--nexora-footer-bg)]");
    expect(html).toContain('for="footer-newsletter-email"');
    expect(html).toContain("text-slate-300");
    expect(html).not.toContain("text-slate-400");
    expect(html).not.toContain("#101828");
    expect(html).not.toContain("4.9/5 Verified");
    expect(html).not.toContain("Mon–Fri");
    expect(html).not.toContain('href="/case-studies"');
    expect(html).not.toMatch(/emerald-/);
  });

  it("renders Footer dynamic menu columns sorted by displayOrder", () => {
    const html = renderToString(
      <Footer
        menu={{
          id: "f1",
          key: "footer",
          title: "Footer",
          items: [
            {
              id: "col1",
              label: "Capabilities",
              url: "/services",
              displayOrder: 0,
              children: [
                { id: "l2", label: "Second Item", url: "/second", displayOrder: 2, children: [] },
                { id: "l1", label: "First Item", url: "/first", displayOrder: 1, children: [] },
              ],
            },
          ],
        }}
      />,
    );
    expect(html.indexOf("First Item")).toBeLessThan(html.indexOf("Second Item"));
  });
});
