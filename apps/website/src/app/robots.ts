import type { MetadataRoute } from "next";
import { getPublicSiteSettings } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let disallow = ["/preview", "/api/"];

  const settings = await getPublicSiteSettings();
  if (settings?.sectionVisibilityJson) {
    try {
      const parsed = JSON.parse(settings.sectionVisibilityJson);
      if (typeof parsed.robotsDisallowPaths === "string" && parsed.robotsDisallowPaths.trim()) {
        const customPaths = parsed.robotsDisallowPaths
          .split(",")
          .map((p: string) => p.trim())
          .filter(Boolean);
        if (customPaths.length > 0) {
          disallow = customPaths;
        }
      }
    } catch {
      // safe fallback
    }
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow,
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
