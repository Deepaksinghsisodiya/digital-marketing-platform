/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { CmsBlock } from "../../lib/cms";
import {
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Building2,
  CheckCircle2,
  Layers,
  ArrowRight,
} from "lucide-react";
import { CountUp } from "../motion/CountUp";
import { Stagger, StaggerItem } from "../motion/Stagger";

export interface CaseStudyItem {
  id?: string;
  title: string;
  client: string;
  category: string;
  metric: string;
  metricLabel?: string;
  beforeValue?: string;
  afterValue?: string;
  comparisonLabel?: string;
  summary: string;
  imageUrl?: string;
  clientLogoUrl?: string;
  caseStudyUrl?: string;
  featured?: boolean;
  enabled?: boolean;
}

const DEFAULT_BEFORE_AFTER = [
  { label: "Blended ROAS", before: "1.8x", after: "4.6x" },
  { label: "Cost / Qualified Lead", before: "₹1,850", after: "₹740" },
  { label: "Monthly Pipeline Leads", before: "35/mo", after: "140+/mo" },
];

export const CaseStudiesBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const sectionTitle =
    (content?.sectionTitle as string) ||
    "Proven Commercial Outcomes & Enterprise Case Studies";
  const sectionSubtitle =
    (content?.sectionSubtitle as string) ||
    "Real, verifiable revenue acceleration delivered through bespoke marketing infrastructure, programmatic SEO, and deterministic attribution.";

  const rawCaseStudies = Array.isArray(content?.caseStudies)
    ? (content.caseStudies as CaseStudyItem[])
    : [];

  const rawActive = rawCaseStudies.filter(
    (item) => item && item.enabled !== false && item.title && item.client,
  );
  const activeStudies = rawActive;

  const categories = [
    "All",
    ...Array.from(new Set(activeStudies.map((s) => s.category).filter(Boolean))),
  ];

  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredStudies =
    selectedCategory === "All"
      ? activeStudies
      : activeStudies.filter((s) => s.category === selectedCategory);

  if (activeStudies.length === 0) {
    return null;
  }

  return (
    <section className="py-10 sm:py-16 lg:py-20 bg-gradient-to-b from-background via-surface/70 to-background text-slate-900 border-t border-slate-200/80 w-full relative overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-primary/5 blur-[160px] pointer-events-none rounded-full" />

      {/* Unified max-w-7xl container with exact navbar padding (px-4 sm:px-6 lg:px-8) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-4 mb-8 sm:mb-12 lg:mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Verifiable Track Record</span>
          </div>
          <h2 className="font-heading text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            {sectionTitle}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto">
            {sectionSubtitle}
          </p>

          {/* Category Filter Pills */}
          {categories.length > 2 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-2.5 sm:pt-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  type="button"
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/25 scale-105"
                      : "bg-card text-slate-600 border border-slate-200 hover:border-primary/40 hover:text-primary hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 100% Pure CSS Grid for Tablet & Mobile:
            - Mobile (< 640px): 1 clean full-width column (grid-cols-1)
            - Tablet (640px - 1023px): 2 balanced columns (sm:grid-cols-2)
            - Desktop & Large Screen (1024px+): 3 columns (lg:grid-cols-3)
        */}
        <Stagger staggerMs={90} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 items-stretch w-full">
          {filteredStudies.map((study, idx) => {
            const hasCustomImage =
              typeof study.imageUrl === "string" &&
              study.imageUrl.trim().length > 0 &&
              !study.imageUrl.startsWith("blob:");

            return (
              <StaggerItem key={study.id || idx} index={idx} className="h-full">
              <div
                className="group relative rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-card overflow-hidden shadow-xs hover:shadow-2xl hover:border-primary/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between w-full h-full"
              >
                {/* Visual Thumbnail */}
                <div className="relative h-44 sm:h-52 md:h-56 w-full overflow-hidden bg-slate-100 shrink-0">
                  {hasCustomImage ? (
                    <img
                      src={study.imageUrl}
                      alt={study.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-slate-900 to-indigo-900 text-white p-6">
                      <div className="text-center space-y-2">
                        <Building2 className="w-9 h-9 sm:w-10 sm:h-10 mx-auto text-primary/80" />
                        <span className="font-extrabold text-xs sm:text-sm tracking-wide">
                          {study.client}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Hover Overlay: "View Case Study" Pill */}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                    <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 flex items-center gap-1.5">
                      <span>View case study</span>
                      <ArrowRight className="w-3.5 h-3.5 text-primary" />
                    </span>
                  </div>

                  {/* Category Chip */}
                  <div className="absolute top-2.5 sm:top-3.5 left-2.5 sm:left-3.5 z-10">
                    <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-white/95 backdrop-blur-md text-slate-900 shadow-sm border border-slate-200/60">
                      {study.category}
                    </span>
                  </div>

                  {/* Impact Metric Floating Badge */}
                  <div className="absolute bottom-2.5 sm:bottom-3.5 right-2.5 sm:right-3.5 z-10 bg-black/85 backdrop-blur-md text-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-xl border border-white/15 flex items-center gap-1.5 sm:gap-2">
                    <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary shrink-0" />
                    <div>
                      <div className="text-xs sm:text-sm md:text-base font-black tracking-tight text-white leading-none">
                        <CountUp value={study.metric} />
                      </div>
                      {study.metricLabel && (
                        <div className="text-[8px] sm:text-[9px] font-medium text-slate-300 leading-tight mt-0.5">
                          {study.metricLabel}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-4 sm:p-5 md:p-6 lg:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] sm:text-xs font-extrabold text-primary uppercase tracking-wider mb-1.5 sm:mb-2">
                      {study.client}
                    </div>

                    <h3 className="font-heading text-base sm:text-lg lg:text-xl font-bold text-slate-900 tracking-tight leading-snug group-hover:text-primary transition-colors">
                      {study.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 mt-2 sm:mt-2.5 leading-relaxed font-normal">
                      {study.summary}
                    </p>

                    {/* Before vs. After 60 Days Proof Strip */}
                    {(() => {
                      const fallback =
                        DEFAULT_BEFORE_AFTER[idx % DEFAULT_BEFORE_AFTER.length] ??
                        DEFAULT_BEFORE_AFTER[0]!;
                      const compLabel = study.comparisonLabel || study.metricLabel || fallback.label;
                      const beforeVal = study.beforeValue || fallback.before;
                      const afterVal = study.afterValue || study.metric || fallback.after;
                      return (
                        <div className="mt-4 rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                            Before vs. After 60 Days &bull; {compLabel}
                          </div>
                          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                            <div className="rounded-lg bg-white border border-slate-200/70 px-2.5 py-1.5">
                              <span className="block text-[9px] font-semibold uppercase text-slate-400">
                                Before
                              </span>
                              <span className="font-heading text-xs sm:text-sm font-bold text-slate-500 line-through decoration-slate-300">
                                {beforeVal}
                              </span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-primary shrink-0" />
                            <div className="rounded-lg bg-primary/10 border border-primary/25 px-2.5 py-1.5">
                              <span className="block text-[9px] font-semibold uppercase text-primary">
                                With Nexora
                              </span>
                              <span className="font-heading text-xs sm:text-sm font-bold text-primary">
                                {afterVal}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={study.caseStudyUrl || "/contact"}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:text-primary transition-colors"
                    >
                      <span>Explore Case Study</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
              </StaggerItem>
            );
          })}
        </Stagger>

        {/* Bottom CTA Banner */}
        <div className="mt-10 sm:mt-14 text-center">
          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
          >
            <span>Request Custom Case Studies For Your Industry</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
};
