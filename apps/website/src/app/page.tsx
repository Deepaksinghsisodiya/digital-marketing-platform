import Link from "next/link";
import { resolveRegion } from "../config/region";
import {
  getPublicPage,
  getPublicSiteSettings,
  getPublicMenu,
  type CmsBlock,
} from "../lib/cms";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { BlockRenderer } from "../components/blocks/BlockRenderer";
import { KnowledgeBaseSection } from "../components/home/KnowledgeBaseSection";
import { Reveal } from "../components/motion/Reveal";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

import {
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface BlogPostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  category?: string;
  tags?: string;
  authorName?: string;
  publishedAtUtc?: string;
  coverImageUrl?: string;
}

async function getLatestPosts(): Promise<BlogPostSummary[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";
  try {
    const res = await fetch(`${apiUrl}/api/v1/public/posts?pageSize=3`, {
      next: {
        revalidate: 3600,
        tags: ["blog-posts"],
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch {
    return [];
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const cmsPage = await getPublicPage("home", region.code);

  if (cmsPage) {
    return {
      title:
        cmsPage.metaTitle ||
        cmsPage.title ||
        "Nexora — Digital Growth & Technology Agency",
      description:
        cmsPage.metaDescription ||
        "We Build Brands, Engineer Digital Experiences & Accelerate Business Growth.",
      alternates: {
        canonical: cmsPage.canonicalUrl || siteUrl,
      },
      robots: cmsPage.noIndex
        ? { index: false, follow: false }
        : { index: true, follow: true },
    };
  }

  return {
    title: "Nexora — Digital Growth & Technology Agency",
    description:
      "Technology Meets Creativity. Growth Becomes Reality. Enterprise SEO, Next.js web development, and intelligent AI automation for high-growth global brands.",
    alternates: {
      canonical: siteUrl,
    },
  };
}

const FALLBACK_HERO_SLIDER_BLOCK: CmsBlock = {
  id: "hero-fallback-slider",
  type: "Hero",
  schemaVersion: 1,
  enabled: true,
  settings: {},
  content: {
    isSlider: false,
    autoplay: false,
    slides: [
      {
        id: "slide-1",
        tag: "Digital Marketing & Technology Agency",
        headline: "Transform Your Digital Presence Into Measurable Growth.",
        subheadline:
          "Strategic digital marketing, high-performance web engineering, and practical automation systems built to help ambitious businesses grow.",
        primaryCtaText: "Let's Talk",
        primaryCtaLink: "/contact",
        secondaryCtaText: "Explore Our Services",
        secondaryCtaLink: "/services",
      },
    ],
  },
};

const FALLBACK_FEATURE_GRID_BLOCK: CmsBlock = {
  id: "feature-grid-fallback",
  type: "FeatureGrid",
  schemaVersion: 1,
  enabled: true,
  settings: {},
  content: {
    sectionTitle: "Full-Stack Growth & Technology Capabilities",
    sectionSubtitle:
      "Everything your business needs to attract qualified inquiries, improve conversion rates, and build a reliable digital foundation.",
  },
};

const FALLBACK_PROCESS_BLOCK: CmsBlock = {
  id: "process-timeline-fallback",
  type: "ProcessTimeline",
  schemaVersion: 1,
  enabled: true,
  settings: {},
  content: {
    title: "How We Work",
    subtitle:
      "A structured 4-phase delivery methodology from discovery and strategy to execution and continuous optimization.",
  },
};

const FALLBACK_FAQ_BLOCK: CmsBlock = {
  id: "faq-fallback",
  type: "FAQ",
  schemaVersion: 1,
  enabled: true,
  settings: {},
  content: {
    title: "Frequently Asked Questions",
  },
};

const FALLBACK_CTA_BLOCK: CmsBlock = {
  id: "cta-fallback",
  type: "CTA",
  schemaVersion: 1,
  enabled: true,
  settings: {},
  content: {
    headline: "Ready to Build a Stronger Digital Growth Engine?",
    buttonText: "Schedule a Consultation",
    buttonLink: "/contact",
  },
};

const FALLBACK_INDUSTRY_BLOCK: CmsBlock = {
  id: "industry-fallback",
  type: "Industry",
  schemaVersion: 1,
  enabled: true,
  settings: {},
  content: {},
};

const DEFAULT_PAGE_BLOCKS: CmsBlock[] = [
  FALLBACK_HERO_SLIDER_BLOCK,
  FALLBACK_FEATURE_GRID_BLOCK,
  FALLBACK_PROCESS_BLOCK,
  FALLBACK_INDUSTRY_BLOCK,
  FALLBACK_FAQ_BLOCK,
  FALLBACK_CTA_BLOCK,
];

export default async function HomePage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, latestPosts, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("home", region.code),
    getPublicSiteSettings(),
    getLatestPosts(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  let sectionVisibility: Record<string, boolean> = {
    showHero: true,
    showMetricsBar: true,
    showCapabilitiesGrid: true,
    showBlogInsights: true,
    showCtaBanner: true,
    showFaq: true,
  };
  try {
    if (siteSettings?.sectionVisibilityJson) {
      const parsed = JSON.parse(siteSettings.sectionVisibilityJson);
      sectionVisibility = { ...sectionVisibility, ...parsed };
    }
  } catch {
    // fallback defaults
  }

  // Filter CMS blocks based on global section visibility toggles
  const filteredBlocks = (cmsPage?.blocks || []).filter((block) => {
    if (!block.enabled) return false;
    const type = (block.type || "").toLowerCase();
    if (type === "hero" && sectionVisibility.showHero === false) return false;
    if (
      (type === "stats" || type === "metrics") &&
      sectionVisibility.showMetricsBar === false
    )
      return false;
    if (
      (type === "featuregrid" || type === "features") &&
      sectionVisibility.showCapabilitiesGrid === false
    )
      return false;
    if (type === "cta" && sectionVisibility.showCtaBanner === false)
      return false;
    if (type === "faq" && sectionVisibility.showFaq === false) return false;
    if (type === "testimonials" && (sectionVisibility as Record<string, boolean>).showTestimonials === false) return false;
    if ((type === "casestudies" || type === "portfolio") && (sectionVisibility as Record<string, boolean>).showCaseStudies === false) return false;
    if (
      (type === "pricing" || type === "pricingblock") &&
      (sectionVisibility as Record<string, boolean>).showPricing === false
    ) {
      return false;
    }
    if (
      (type === "roicalculator" || type === "roi") &&
      (sectionVisibility as Record<string, boolean>).showRoiCalculator === false
    ) {
      return false;
    }
    if (
      (type === "comparisontable" || type === "comparison") &&
      (sectionVisibility as Record<string, boolean>).showComparison === false
    ) {
      return false;
    }
    if (type === "processsteps" && (sectionVisibility as Record<string, boolean>).showProcess === false) return false;
    if (
      ["industry", "industryblock", "industries"].includes(type) &&
      (sectionVisibility as Record<string, boolean>).showIndustries === false
    ) {
      return false;
    }
    if (type === "logostrip" && (sectionVisibility as Record<string, boolean>).showLogos === false) return false;
    return true;
  });

  const baseBlocks =
    filteredBlocks.length > 0 ? filteredBlocks : DEFAULT_PAGE_BLOCKS;

  const hasIndustryBlock = baseBlocks.some((b) =>
    ["industry", "industryblock", "industries"].includes((b.type || "").toLowerCase())
  );

  const rawBlocksToRender =
    !hasIndustryBlock && (sectionVisibility as Record<string, boolean>).showIndustries !== false
      ? (() => {
          const idx = baseBlocks.findIndex((b) =>
            ["faq", "cta", "ctabanner"].includes((b.type || "").toLowerCase())
          );
          if (idx === -1) return [...baseBlocks, FALLBACK_INDUSTRY_BLOCK];
          return [
            ...baseBlocks.slice(0, idx),
            FALLBACK_INDUSTRY_BLOCK,
            ...baseBlocks.slice(idx),
          ];
        })()
      : baseBlocks;

  const blocksToRender = rawBlocksToRender.map((b) =>
    (b.type || "").toLowerCase() === "hero"
      ? {
          ...b,
          settings: {
            ...(b.settings || {}),
            showHeroUrgency: (sectionVisibility as Record<string, boolean>).showHeroUrgency !== false,
            showInstantAuditModal:
              (sectionVisibility as Record<string, boolean>).showInstantAuditModal !== false,
          },
        }
      : b
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      <main className="flex-1">
        <div>
          <BlockRenderer blocks={blocksToRender} userRegion={region.code} />

          {/* Latest Insights / Blog Articles (when available) */}
          {sectionVisibility.showBlogInsights !== false &&
            latestPosts.length > 0 && (
              <Reveal
                variant="fade-up"
                distance="lg"
                duration="slower"
                threshold={0.2}
                rootMargin="0px 0px -150px 0px"
                as="div"
                className="w-full"
              >
                <KnowledgeBaseSection
                  posts={latestPosts}
                  showWeeklyBrief={sectionVisibility.showWeeklyBrief !== false}
                />
              </Reveal>
            )}
        </div>
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
