import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { REGION_CONFIG } from "./config/region";

interface DynamicRedirectRule {
  sourcePath?: string;
  destinationPath?: string;
  statusCode?: number;
  isActive?: boolean;
}

interface SiteControlsPayload {
  maintenanceMode?: boolean;
  maintenanceStartAtUtc?: string;
  maintenanceEndAtUtc?: string;
}

const STATIC_REDIRECTS: Record<string, string> = {
  "/portfolio": "/case-studies",
  "/work": "/case-studies",
  "/contact-us": "/contact",
  "/terms-and-conditions": "/terms",
  "/privacy-policy": "/privacy",
};

const API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5201";

let cachedDynamicRules: DynamicRedirectRule[] = [];
let cachedControls: SiteControlsPayload = {};
let cacheExpiresAt = 0;

async function getLiveSiteConfig(): Promise<{
  rules: DynamicRedirectRule[];
  controls: SiteControlsPayload;
}> {
  const now = Date.now();
  if (now < cacheExpiresAt) {
    return { rules: cachedDynamicRules, controls: cachedControls };
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/public/site-settings`, {
      signal: AbortSignal.timeout(1200),
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as {
        redirectRulesJson?: string;
        sectionVisibilityJson?: string;
      };
      if (data.redirectRulesJson) {
        const parsed = JSON.parse(data.redirectRulesJson);
        if (Array.isArray(parsed)) cachedDynamicRules = parsed;
      }
      if (data.sectionVisibilityJson) {
        const parsedControls = JSON.parse(data.sectionVisibilityJson);
        if (parsedControls && typeof parsedControls === "object") {
          cachedControls = parsedControls;
        }
      }
      cacheExpiresAt = now + 10_000;
      return { rules: cachedDynamicRules, controls: cachedControls };
    }
  } catch {
    // Keep last known rules/controls on transient fetch error
  }

  cacheExpiresAt = now + 3_000;
  return { rules: cachedDynamicRules, controls: cachedControls };
}

function isMaintenanceCurrentlyActive(controls: SiteControlsPayload): boolean {
  if (!controls.maintenanceMode) return false;
  const now = Date.now();
  if (controls.maintenanceStartAtUtc) {
    const startMs = Date.parse(controls.maintenanceStartAtUtc);
    if (!Number.isNaN(startMs) && now < startMs) return false;
  }
  if (controls.maintenanceEndAtUtc) {
    const endMs = Date.parse(controls.maintenanceEndAtUtc);
    if (!Number.isNaN(endMs) && now > endMs) return false;
  }
  return true;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const bypassQuery = request.nextUrl.searchParams.get("maintenance_bypass");
  const hasBypassCookie =
    request.cookies.get("nexora_maintenance_bypass")?.value === "1";

  const { rules: dynamicRules, controls } = await getLiveSiteConfig();

  // Handle Admin maintenance bypass activation/clear
  if (bypassQuery === "1") {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("maintenance_bypass");
    const res = NextResponse.redirect(cleanUrl);
    res.cookies.set("nexora_maintenance_bypass", "1", {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 2, // 2 hours
    });
    return res;
  }

  // Enforce HTTP 503 Maintenance Mode on public routes (excluding /maintenance, /preview, and bypassed admins)
  if (
    isMaintenanceCurrentlyActive(controls) &&
    pathname !== "/maintenance" &&
    !pathname.startsWith("/preview") &&
    !hasBypassCookie
  ) {
    const maintUrl = request.nextUrl.clone();
    maintUrl.pathname = "/maintenance";
    const res = NextResponse.rewrite(maintUrl, { status: 503 });
    res.headers.set("Retry-After", "3600");
    return res;
  }

  const matchedDynamic = dynamicRules.find(
    (r) =>
      r.isActive !== false &&
      r.sourcePath &&
      r.destinationPath &&
      r.sourcePath.toLowerCase() === pathname.toLowerCase(),
  );

  if (matchedDynamic && matchedDynamic.destinationPath) {
    const target = matchedDynamic.destinationPath.startsWith("http")
      ? matchedDynamic.destinationPath
      : new URL(matchedDynamic.destinationPath, request.url);
    return NextResponse.redirect(
      target,
      matchedDynamic.statusCode === 302 ? 302 : 301,
    );
  }

  if (STATIC_REDIRECTS[pathname]) {
    return NextResponse.redirect(
      new URL(STATIC_REDIRECTS[pathname], request.url),
      301,
    );
  }

  const response = NextResponse.next();

  // If cookie is not present, resolve from Accept-Language and set cookie
  if (!request.cookies.has(REGION_CONFIG.cookieName)) {
    const acceptLanguage = request.headers.get("accept-language") || "";
    const initialRegion = acceptLanguage.includes("en-US")
      ? "US"
      : REGION_CONFIG.defaultRegion;

    response.cookies.set(REGION_CONFIG.cookieName, initialRegion, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }

  // Set response header for cache-safety tracking
  response.headers.set("x-nexora-region-strategy", REGION_CONFIG.urlStrategy);

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
