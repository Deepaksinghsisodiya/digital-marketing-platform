import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShieldCheck, Target, Zap, Users, Globe2, Award, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("about", region.code);
  if (cmsPage) {
    const cleanMetaDesc = cmsPage.metaDescription
      ?.replace(/^Sample content\s*[—-]\s*customize in Admin CMS\.?\s*/i, "")
      .trim();
    return {
      title: cmsPage.metaTitle || cmsPage.title || "About Nexora — Enterprise Digital Marketing Platform",
      description:
        cleanMetaDesc ||
        "Learn about Nexora's mission, capabilities, and digital growth engineering framework.",
      alternates: { canonical: cmsPage.canonicalUrl || undefined },
      robots: cmsPage.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    };
  }
  return {
    title: "About Nexora — Enterprise Digital Marketing Platform",
    description:
      "Learn about Nexora's mission, leadership, engineered growth framework, and multi-region marketing infrastructure.",
  };
}

const VALUES = [
  {
    icon: Target,
    title: "Measurable Attribution",
    description:
      "We focus on clear, auditable analytics that connect marketing channels directly to qualified business inquiries.",
  },
  {
    icon: Zap,
    title: "Engineering-First Velocity",
    description:
      "Modern web stacks built with Next.js and clean APIs for fast page loads, reliability, and strong Core Web Vitals.",
  },
  {
    icon: Globe2,
    title: "Regional Adaptability",
    description:
      "Campaigns, messaging, and consent workflows tailored to the markets and audiences your business serves.",
  },
  {
    icon: ShieldCheck,
    title: "Transparency & Clarity",
    description:
      "Straightforward reporting, honest deliverables, and collaborative communication at every stage of engagement.",
  },
];

const CAPABILITIES = [
  {
    name: "Performance & Search Growth",
    role: "Acquisition Strategy",
    bio: "Technical SEO, content strategy, and targeted paid search and social campaigns designed to capture high-intent demand.",
  },
  {
    name: "Web & Conversion Engineering",
    role: "Architecture & CRO",
    bio: "Fast, responsive websites, landing pages, and conversion optimization focused on turning visitors into qualified leads.",
  },
  {
    name: "Automation & CRM Operations",
    role: "Systems Integration",
    bio: "Structured lead routing, CRM integrations, and workflow automation that keep sales and marketing aligned.",
  },
];

export default async function AboutPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("about", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  const rawBlocks = cmsPage?.blocks || [];
  const isSampleOnlySeed =
    rawBlocks.length === 1 &&
    rawBlocks[0]?.type?.toLowerCase() === "hero" &&
    JSON.stringify(rawBlocks[0]?.content || "")
      .toLowerCase()
      .includes("sample content");
  const hasFullCmsBlocks = rawBlocks.length > 1 || (rawBlocks.length === 1 && !isSampleOnlySeed && rawBlocks[0]?.type?.toLowerCase() !== "hero");

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      {hasFullCmsBlocks ? (
        <main className="flex-1">
          <BlockRenderer blocks={rawBlocks} userRegion={region.code} />
        </main>
      ) : (

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 sm:py-20 bg-white text-slate-900 border-b border-slate-200/80 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[300px] bg-primary/8 blur-[140px] rounded-full pointer-events-none"
          />
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <Badge variant="accent">About {siteSettings?.companyName || "Nexora"}</Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight font-heading">
              Digital Marketing &amp; Technology Built for Measurable Growth
            </h1>
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              {siteSettings?.companyName || "Nexora"} brings together performance marketing, modern web engineering,
              and practical automation to help businesses build reliable digital acquisition systems.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm shadow-sm transition-all"
              >
                <span>Let&apos;s Talk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-sm transition-all"
              >
                <span>Explore Services</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Our Guiding Principles"
              title="Built on Engineering Precision"
              highlight="Engineering"
              description="How we approach client growth with clear methodology and verifiable execution."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
              {VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.title}
                    className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">
                      {val.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="How We Operate"
              title="Integrated Digital Capabilities"
              highlight="Integrated"
              description="Cross-functional specialists working across acquisition, web engineering, and marketing operations."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.name}
                  className="p-7 rounded-2xl bg-slate-50 border border-slate-200 hover:border-primary/40 transition-colors"
                >
                  <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-4">
                    {item.role}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {item.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.bio}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16 bg-slate-50 text-slate-900 border-t border-slate-200 text-center">
          <div className="max-w-4xl mx-auto px-4 space-y-5">
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-heading">
              Ready to Partner with {siteSettings?.companyName || "Nexora"}?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
              Schedule a consultation to discuss your digital marketing goals, website architecture, and growth roadmap.
            </p>
            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm shadow-sm transition-all"
              >
                <span>Schedule Strategy Session</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      )}

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
