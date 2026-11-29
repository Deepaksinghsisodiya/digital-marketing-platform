import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { BookingEmbed } from "@/components/blocks/BookingEmbed";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("book-a-call", region.code);
  if (cmsPage) {
    return {
      title: cmsPage.metaTitle || cmsPage.title || "Schedule Strategic Discovery Session — Nexora",
      description:
        cmsPage.metaDescription ||
        "Reserve a dedicated 30-minute growth diagnostic with Nexora's performance marketing architects.",
      alternates: { canonical: cmsPage.canonicalUrl || undefined },
      robots: cmsPage.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    };
  }
  return {
    title: "Schedule Strategic Discovery Session — Nexora",
    description:
      "Reserve a dedicated 30-minute growth diagnostic with Nexora's performance marketing architects.",
  };
}

export default async function BookACallPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu] = await Promise.all([
    getPublicPage("book-a-call", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
  ]);

  const hasCmsBlocks = cmsPage?.blocks && cmsPage.blocks.length > 0;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      {hasCmsBlocks ? (
        <main className="flex-1">
          <BlockRenderer blocks={cmsPage.blocks} userRegion={region.code} />
        </main>
      ) : (
      <main className="flex-1 py-12 sm:py-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto px-4 mb-8">
          <Badge variant="accent">Executive Discovery Session</Badge>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Schedule a Growth Strategy Briefing
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
            In this 30-minute working session, our marketing strategists analyze
            your commercial search footprint, ad spend efficiency, and
            conversion architecture.
          </p>
        </div>

        <BookingEmbed
          block={{
            id: "dedicated-booking-embed",
            type: "BookingEmbed",
            schemaVersion: 1,
            enabled: true,
            settings: {},
            content: {
              headline: "Reserve Calendar Slot",
              subheadline:
                "Direct booking with our technical performance directors.",
              bookingUrl: siteSettings?.bookingUrl || "",
            },
          }}
        />
      </main>
      )}

      <Footer settings={siteSettings} />
    </div>
  );
}
