const DEV_FALLBACK_URL = "http://localhost:3000";

function readConfiguredSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return raw ? raw.replace(/\/+$/, "") : null;
}

export function getSiteUrl(): string {
  const configured = readConfiguredSiteUrl();

  if (process.env.NODE_ENV === "production") {
    if (!configured) {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL is required for production builds and runtime metadata.",
      );
    }
    if (/localhost|127\.0\.0\.1/i.test(configured)) {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL must not contain localhost in production.",
      );
    }
  }

  return configured || DEV_FALLBACK_URL;
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath === "/" ? "" : normalizedPath}`;
}

export function resolveCanonical(
  storedCanonical: string | null | undefined,
  path: string,
): string {
  const base = getSiteUrl();

  if (storedCanonical) {
    try {
      const candidate = new URL(storedCanonical, base);
      const baseUrl = new URL(base);
      const isLocalhost = /^(localhost|127\.0\.0\.1)$/i.test(candidate.hostname);
      const sameHost = candidate.host === baseUrl.host;

      if (!isLocalhost && (process.env.NODE_ENV !== "production" || sameHost)) {
        return candidate.toString().replace(/\/$/, "");
      }
    } catch {
      // Invalid stored URL: fall through to the canonical generated from the route.
    }
  }

  return absoluteUrl(path === "/" ? "/" : path).replace(/\/$/, "");
}
