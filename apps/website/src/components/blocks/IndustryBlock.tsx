"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface IndustryItem {
  name: string;
  slug?: string;
  description?: string;
  metric?: string;
  timeline?: string;
  caseStudyTitle?: string;
  beforeMetric?: string;
  afterMetric?: string;
  highlights?: string[];
}

const DEFAULT_INDUSTRIES: IndustryItem[] = [
  {
    name: "D2C & E-Commerce",
    slug: "ecommerce-d2c",
    metric: "4.4x Blended ROAS",
    timeline: "14–30 Days to Scale",
    caseStudyTitle: "Scaled D2C skincare brand from ₹12L to ₹48L/mo in 75 days",
    beforeMetric: "1.9x ROAS",
    afterMetric: "4.4x ROAS",
    description:
      "Scroll-stopping UGC video hooks, high-converting product bundle landers, and server-side Meta CAPI + Klaviyo retention flows that lift both AOV and repeat purchases.",
    highlights: [
      "UGC + Meta Advantage+ creative testing matrix",
      "Sub-second checkout & bundle upsell landing pages",
      "Automated WhatsApp & email cart recovery flows",
    ],
  },
  {
    name: "SaaS & B2B Tech",
    slug: "saas-b2b",
    metric: "-41% Cost / Demo",
    timeline: "21–45 Days to Pipeline",
    caseStudyTitle: "Cut enterprise demo CAC by 41% while doubling SQL volume",
    beforeMetric: "28 Demos/mo",
    afterMetric: "74 SQLs/mo",
    description:
      "High-intent Google Search capture, LinkedIn ABM retargeting, and frictionless demo-booking funnels synced directly to HubSpot or Salesforce.",
    highlights: [
      "High-intent BOFU Google Search & comparison pages",
      "LinkedIn decision-maker ABM & retargeting sequences",
      "Instant CRM lead scoring & calendar routing",
    ],
  },
  {
    name: "Clinics & Real Estate",
    slug: "clinics-real-estate",
    metric: "3.2x Qualified Bookings",
    timeline: "7–21 Days to Live Leads",
    caseStudyTitle: "Generated 190+ verified consultations/mo with <60s WhatsApp follow-up",
    beforeMetric: "18% Show-Up",
    afterMetric: "64% Show-Up",
    description:
      "Hyper-local Meta & Google Ads paired with instant WhatsApp qualification bots so high-ticket inquiries book appointments before calling a competitor.",
    highlights: [
      "Geo-fenced high-intent Search & Google Maps dominance",
      "Instant WhatsApp qualification & calendar confirmation",
      "Automated reminder drips that 3x appointment show-ups",
    ],
  },
  {
    name: "Local & Multi-Location",
    slug: "local-services",
    metric: "+260% Inbound Calls",
    timeline: "14–30 Days to Top 3 Pack",
    caseStudyTitle: "Ranked 12 service locations in Google Top 3 Map Pack in 45 days",
    beforeMetric: "42 Calls/mo",
    afterMetric: "150+ Calls/mo",
    description:
      "Local SEO, Google Business Profile optimization, review velocity automation, and high-converting service-area pages built to own local search.",
    highlights: [
      "Google Business Profile & Map Pack optimization",
      "Automated 5-star Google review generation engine",
      "Location-specific landing pages with call tracking",
    ],
  },
];

export const IndustryBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const eyebrow = (content?.eyebrow as string) || "Results For Your Business";
  const title =
    (content?.title as string) ||
    (content?.sectionTitle as string) ||
    "Tailored Growth Playbooks For Your Industry";
  const subtitle =
    (content?.subtitle as string) ||
    (content?.sectionSubtitle as string) ||
    "Select your business model to preview the exact acquisition strategy, expected timeline, and real client outcomes.";

  const cmsIndustries = Array.isArray(content?.industries)
    ? (content.industries as IndustryItem[]).filter((i) => i && i.name)
    : [];

  const industries = cmsIndustries.length > 0 ? cmsIndustries : DEFAULT_INDUSTRIES;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active =
    industries[Math.min(selectedIdx, industries.length - 1)] ?? DEFAULT_INDUSTRIES[0]!;

  return (
    <section className="py-6 sm:py-8 lg:py-10 bg-white border-t border-slate-200/80 text-slate-900 w-full">
      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
            <Building2 className="w-3.5 h-3.5 text-primary" />
            <span>{eyebrow}</span>
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Interactive Industry Filter Tabs */}
        <div
          role="tablist"
          aria-label="Select your industry"
          className="flex flex-wrap items-center justify-center gap-2 mb-8 sm:mb-10"
        >
          {industries.map((item, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={`${item.name}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIdx(idx)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/25"
                    : "bg-slate-50 text-slate-700 border-slate-200/90 hover:bg-white hover:border-primary/40 hover:text-primary"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Active Industry Playbook Panel */}
        <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-slate-50/70 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Strategy & Execution Highlights */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                {active.name} Playbook
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {active.timeline || "14–30 Days to Scale"}
              </span>
            </div>

            {active.description && (
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {active.description}
              </p>
            )}

            {Array.isArray(active.highlights) && active.highlights.length > 0 && (
              <ul className="space-y-2.5 pt-1">
                {active.highlights.map((h, hIdx) => (
                  <li
                    key={hIdx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={active.slug ? `/industries/${active.slug}` : "/contact"}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm shadow-primary/20 transition-all group"
              >
                <span>Get Your {active.name} Plan</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-primary transition-colors"
              >
                <span>Request Custom Case Study</span>
              </Link>
            </div>
          </div>

          {/* Right: Matching Outcome & Before/After Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                    Verified Benchmark
                  </span>
                  <span className="font-heading text-2xl sm:text-3xl font-bold text-primary">
                    {active.metric || "3.5x+ ROI"}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              {(active.beforeMetric || active.afterMetric) && (
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                    <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                      Before Nexora
                    </span>
                    <span className="font-heading text-sm sm:text-base font-bold text-slate-500 line-through decoration-slate-300">
                      {active.beforeMetric || "Baseline"}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                  <div className="rounded-xl bg-primary/10 border border-primary/25 p-3">
                    <span className="text-[10px] font-semibold uppercase text-primary block">
                      After 60 Days
                    </span>
                    <span className="font-heading text-sm sm:text-base font-bold text-primary">
                      {active.afterMetric || active.metric}
                    </span>
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Client Snapshot
                </span>
                <p className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                  {active.caseStudyTitle ||
                    `Dedicated acquisition & conversion sprint tailored for ${active.name}.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
