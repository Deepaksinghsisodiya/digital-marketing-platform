import { afterEach, describe, expect, it, vi } from "vitest";
import { absoluteUrl, getSiteUrl, resolveCanonical } from "./site-url";

describe("site-url", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the configured site URL for absolute links", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.nexora.example/");
    expect(getSiteUrl()).toBe("https://www.nexora.example");
    expect(absoluteUrl("/pricing")).toBe("https://www.nexora.example/pricing");
  });

  it("replaces localhost stored canonicals with the route canonical", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.nexora.example");
    expect(resolveCanonical("http://localhost:3000/resources", "/resources")).toBe(
      "https://www.nexora.example/resources",
    );
  });

  it("ignores stored canonicals from another host in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.nexora.example");
    expect(resolveCanonical("https://old.example.com/pricing", "/pricing")).toBe(
      "https://www.nexora.example/pricing",
    );
  });

  it("fails fast when production site URL is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(() => getSiteUrl()).toThrow(/NEXT_PUBLIC_SITE_URL is required/);
  });
});
