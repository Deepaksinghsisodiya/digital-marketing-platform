import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

interface SitemapPageItem {
  slug: string;
  locale?: string;
  updatedAtUtc?: string;
}

interface BlogPostSummary {
  slug: string;
  updatedAtUtc?: string;
  publishedAtUtc?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";

  let publishedSlugs = new Set<string>();
  let dynamicPageEntries: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${apiUrl}/api/v1/public/pages/published-sitemap`, {
      next: { revalidate: 3600, tags: ["cms-pages"] },
    });
    if (res.ok) {
      const pages: SitemapPageItem[] = await res.json();
      publishedSlugs = new Set(pages.map((p) => p.slug));
      dynamicPageEntries = pages
        .filter((p) => p.slug && p.slug !== "home")
        .map((p) => ({
          url: `${siteUrl}/${p.slug.replace(/^\//, "")}`,
          lastModified: p.updatedAtUtc ? new Date(p.updatedAtUtc) : new Date(),
          changeFrequency: "weekly",
          priority: 0.8,
        }));
    }
  } catch {
    // API offline during static pre-rendering
  }

  // Only include non-CMS static routes that are always real. CMS-backed routes
  // are emitted from the published-sitemap payload so draft/noindex/empty pages
  // never leak into the sitemap.
  const staticRoutes: Array<{ slug: string; priority: number; changeFrequency: "daily" | "monthly" | "weekly" }> = [
    { slug: "home", priority: 1.0, changeFrequency: "daily" },
    { slug: "contact", priority: 0.8, changeFrequency: "monthly" },
    { slug: "blog", priority: 0.9, changeFrequency: "daily" },
  ];
  const staticEntries: MetadataRoute.Sitemap = staticRoutes
    .filter((route) => route.slug === "contact" || route.slug === "blog" || publishedSlugs.has(route.slug))
    .map((route) => ({
      url: route.slug === "home" ? siteUrl : `${siteUrl}/${route.slug}`,
      lastModified: new Date(),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }));

  let dynamicPostEntries: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${apiUrl}/api/v1/public/posts?pageSize=100`, {
      next: { revalidate: 3600, tags: ["blog-posts"] },
    });
    if (res.ok) {
      const data = await res.json();
      const posts: BlogPostSummary[] = data.items || [];
      dynamicPostEntries = posts.map((post) => ({
        url: `${siteUrl}/blog/${post.slug}`,
        lastModified:
          post.updatedAtUtc || post.publishedAtUtc
            ? new Date(post.updatedAtUtc || post.publishedAtUtc!)
            : new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      }));
    }
  } catch {
    // API offline during static pre-rendering
  }

  // Deduplicate by URL across static & CMS-published entries
  const seen = new Set<string>();
  return [...staticEntries, ...dynamicPageEntries, ...dynamicPostEntries].filter(
    (entry) => {
      if (seen.has(entry.url)) return false;
      seen.add(entry.url);
      return true;
    },
  );
}
