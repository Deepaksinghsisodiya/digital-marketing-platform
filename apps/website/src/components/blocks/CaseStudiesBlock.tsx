/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CmsBlock } from "../../lib/cms";
import {
  TrendingUp,
  BarChart3,
  Building2,
  Layers,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Cloud,
  ShoppingBag,
} from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { CountUp } from "../motion/CountUp";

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

function getCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c === "all") return LayoutGrid;
  if (c.includes("saas") || c.includes("cloud") || c.includes("b2b")) return Cloud;
  if (c.includes("commerce") || c.includes("d2c") || c.includes("retail")) return ShoppingBag;
  return Layers;
}

export const CaseStudiesBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const sectionTitle =
    (content?.sectionTitle as string) ||
    "Commercial Outcomes & Case Studies";
  const sectionSubtitle =
    (content?.sectionSubtitle as string) ||
    "Real client results delivered through our marketing and engineering capabilities.";

  const activeStudies = useMemo(() => {
    const rawCaseStudies = Array.isArray(content?.caseStudies)
      ? (content.caseStudies as CaseStudyItem[])
      : [];
    return rawCaseStudies.filter(
      (item) => item && item.enabled !== false && item.title && item.client,
    );
  }, [content?.caseStudies]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activeStudies.forEach((s) => {
      if (s.category) {
        counts[s.category] = (counts[s.category] || 0) + 1;
      }
    });
    return counts;
  }, [activeStudies]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(activeStudies.map((s) => s.category).filter(Boolean))),
    ],
    [activeStudies],
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredStudies = useMemo(
    () =>
      selectedCategory === "All"
        ? activeStudies
        : activeStudies.filter((s) => s.category === selectedCategory),
    [activeStudies, selectedCategory],
  );

  const canSlide = filteredStudies.length > 2;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: canSlide,
    align: "start",
    skipSnaps: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    emblaApi.scrollTo(0);
  }, [emblaApi, selectedCategory, filteredStudies.length]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (activeStudies.length === 0) {
    return null;
  }

  const renderHeading = () => {
    const phrase = "Case Studies";
    if (sectionTitle.includes(phrase)) {
      const prefix = sectionTitle.replace(phrase, "").trim();
      return (
        <>
          {prefix}
          <br className="hidden sm:block" />{" "}
          <span className="relative inline-block">
            {phrase}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 12"
              fill="none"
              className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/70 pointer-events-none"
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
        </>
      );
    }
    const words = sectionTitle.trim().split(/\s+/);
    if (words.length <= 1) return sectionTitle;
    const lastWord = words[words.length - 1];
    const prefix = words.slice(0, -1).join(" ");
    return (
      <>
        {prefix}{" "}
        <span className="relative inline-block">
          {lastWord}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 12"
            fill="none"
            className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/70 pointer-events-none"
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
      </>
    );
  };

  return (
    <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.02] text-slate-900 border-t border-slate-200/80 w-full relative overflow-hidden">
      {/* Dynamic Theme-Tinted Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[380px] h-[380px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-semibold bg-white text-primary border border-primary/20 shadow-2xs">
            <BarChart3 className="w-3.5 h-3.5 text-primary" />
            <span>Verified Success Stories</span>
          </div>

          <h2 className="font-heading text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.025em] text-slate-950 leading-[1.14]">
            {renderHeading()}
          </h2>

          <p className="text-sm sm:text-[15px] text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto">
            {sectionSubtitle}
          </p>

          {/* Category Filter Pills with Counts */}
          {categories.length > 2 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                const CatIcon = getCategoryIcon(cat);
                const count =
                  cat === "All" ? activeStudies.length : categoryCounts[cat] || 0;
                const label = cat === "All" ? `All Cases (${count})` : `${cat} (${count})`;

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    type="button"
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/25"
                        : "bg-white text-slate-700 border-slate-200/90 hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    <CatIcon
                      className={`w-3.5 h-3.5 ${
                        isActive ? "text-primary-foreground" : "text-primary"
                      }`}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2-Card Carousel with Side Arrows */}
        <div className="relative">
          {(canSlide || filteredStudies.length > 1) && (
            <>
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous case study"
                className={`${
                  canSlide ? "hidden xl:flex" : "hidden"
                } absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-slate-200/90 hover:border-primary/40 text-slate-700 items-center justify-center shadow-md transition-all hover:scale-105 cursor-pointer`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next case study"
                className={`${
                  canSlide ? "hidden xl:flex" : "hidden"
                } absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-slate-200/90 hover:border-primary/40 text-slate-700 items-center justify-center shadow-md transition-all hover:scale-105 cursor-pointer`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          <div
            className={`overflow-hidden py-1 ${canSlide ? "cursor-grab active:cursor-grabbing" : ""}`}
            ref={emblaRef}
          >
            <div className="flex -ml-5 items-stretch">
              {filteredStudies.map((study, idx) => {
                const hasCustomImage =
                  typeof study.imageUrl === "string" &&
                  study.imageUrl.trim().length > 0 &&
                  !study.imageUrl.startsWith("blob:");
                const CatIcon = getCategoryIcon(study.category);
                const fallback =
                  DEFAULT_BEFORE_AFTER[idx % DEFAULT_BEFORE_AFTER.length] ??
                  DEFAULT_BEFORE_AFTER[0]!;
                const compLabel =
                  study.comparisonLabel || study.metricLabel || fallback.label;
                const beforeVal = study.beforeValue || fallback.before;
                const afterVal = study.afterValue || study.metric || fallback.after;

                return (
                  <div
                    key={study.id || idx}
                    className="pl-5 min-w-0 flex-[0_0_100%] lg:flex-[0_0_50%]"
                  >
                    <div className="group relative rounded-2xl border border-slate-200/85 bg-white overflow-hidden shadow-[0_18px_45px_-22px_rgba(15,23,42,0.12)] hover:shadow-xl hover:border-primary/35 transition-all duration-300 flex flex-col justify-between w-full h-full">
                      {/* Top Image Area */}
                      <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-slate-100 shrink-0">
                        {hasCustomImage ? (
                          <img
                            src={study.imageUrl}
                            alt={study.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-slate-900 to-primary-active text-white p-6">
                            <div className="text-center space-y-2">
                              <Building2 className="w-9 h-9 mx-auto text-white/80" />
                              <span className="font-extrabold text-sm tracking-wide">
                                {study.client}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Hover Overlay Pill */}
                        <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                          <span className="px-4 py-1.5 rounded-full bg-white/95 text-slate-900 text-xs font-semibold shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 flex items-center gap-1.5">
                            <span>View case study</span>
                            <ArrowRight className="w-3.5 h-3.5 text-primary" />
                          </span>
                        </div>

                        {/* Top-Left Category Pill */}
                        <div className="absolute top-3 left-3 z-10">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/95 backdrop-blur-md text-slate-900 shadow-sm border border-slate-200/70">
                            <CatIcon className="w-3 h-3 text-primary" />
                            <span>{study.category}</span>
                          </span>
                        </div>

                        {/* Bottom-Right Theme Impact Badge */}
                        <div className="absolute bottom-3 right-3 z-10 bg-gradient-to-r from-slate-950/90 via-primary-hover/95 to-primary/95 backdrop-blur-md text-white px-3.5 py-2 rounded-xl shadow-lg border border-white/15 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-white/90 shrink-0" />
                          <div>
                            <div className="text-sm sm:text-base font-extrabold tracking-tight text-white leading-none">
                              <CountUp value={study.metric} />
                            </div>
                            {study.metricLabel && (
                              <div className="text-[10px] font-medium text-white/80 leading-tight mt-0.5">
                                {study.metricLabel}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Content Body */}
                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-[11px] font-extrabold text-primary uppercase tracking-wider mb-1.5">
                            {study.client}
                          </div>

                          <h3 className="font-heading text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight leading-snug group-hover:text-primary transition-colors">
                            {study.title}
                          </h3>

                          <p className="text-xs sm:text-[13.5px] text-slate-600 mt-2 leading-relaxed font-normal">
                            {study.summary}
                          </p>

                          {/* Before vs. After (60 Days) Strip */}
                          <div className="mt-4 rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                              Before vs. After (60 Days) &mdash; {compLabel}
                            </div>
                            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-2.5">
                              <div className="rounded-lg bg-white border border-slate-200/80 px-3 py-2">
                                <span className="block text-[10px] font-medium text-slate-500">
                                  Before
                                </span>
                                <span className="font-heading text-sm font-bold text-slate-700">
                                  {beforeVal}
                                </span>
                              </div>

                              <ArrowRight className="w-4 h-4 text-primary shrink-0" />

                              <div className="rounded-lg bg-primary/10 border border-primary/25 px-3 py-2 flex items-center justify-between gap-2">
                                <div>
                                  <span className="block text-[10px] font-semibold text-primary">
                                    After
                                  </span>
                                  <span className="font-heading text-sm sm:text-base font-extrabold text-primary">
                                    {afterVal}
                                  </span>
                                </div>
                                <TrendingUp className="w-4 h-4 text-primary shrink-0" />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                          <Link
                            href={study.caseStudyUrl || "/contact"}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline transition-colors"
                          >
                            <span>Explore Case Study</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Arrows + Pagination Dots */}
        {(scrollSnaps.length > 1 || filteredStudies.length > 1) && (
          <div className="flex items-center justify-center gap-3 mt-5">
            {filteredStudies.length > 1 && (
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous case study"
                className="flex xl:hidden w-8 h-8 rounded-full bg-white border border-slate-200/90 hover:border-primary/40 text-slate-700 items-center justify-center shadow-2xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {scrollSnaps.length > 1 && (
              <div className="flex items-center justify-center gap-2">
                {scrollSnaps.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => emblaApi?.scrollTo(index)}
                    aria-label={`Go to case study slide ${index + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      index === selectedIndex
                        ? "w-6 bg-primary"
                        : "w-2 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
            )}

            {filteredStudies.length > 1 && (
              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next case study"
                className="flex xl:hidden w-8 h-8 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground items-center justify-center shadow-2xs cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Bottom CTA Pill */}
        <div className="mt-7 sm:mt-8 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-xs sm:text-sm shadow-md shadow-primary/25 hover:shadow-lg transition-all duration-200 group"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Request Custom Case Studies For Your Industry</span>
            <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
};
