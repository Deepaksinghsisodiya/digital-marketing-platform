import Link from "next/link";
import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Code2,
  Compass,
  Layers,
  ShieldCheck,
  Target,
  Users,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("about", region.code);

  if (!cmsPage) {
    return {
      title: "About Nexora — Digital Growth & Technology Partner",
      description:
        "Learn how Nexora combines search, paid media, conversion-focused web engineering, and CRM workflows to help businesses grow online.",
    };
  }

  return {
    title: cmsPage.metaTitle || cmsPage.title,
    description: cmsPage.metaDescription || undefined,
    alternates: { canonical: cmsPage.canonicalUrl || undefined },
    robots: cmsPage.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

const CORE_PRINCIPLES = [
  {
    icon: Target,
    title: "Strategy Before Spend",
    description:
      "We audit your funnel, conversion tracking, and search foundation first—so every rupee or dollar of ad spend works harder.",
  },
  {
    icon: Code2,
    title: "Marketing & Engineering Together",
    description:
      "Fast landing pages, technical SEO, and CRM lead routing built under one roof without agency handoff delays.",
  },
  {
    icon: ShieldCheck,
    title: "100% Client Ownership",
    description:
      "Your ad accounts, analytics properties, website codebase, and customer data always stay in your name.",
  },
];

const AGENCY_PILLARS = [
  {
    icon: Users,
    title: "Dedicated Specialists",
    description: "Work directly with experienced strategists and engineers.",
  },
  {
    icon: BarChart3,
    title: "Clean Attribution",
    description: "Reporting tied to real leads and pipeline, not vanity clicks.",
  },
  {
    icon: Zap,
    title: "Fast Execution",
    description: "Structured weekly sprints from audit to live campaigns.",
  },
  {
    icon: Layers,
    title: "Unified Stack",
    description: "SEO, Paid Ads, CRO, and CRM working as one connected system.",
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

  const companyName = siteSettings?.companyName || "Nexora";
  const bookingUrl = siteSettings?.bookingUrl || "/book-a-call";

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      <main className="flex-1">
        {cmsPage && cmsPage.blocks.length > 1 ? (
          <BlockRenderer blocks={cmsPage.blocks} userRegion={region.code} />
        ) : (
          <>
            {/* 1. Editorial Hero */}
            <section className="relative py-10 sm:py-14 lg:py-16 bg-gradient-to-b from-primary/[0.04] via-white to-white border-b border-slate-200/70 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full bg-primary/10 blur-3xl"
              />
              <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-4">
                  <Compass className="w-3.5 h-3.5 text-primary" />
                  <span>About {companyName}</span>
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.12]">
                  A Digital Growth &amp; Technology Partner Built for{" "}
                  <span className="relative inline-block text-primary">
                    Measurable Results
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 260 12"
                      fill="none"
                      className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/55 pointer-events-none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M2 8.5C68 2.5 178 2 258 8"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                  We bring search, paid media, conversion-focused web engineering,
                  and CRM automation together so growing businesses generate
                  consistent inquiries—not vanity reports.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={bookingUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground px-6 py-3 text-xs sm:text-sm font-semibold shadow-sm shadow-primary/25 transition-all group"
                  >
                    <span>Book a Discovery Call</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-primary/35 text-slate-800 px-6 py-3 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>Explore Our Services</span>
                  </Link>
                </div>
              </div>
            </section>

            {/* 2. Core Principles */}
            <section className="py-10 sm:py-14 bg-white">
              <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    How We Operate
                  </span>
                  <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                    Built Around Clarity, Speed &amp; Ownership
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {CORE_PRINCIPLES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-2xs hover:border-primary/35 hover:shadow-md transition-all"
                      >
                        <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mb-4">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="font-heading text-lg font-bold text-slate-950">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 3. Why Businesses Choose Nexora */}
            <section className="py-10 sm:py-14 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.02] border-y border-slate-200/70">
              <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold text-primary">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Why {companyName}</span>
                  </span>
                  <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-snug">
                    One Connected Team Instead of Disconnected Vendors
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Most businesses struggle when their SEO freelancer, ad agency,
                    and web developer work in silos. We align acquisition, landing
                    pages, and CRM follow-up into one accountable workflow.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {AGENCY_PILLARS.map((pillar) => {
                    const PIcon = pillar.icon;
                    return (
                      <div
                        key={pillar.title}
                        className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs flex items-start gap-3.5"
                      >
                        <span className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                          <PIcon className="w-4 h-4" />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-slate-950">
                            {pillar.title}
                          </h3>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 4. Bottom CTA */}
            <section className="py-10 sm:py-14 bg-white">
              <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-3xl bg-gradient-to-br from-primary/[0.08] via-white to-primary/[0.04] border border-primary/20 p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                      Ready to Discuss Your Growth Goals?
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Tell us where you want to grow, and our team will share a
                      practical, no-pressure plan tailored to your business.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground px-6 py-3 text-xs sm:text-sm font-semibold shadow-sm shadow-primary/25 transition-all group"
                    >
                      <span>Talk to Our Team</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                    <Link
                      href="/free-audit"
                      className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-800 transition-colors"
                    >
                      <span>Free Growth Audit</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
