"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Globe,
  BarChart2,
  ShieldCheck,
} from "lucide-react";
import { MagneticButton } from "../motion/MagneticButton";
import { type HeroMetricConfig } from "../home/HeroResultsVisual";
import { useReducedMotion } from "../motion/useReducedMotion";

export interface HeroSlide extends HeroMetricConfig {
  id?: string;
  enabled?: boolean;
  tag?: string;
  eyebrow?: string;
  headline: string;
  subheadline: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageBadge?: string;
  overlayOpacity?: number;
  showQuickAudit?: boolean;
  ratingText?: string;
  socialProofText?: string;
  trustBadges?: string[];
}

export const HeroBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const isReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const areaGradId = `hero-canvas-area-${uid}`;
  const lineGradId = `hero-canvas-line-${uid}`;

  let rawSlides: HeroSlide[] = [];

  if (Array.isArray(content?.slides)) {
    rawSlides = (content.slides as HeroSlide[]).filter(
      (s) => s.enabled !== false && s.headline,
    );
  } else if (content?.headline) {
    rawSlides = [
      {
        id: "slide-1",
        tag: (content.tag as string) || (content.eyebrow as string) || "",
        headline: content.headline as string,
        subheadline: (content.subheadline as string) || "",
        primaryCtaText: (content.primaryCtaText as string) || "",
        primaryCtaLink: (content.primaryCtaLink as string) || "/contact",
        secondaryCtaText: (content.secondaryCtaText as string) || "",
        secondaryCtaLink: (content.secondaryCtaLink as string) || "",
        imageUrl: (content.imageUrl as string) || "",
        imageAlt: (content.imageAlt as string) || (content.headline as string),
        imageBadge: (content.imageBadge as string) || "",
        showQuickAudit: content.showQuickAudit as boolean | undefined,
        ratingText: (content.ratingText as string) || "",
        socialProofText: (content.socialProofText as string) || "",
        trustBadges: Array.isArray(content.trustBadges)
          ? (content.trustBadges as string[])
          : undefined,
        metricTitle: (content.metricTitle as string) || "",
        metricBadge: (content.metricBadge as string) || "",
        metricLabel: (content.metricLabel as string) || "",
        metricValue: (content.metricValue as string) || "",
        metricDelta: (content.metricDelta as string) || "",
        metricSubtitle: (content.metricSubtitle as string) || "",
        metricFooterNote: (content.metricFooterNote as string) || "",
        stat1Label: (content.stat1Label as string) || "",
        stat1Value: (content.stat1Value as string) || "",
        stat1Sub: (content.stat1Sub as string) || "",
        stat2Label: (content.stat2Label as string) || "",
        stat2Value: (content.stat2Value as string) || "",
        stat2Sub: (content.stat2Sub as string) || "",
      },
    ];
  }

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [auditDomain, setAuditDomain] = useState("");
  const [imgError, setImgError] = useState(false);

  if (rawSlides.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < rawSlides.length ? selectedIndex : 0;
  const slide = rawSlides[safeIndex]!;
  const isMultiSlide = rawSlides.length > 1;
  const tagText = slide.tag || slide.eyebrow || "";
  const isInvalidBlob =
    typeof slide.imageUrl === "string" && slide.imageUrl.startsWith("blob:");
  const imageUrl = !slide.imageUrl || isInvalidBlob ? "" : slide.imageUrl;
  const hasValidImage = Boolean(imageUrl) && !imgError;
  const hasStats = Boolean(slide.stat1Value?.trim() || slide.stat2Value?.trim());
  const hasMetrics = Boolean(
    slide.metricValue?.trim() || slide.metricTitle?.trim() || hasStats,
  );
  const hasVisual = hasValidImage || hasMetrics;
  const stat1Down = Boolean(slide.stat1Value?.trim().startsWith("-"));

  return (
    <section className="relative w-full overflow-hidden text-slate-900 bg-gradient-to-b from-white via-slate-50/50 to-white border-b border-slate-200/80 pt-12 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
      {/* Subtle Architectural Hairline Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.03)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_40%,transparent_100%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Centered Editorial Hero Copy (Attio / Linear / Vercel Style) */}
        <motion.div
          key={`hero-copy-${safeIndex}`}
          initial={isReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={isReduced ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }}
          className="max-w-4xl mx-auto text-center flex flex-col items-center space-y-5 sm:space-y-6"
        >
          {/* Minimal Eyebrow / Category Link */}
          {(tagText || slide.imageBadge) && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {tagText && (
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wide text-primary bg-primary/[0.07] border border-primary/20">
                  {tagText}
                </span>
              )}
              {slide.imageBadge && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
                  {slide.imageBadge}
                </span>
              )}
            </div>
          )}

          {/* Spacious, Crisp Display Headline (No squished line-height!) */}
          <h1 className="font-heading text-3xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.02em] leading-[1.2] text-slate-950 max-w-3xl">
            {slide.headline}
          </h1>

          {/* Clean Subheadline */}
          {slide.subheadline && (
            <p className="text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl leading-[1.65] font-normal">
              {slide.subheadline}
            </p>
          )}

          {/* Action Row: Primary + Secondary CTAs */}
          {(slide.primaryCtaText || slide.secondaryCtaText) && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1 w-full sm:w-auto">
              {slide.primaryCtaText && (
                <MagneticButton>
                  <Link
                    href={slide.primaryCtaLink || "/contact"}
                    className="group inline-flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary-hover px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/25 transition-all w-full sm:w-auto cursor-pointer"
                  >
                    <span>{slide.primaryCtaText}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 shrink-0" />
                  </Link>
                </MagneticButton>
              )}

              {slide.secondaryCtaText && (
                <Link
                  href={slide.secondaryCtaLink || "/services"}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:text-primary shadow-2xs transition-all w-full sm:w-auto"
                >
                  <span>{slide.secondaryCtaText}</span>
                </Link>
              )}
            </div>
          )}

          {/* Optional Quick Audit Bar */}
          {slide.showQuickAudit === true && (
            <div className="w-full max-w-md pt-1">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-1.5 p-1.5 rounded-lg bg-white border border-slate-200/90 shadow-sm focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/15 transition-all">
                <div className="flex items-center gap-2 flex-1 px-2.5">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={auditDomain}
                    onChange={(e) => setAuditDomain(e.target.value)}
                    placeholder="Enter website URL (e.g. yoursite.com)"
                    aria-label="Website URL for free audit"
                    className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 border-0 outline-none focus:outline-none focus:ring-0 py-1.5 sm:py-1"
                  />
                </div>
                <Link
                  href={
                    auditDomain.trim()
                      ? `/free-audit?url=${encodeURIComponent(auditDomain.trim())}`
                      : "/free-audit"
                  }
                  className="inline-flex items-center justify-center gap-1 rounded-md bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>Free Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Clean 1-Line Social Proof */}
          {(slide.ratingText || slide.socialProofText) && (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-500 pt-1">
              {slide.ratingText && (
                <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <div className="flex items-center text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <span>{slide.ratingText}</span>
                </div>
              )}
              {slide.ratingText && slide.socialProofText && (
                <span className="text-slate-300">&bull;</span>
              )}
              {slide.socialProofText && <span>{slide.socialProofText}</span>}
            </div>
          )}
        </motion.div>

        {/* Real-World Tabbed Product / Growth Canvas (Attio / Linear Style) */}
        {hasVisual && (
          <div className="max-w-5xl mx-auto">
            <div className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_70px_-15px_rgba(15,23,42,0.1)] overflow-hidden">
              {/* Top Window Chrome + Interactive Channel Tabs */}
              <div className="px-4 sm:px-6 py-3 bg-slate-50/80 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-slate-500 border-l border-slate-200 pl-3">
                    {slide.metricTitle || "Nexora Growth Engine"}
                  </span>
                </div>

                {isMultiSlide ? (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    <div className="flex items-center gap-1.5">
                      {rawSlides.map((s, i) => {
                        const isActive = safeIndex === i;
                        const label = s.tag || s.eyebrow || s.headline || `Engine ${i + 1}`;
                        return (
                          <button
                            key={s.id || i}
                            type="button"
                            onClick={() => {
                              setSelectedIndex(i);
                              setImgError(false);
                            }}
                            className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                              isActive
                                ? "bg-primary text-primary-foreground shadow-2xs"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="hidden sm:flex items-center gap-1 border-l border-slate-200 pl-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndex((safeIndex - 1 + rawSlides.length) % rawSlides.length);
                          setImgError(false);
                        }}
                        aria-label="Previous slide"
                        className="w-6 h-6 rounded-md bg-white border border-slate-200 hover:border-primary/40 flex items-center justify-center text-slate-500 hover:text-primary transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndex((safeIndex + 1) % rawSlides.length);
                          setImgError(false);
                        }}
                        aria-label="Next slide"
                        className="w-6 h-6 rounded-md bg-white border border-slate-200 hover:border-primary/40 flex items-center justify-center text-slate-500 hover:text-primary transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  slide.metricBadge && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-semibold border border-primary/20">
                      {slide.metricBadge}
                    </span>
                  )
                )}
              </div>

              {/* Canvas Body: Metrics Telemetry OR Custom Banner Image */}
              {hasMetrics ? (
                <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
                  {/* Left: Primary Metric */}
                  <div className="md:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                        <BarChart2 className="w-4 h-4" />
                        <span>{slide.metricLabel || "Verified Outcome"}</span>
                      </div>
                      <div className="flex items-baseline gap-2.5 pt-1">
                        <span className="font-heading text-4xl sm:text-5xl font-bold text-slate-950 tracking-tight tabular-nums">
                          {slide.metricValue}
                        </span>
                        {slide.metricDelta && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
                            <ArrowUpRight className="w-3 h-3 mr-0.5" />
                            {slide.metricDelta}
                          </span>
                        )}
                      </div>
                    </div>

                    {(slide.metricSubtitle || slide.metricFooterNote) && (
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                          {slide.metricSubtitle}
                        </span>
                        {slide.metricFooterNote && (
                          <span className="text-[11px] text-slate-400">
                            {slide.metricFooterNote}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Center: Crisp SVG Growth Trajectory */}
                  <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-slate-50/40">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                      <span className="font-medium">Compounding Performance</span>
                      {slide.metricBadge && (
                        <span className="text-[11px] font-semibold text-primary">
                          {slide.metricBadge}
                        </span>
                      )}
                    </div>
                    <svg
                      viewBox="0 0 400 100"
                      className="w-full h-24 sm:h-28 overflow-visible"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--nexora-primary)" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="var(--nexora-primary)" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id={lineGradId} x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="var(--nexora-primary)" />
                          <stop offset="100%" stopColor="var(--nexora-accent)" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="25" x2="400" y2="25" stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
                      <line x1="0" y1="55" x2="400" y2="55" stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
                      <line x1="0" y1="85" x2="400" y2="85" stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
                      <path
                        d="M 0 88 Q 100 74, 185 48 T 320 22 T 400 8 L 400 100 L 0 100 Z"
                        fill={`url(#${areaGradId})`}
                      />
                      <path
                        d="M 0 88 Q 100 74, 185 48 T 320 22 T 400 8"
                        fill="none"
                        stroke={`url(#${lineGradId})`}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="185" cy="48" r="4" fill="var(--nexora-primary)" />
                      <circle cx="400" cy="8" r="4.5" fill="var(--nexora-accent)" />
                    </svg>
                  </div>

                  {/* Right: 2 Crisp KPI Cells */}
                  <div className="md:col-span-3 divide-y divide-slate-200/80 bg-slate-50/70 flex flex-col justify-center">
                    {slide.stat1Value && (
                      <div className="p-5 sm:p-6 space-y-1">
                        {slide.stat1Label && (
                          <span className="text-[11px] font-medium text-slate-500 block">
                            {slide.stat1Label}
                          </span>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="font-heading text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                            {slide.stat1Value}
                          </span>
                          {stat1Down ? (
                            <ArrowDownRight className="w-4 h-4 text-primary" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4 text-primary" />
                          )}
                        </div>
                        {slide.stat1Sub && (
                          <span className="text-[11px] text-slate-500 block">
                            {slide.stat1Sub}
                          </span>
                        )}
                      </div>
                    )}

                    {slide.stat2Value && (
                      <div className="p-5 sm:p-6 space-y-1">
                        {slide.stat2Label && (
                          <span className="text-[11px] font-medium text-slate-500 block">
                            {slide.stat2Label}
                          </span>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="font-heading text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                            {slide.stat2Value}
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-primary" />
                        </div>
                        {slide.stat2Sub && (
                          <span className="text-[11px] text-slate-500 block">
                            {slide.stat2Sub}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                hasValidImage && (
                  <div className="relative w-full h-64 sm:h-80 lg:h-96 overflow-hidden bg-slate-100">
                    <img
                      src={imageUrl}
                      alt={slide.imageAlt || slide.headline}
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                )
              )}
            </div>
          </div>
        )}
        {/* Screen-reader & SEO slide index when multi-slide */}
        {isMultiSlide && (
          <div className="sr-only">
            {rawSlides.map((s, i) => (
              <div key={s.id || i}>
                <h2>{s.headline}</h2>
                {s.subheadline && <p>{s.subheadline}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
