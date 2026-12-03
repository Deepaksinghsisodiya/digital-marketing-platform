import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  sanitizeGtmId,
  sanitizeGa4Id,
  sanitizeClarityId,
  sanitizeMetaPixelId,
  sanitizeLinkedInPartnerId,
  sanitizeHotjarSiteId,
  sanitizeGscToken,
  sanitizeTrackingCodes,
} from "./trackingValidation";

describe("trackingValidation strict allowlist sanitization", () => {
  it("accepts valid tracking IDs across all providers", () => {
    expect(sanitizeGtmId("GTM-ABC1234")).toBe("GTM-ABC1234");
    expect(sanitizeGtmId("  gtm-xyz9988  ")).toBe("GTM-XYZ9988");
    expect(sanitizeGa4Id("G-ABC1234567")).toBe("G-ABC1234567");
    expect(sanitizeClarityId("clarity99x")).toBe("clarity99x");
    expect(sanitizeMetaPixelId("123456789012345")).toBe("123456789012345");
    expect(sanitizeLinkedInPartnerId("1234567")).toBe("1234567");
    expect(sanitizeHotjarSiteId("3456789")).toBe("3456789");
    expect(sanitizeGscToken("abcDEF_12345-67890")).toBe("abcDEF_12345-67890");
  });

  it("rejects XSS and script/attribute injection payloads", () => {
    const payloads = [
      "G-123');alert(1);//",
      '"><script>alert(1)</script>',
      "12345'alert(1)",
      "GTM-1234;window.location='//evil.test'",
      "javascript:alert(1)",
      "G-ABC1234567&foo=bar",
      "",
      "   ",
    ];

    for (const payload of payloads) {
      expect(sanitizeGtmId(payload)).toBeNull();
      expect(sanitizeGa4Id(payload)).toBeNull();
      expect(sanitizeClarityId(payload)).toBeNull();
      expect(sanitizeMetaPixelId(payload)).toBeNull();
      expect(sanitizeLinkedInPartnerId(payload)).toBeNull();
      expect(sanitizeHotjarSiteId(payload)).toBeNull();
      expect(sanitizeGscToken(payload)).toBeNull();
    }
  });

  it("sanitizes a full TrackingCodesConfig object and drops malicious fields", () => {
    const result = sanitizeTrackingCodes({
      gtmContainerId: "GTM-NXR1234",
      gaMeasurementId: "G-123');alert(1);//",
      metaPixelId: "987654321012345",
      linkedInPartnerId: '12345"onload="alert(1)',
      clarityId: "clar1234",
      hotjarSiteId: "not-a-number",
      searchConsoleVerification: "valid_GSC_token-123456",
    });

    expect(result).toEqual({
      gtmContainerId: "GTM-NXR1234",
      gaMeasurementId: undefined,
      metaPixelId: "987654321012345",
      linkedInPartnerId: undefined,
      clarityId: "clar1234",
      hotjarSiteId: undefined,
      searchConsoleVerification: "valid_GSC_token-123456",
    });
  });

  it("ensures TrackingScripts.tsx never uses inline script textContent interpolation", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "./TrackingScripts.tsx"),
      "utf-8",
    );
    expect(source).not.toContain(".textContent");
    expect(source).toContain("encodeURIComponent");
    expect(source).toContain("sanitizeTrackingCodes");
  });
});
