import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage, CmsBlock } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CaseStudiesBlock } from "@/components/blocks/CaseStudiesBlock";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRight, Sparkles, TrendingUp, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Client Case Studies & Verified Pipeline Results — Nexora",
  description:
    "Explore how enterprise organizations scale inbound pipeline, improve ROAS, and optimize conversion funnels with Nexora.",
};

export default async function CaseStudiesPage() {
  const region = resolveRegion();

  const [siteSettings, headerMenu, footerMenu, pageData, homePageData] = await Promise.all([
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
    getPublicPage("case-studies", region.code),
    getPublicPage("home", region.code),
  ]);

  // Find CMS block saved from Admin CaseStudiesPage
  const candidateBlocks = [
    ...(pageData?.blocks || []),
    ...(homePageData?.blocks || []),
  ];

  const cmsCaseStudyBlock = candidateBlocks.find(
    (b) =>
      b.type.toLowerCase() === "casestudies" ||
      b.type.toLowerCase() === "bentogrid" ||
      b.type.toLowerCase() === "portfolio",
  );

  const hasPublishedStudies =
    Array.isArray(cmsCaseStudyBlock?.content?.caseStudies) &&
    (cmsCaseStudyBlock!.content!.caseStudies as Array<{ enabled?: boolean; title?: string }>).some(
      (item) => item && item.enabled !== false && item.title,
    );

  const activeBlock: CmsBlock = cmsCaseStudyBlock || {
    id: "dedicated-case-studies",
    type: "CaseStudies",
    schemaVersion: 1,
    enabled: true,
    settings: {},
    content: {
      sectionTitle: "Client Case Studies",
      sectionSubtitle:
        "Filter by vertical to inspect how we architect conversion funnels, search authority, and paid acquisition.",
    },
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      <main className="flex-1">
        {/* Page Hero */}
        <section className="py-20 sm:py-24 bg-white text-slate-900 border-b border-slate-200/80 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.055)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_55%,transparent_100%)] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-primary/10 blur-[150px] rounded-full pointer-events-none"
          />
          <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <Badge variant="accent">Documented Results</Badge>
            <h1 className="font-heading text-4xl sm:text-6xl font-black tracking-tight text-slate-950 max-w-4xl mx-auto leading-tight">
              Enterprise Growth Case Studies
            </h1>
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Real-world transformations, verifiable attribution models, and commercial outcomes delivered for leading enterprises.
            </p>
          </div>
        </section>

        {/* Case Studies Container or Clean Empty State */}
        {hasPublishedStudies ? (
          <CaseStudiesBlock block={activeBlock} />
        ) : (
          <section className="py-16 bg-slate-50/70">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <div className="rounded-2xl border border-slate-200 bg-white p-10 sm:p-12 shadow-xs space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Case Studies Coming Soon
                </h2>
                <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
                  We only publish verified client engagements with approved outcomes. Reach out to our team to discuss relevant project experience for your industry.
                </p>
                <div className="pt-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm transition-all"
                  >
                    <span>Request Relevant Work Samples</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CTA Banner */}
        <Reveal variant="fade-up" distance="lg" duration="slower" as="section" className="py-16 bg-slate-50 text-slate-900 text-center border-t border-slate-200">
          <div className="max-w-4xl mx-auto px-4 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 font-heading">
              Ready to Discuss Your Growth Goals?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
              Our strategists will review your website and acquisition channels to outline practical next steps.
            </p>
            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm shadow-sm transition-all"
              >
                <span>Schedule a Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
