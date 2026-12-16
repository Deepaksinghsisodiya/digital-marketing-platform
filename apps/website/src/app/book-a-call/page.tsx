import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { BookingEmbed } from "@/components/blocks/BookingEmbed";
import { Calendar, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("book-a-call", region.code);
  if (cmsPage) {
    return {
      title:
        cmsPage.metaTitle ||
        cmsPage.title ||
        "Schedule a Discovery Call — Nexora",
      description:
        cmsPage.metaDescription ||
        "Book a 30-minute discovery call to review your acquisition channels, landing pages, and growth goals.",
      alternates: { canonical: cmsPage.canonicalUrl || undefined },
      robots: cmsPage.noIndex
        ? { index: false, follow: false }
        : { index: true, follow: true },
    };
  }
  return {
    title: "Schedule a Discovery Call — Nexora",
    description:
      "Book a 30-minute discovery call to review your acquisition channels, landing pages, and growth goals.",
  };
}

export default async function BookACallPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("book-a-call", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  const hasCmsBlocks = cmsPage?.blocks && cmsPage.blocks.length > 1;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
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
        <main className="flex-1">
          {/* Top Hero */}
          <section className="relative py-10 sm:py-14 bg-gradient-to-b from-primary/[0.04] via-white to-white border-b border-slate-200/70 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
            />
            <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  <span>Executive Discovery Session</span>
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.12]">
                  Schedule a Growth{" "}
                  <span className="relative inline-block text-primary">
                    Strategy Call
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 220 12"
                      fill="none"
                      className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/55 pointer-events-none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M2 8.5C58 2.5 148 2 218 8"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                  In this 30-minute working session, our team reviews your
                  search visibility, ad spend efficiency, and landing page
                  conversion flow—and shares clear, practical next steps.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <span>30-Min 1-on-1 Session</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>Practical Growth Plan</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                    <span>Zero Sales Pressure</span>
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Booking Calendar / Form Embed */}
          <BookingEmbed
            block={{
              id: "dedicated-booking-embed",
              type: "BookingEmbed",
              schemaVersion: 1,
              enabled: true,
              settings: {},
              content: {
                headline: "Reserve Your Calendar Slot",
                subheadline:
                  "Choose a convenient time to speak directly with our strategy team.",
                bookingUrl: siteSettings?.bookingUrl || "",
              },
            }}
          />
        </main>
      )}

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
