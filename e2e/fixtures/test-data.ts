export const URLS = {
  website: (process.env.E2E_WEBSITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  admin: (process.env.E2E_ADMIN_URL || "http://localhost:5173").replace(/\/$/, ""),
  api: (process.env.E2E_API_URL || "http://localhost:5201").replace(/\/$/, ""),
} as const;

export interface ViewportSpec {
  width: number;
  height: number;
  label: string;
}

export const REQUIRED_VIEWPORTS: readonly ViewportSpec[] = [
  { width: 320, height: 568, label: "mobile-320" },
  { width: 375, height: 812, label: "mobile-375" },
  { width: 430, height: 932, label: "mobile-430" },
  { width: 768, height: 1024, label: "tablet-768" },
  { width: 1024, height: 768, label: "laptop-1024" },
  { width: 1366, height: 768, label: "laptop-1366" },
  { width: 1440, height: 900, label: "desktop-1440" },
  { width: 1920, height: 1080, label: "desktop-1920" },
  { width: 2560, height: 1440, label: "desktop-2560" },
] as const;

export const HOMEPAGE_VISIBILITY_KEYS = [
  "showHero",
  "showLogos",
  "showServices",
  "showProcess",
  "showStats",
  "showCaseStudies",
  "showTestimonials",
  "showBento",
  "showComparison",
  "showPricing",
  "showRoiCalculator",
  "showFaq",
  "showCta",
] as const;

export const EXCLUDED_MODULE_SLUGS = ["tasks", "quotations", "invoices"] as const;

export const UNVERIFIED_CLAIM_REGEXES: readonly RegExp[] = [
  /\b340%\b/i,
  /\b4-hour\s+sla\b/i,
  /\bwithin\s+4\s+business\s+hours\b/i,
  /\bSOC\s*2\b/i,
  /\bISO\s*27001\b/i,
  /\bLorem\s+ipsum\b/i,
];

export const FORBIDDEN_DEFAULT_COLORS = {
  violetHex: "#7657ff",
  violetRgb: "rgb(118, 87, 255)",
} as const;

export function makeRunTag(prefix = "e2e"): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export interface TestLeadData {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  service: string;
  budget: string;
  message: string;
}

export function makeTestLead(tag = makeRunTag("lead")): TestLeadData {
  return {
    fullName: `Nexora QA ${tag}`,
    email: `${tag}@nexora-e2e.example`,
    phone: "+91 98765 43210",
    company: `QA Corp ${tag}`,
    websiteUrl: "https://example-client.nexora-e2e.test",
    service: "Search Engine Optimization (SEO)",
    budget: "₹1L – ₹3L / mo",
    message: `Automated E2E verification inquiry (${tag}) requesting SEO & growth architecture assessment.`,
  };
}

export const ADVERSARIAL_INPUTS = {
  xssScript: "<script>alert('xss')</script>",
  xssImgOnerror: '<img src="x" onerror="alert(1)" />',
  sqlInjection: "'; DROP TABLE Leads; --",
  whitespaceOnly: "     ",
  invalidEmail: "not-a-valid-email",
  invalidUrl: "not-a-valid-url",
  oversizedText: "A".repeat(4500),
} as const;

export const MALICIOUS_SVG_SCRIPT =
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><script>alert(1)</script><rect width="64" height="64" fill="#2563eb"/></svg>';

export const MALICIOUS_SVG_ONLOAD =
  '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><circle cx="32" cy="32" r="24" fill="#2563eb"/></svg>';

export const MALICIOUS_SVG_FOREIGN_OBJECT =
  '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject width="50" height="50"><body xmlns="http://www.w3.org/1999/xhtml"><script>alert(1)</script></body></foreignObject></svg>';

// Genuine minimal 1x1 blue PNG (67 bytes, valid PNG signature + IHDR + IDAT + IEND with valid CRCs)
export const VALID_1X1_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkWPjfDwAEfQHzbpFsPDAAAAAElFTkSuQmCC";

export function createValidPngBuffer(): Buffer {
  return Buffer.from(VALID_1X1_PNG_BASE64, "base64");
}

export function createOversizedPngBuffer(sizeBytes = 5 * 1024 * 1024 + 2048): Buffer {
  const validHeader = createValidPngBuffer();
  const buf = Buffer.alloc(sizeBytes, 0);
  validHeader.copy(buf, 0);
  return buf;
}

export async function waitForTimeTrap(mountedAtMs: number, minElapsedMs = 3300): Promise<void> {
  const elapsed = Date.now() - mountedAtMs;
  const remaining = minElapsedMs - elapsed;
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}
