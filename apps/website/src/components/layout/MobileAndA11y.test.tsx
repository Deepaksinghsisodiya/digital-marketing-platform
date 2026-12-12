import { describe, it, expect } from "vitest";
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { renderToString } from "react-dom/server";
import { MobileStickyBar } from "./MobileStickyBar";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { CookieBanner } from "./CookieBanner";
import { ExitIntentOffer } from "./ExitIntentOffer";

describe("Mobile and Accessibility Suite", () => {
  it("renders MobileStickyBar with tap targets and action links", () => {
    const html = renderToString(
      <MobileStickyBar
        supportPhone="+1 (800) 555-0199"
        bookingUrl="/book-a-call"
      />,
    );
    expect(html).toContain("tel:+18005550199");
    expect(html).toContain("wa.me/18005550199");
    expect(html).toContain("/book-a-call");
    expect(html).toContain("Call Now");
    expect(html).toContain("WhatsApp");
    expect(html).toContain("Book Call");
    expect(html).toContain("min-h-[44px]");
    expect(html).toContain("z-30");
    expect(html).not.toMatch(/emerald-|animate-ping/);
  });

  it("renders FloatingWhatsApp when phone number is supplied", () => {
    const html = renderToString(<FloatingWhatsApp phone="+91 98765 43210" />);
    expect(html).toContain("https://wa.me/919876543210");
    expect(html).toContain("Chat with us on WhatsApp");
    expect(html).toContain("Chat on WhatsApp");
    expect(html).toContain("z-30");
    expect(html).not.toMatch(/emerald-|animate-ping/);
  });

  it("safely handles CookieBanner SSR mounting and always registers preferences event listener", () => {
    // In server rendering environment, CookieBanner intentionally returns null
    // until client hydration checks localStorage consent status.
    const html = renderToString(<CookieBanner />);
    expect(html).toBe("");

    const source = fs.readFileSync(
      path.resolve(__dirname, "./CookieBanner.tsx"),
      "utf-8",
    );
    const effectBlock = source.slice(
      source.indexOf("useEffect(() => {"),
      source.indexOf("const handleAcceptAll"),
    );
    expect(effectBlock).toContain("nexora_open_cookie_preferences");
    expect(effectBlock).not.toMatch(/if\s*\(!existing\)\s*\{[^}]*return\s+\(\)/);
    expect(source).not.toMatch(/emerald-/);
  });

  it("renders ExitIntentOffer cleanly without unverified scarcity or SLA claims", () => {
    const html = renderToString(<ExitIntentOffer supportPhone="+1 800 555 0199" />);
    expect(html).toBe("");

    const source = fs.readFileSync(
      path.resolve(__dirname, "./ExitIntentOffer.tsx"),
      "utf-8",
    );
    expect(source).not.toContain("2 Slots Left");
    expect(source).not.toContain("within 24 hours");
    expect(source).toContain("if (!res.ok)");
  });
});
