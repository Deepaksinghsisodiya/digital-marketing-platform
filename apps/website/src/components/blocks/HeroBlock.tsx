"use client";

import React, { useEffect, useId, useState } from "react";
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
import { InstantAuditModal } from "../home/InstantAuditModal";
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

function renderHighlightedHeadline(headline: string) {
  const words = headline.trim().split(/\s+/);
  if (words.length < 5) {
    return headline;
  }
  const splitAt = words.length - 2;
  const leading = words.slice(0, splitAt).join(" ");
  const trailing = words.slice(splitAt).join(" ");
  return (
    <>
      {leading}{" "}
      <span className="text-primary">{trailing}</span>
    </>
  );
}

export const HeroBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const isReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const areaGradId = `hero-stripe-area-${uid}`;
  const lineGradId = `hero-stripe-line-${uid}`;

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
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const showHeroUrgency = block.settings?.showHeroUrgency !== false;
  const showInstantAuditModal = block.settings?.showInstantAuditModal !== false;

  const isMultiSlide = rawSlides.length > 1;
  const autoplayEnabled = content?.autoplay !== false && isMultiSlide && !isReduced && !isPaused;
  const intervalMs = typeof content?.interval === "number" ? content.interval : 6000;

  useEffect(() => {
    if (!autoplayEnabled) return;
    const timer = setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % rawSlides.length);
      setImgError(false);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoplayEnabled, intervalMs, rawSlides.length]);

  if (rawSlides.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < rawSlides.length ? selectedIndex : 0;
  const slide = rawSlides[safeIndex]!;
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
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full overflow-x-clip bg-gradient-to-b from-white via-slate-50/40 to-white text-slate-900 border-b border-slate-200/80 lg:min-h-[calc(100vh-104px)] flex flex-col justify-between"
    >
      {/* Subtle Seamless Light Architectural Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.025)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_50%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[420px] bg-primary/[0.07] blur-[140px] rounded-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 w-[420px] h-[280px] bg-accent/[0.06] blur-[130px] rounded-full"
      />

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-7 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center w-full">
          {/* Left Column: Clean Editorial Copy */}
          <motion.div
            key={`hero-copy-${safeIndex}`}
            initial={isReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={isReduced ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }}
            className={
              hasVisual
                ? "lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left space-y-5"
                : "lg:col-span-12 max-w-3xl mx-auto flex flex-col items-center text-center space-y-5"
            }
          >
            {(tagText || slide.imageBadge) && (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {tagText && (
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wide text-primary bg-primary/[0.08] border border-primary/20">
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

            <h1 className="font-heading text-2xl min-[375px]:text-3xl sm:text-4xl md:text-[46px] lg:text-[50px] xl:text-[54px] font-bold tracking-[-0.015em] leading-[1.25] sm:leading-[1.22] lg:leading-[1.24] text-slate-950 max-w-xl xl:max-w-2xl">
              {renderHighlightedHeadline(slide.headline)}
            </h1>

            {slide.subheadline && (
              <p className="text-sm sm:text-base md:text-[17px] text-slate-600 max-w-xl leading-[1.65] font-normal">
                {slide.subheadline}
              </p>
            )}

            {(slide.primaryCtaText || slide.secondaryCtaText) && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1 w-full sm:w-auto">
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

            {slide.showQuickAudit === true && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (showInstantAuditModal) {
                    setAuditModalOpen(true);
                  } else if (typeof window !== "undefined") {
                    const targetUrl = auditDomain.trim()
                      ? `/free-audit?url=${encodeURIComponent(auditDomain.trim())}`
                      : "/free-audit";
                    window.location.href = targetUrl;
                  }
                }}
                className="w-full max-w-md pt-0.5"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-1.5 p-1.5 rounded-lg bg-white border border-slate-200/90 shadow-sm focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/15 transition-all">
                  <div className="flex items-center gap-2 flex-1 px-2.5 min-w-0">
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
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-md bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <span>Free Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}

            {(slide.ratingText || slide.socialProofText) && (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1.5 text-xs text-slate-500">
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
                {showHeroUrgency && (
                  <>
                    <span className="text-slate-300 hidden sm:inline">&bull;</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      2 Strategy Slots Left This Week
                    </span>
                  </>
                )}
              </div>
            )}
          </motion.div>

          {/* Right Column: Stripe / Mercury Style Layered Light-Glass UI Stack */}
          {hasVisual && (
            <motion.div
              key={`hero-stack-${safeIndex}`}
              initial={isReduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={isReduced ? { duration: 0 } : { duration: 0.45, ease: "easeOut" }}
              className="lg:col-span-6 relative py-2 sm:py-4"
            >
              {hasMetrics ? (
                <div className="relative max-w-xl mx-auto">
                  {/* Top Editorial Image Frame (Admin-Driven per Slide) */}
                  <div className="relative h-44 sm:h-52 w-full rounded-2xl overflow-hidden border border-slate-200/90 shadow-lg bg-slate-900">
                    {hasValidImage ? (
                      <img
                        src={imageUrl}
                        alt={slide.imageAlt || slide.metricTitle || slide.headline}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <img
                        src="/images/hero-bg.jpg"
                        alt={slide.imageAlt || slide.metricTitle || slide.headline}
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent pointer-events-none" />

                    {/* Top Bar Pills inside Image */}
                    <div className="absolute top-3 inset-x-3 sm:top-3.5 sm:inset-x-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-semibold text-white max-w-[180px] sm:max-w-none truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shrink-0" />
                        <span className="truncate">{slide.metricTitle || "Live Growth Telemetry"}</span>
                      </span>
                      {slide.metricBadge && (
                        <span className="hidden min-[380px]:inline-flex px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] sm:text-[11px] font-semibold text-slate-900 shadow-xs shrink-0">
                          {slide.metricBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Overlapping Light-Glass Telemetry Card */}
                  <div className="-mt-10 sm:-mt-12 mx-2.5 sm:mx-4 relative z-10 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] space-y-5">
                    {/* Primary Metric */}
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        {slide.metricLabel && (
                          <span className="text-[10.5px] uppercase font-bold tracking-wider text-slate-400 block">
                            {slide.metricLabel}
                          </span>
                        )}
                        <div className="flex items-baseline gap-2.5 mt-1">
                          {slide.metricValue && (
                            <span className="font-heading text-3xl sm:text-4xl font-bold text-slate-950 tabular-nums tracking-tight">
                              {slide.metricValue}
                            </span>
                          )}
                          {slide.metricDelta && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
                              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                              {slide.metricDelta}
                            </span>
                          )}
                        </div>
                      </div>
                      <BarChart2 className="w-5 h-5 text-primary/70 hidden sm:block" />
                    </div>

                    {/* Crisp Light-Canvas SVG Curve */}
                    <svg
                      viewBox="0 0 380 64"
                      className="w-full h-16 overflow-visible"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--nexora-primary)" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="var(--nexora-primary)" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id={lineGradId} x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="var(--nexora-primary)" />
                          <stop offset="100%" stopColor="var(--nexora-accent)" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="18" x2="380" y2="18" stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
                      <line x1="0" y1="44" x2="380" y2="44" stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
                      <path
                        d="M 0 56 Q 95 46, 175 30 T 300 14 T 380 4 L 380 64 L 0 64 Z"
                        fill={`url(#${areaGradId})`}
                      />
                      <path
                        d="M 0 56 Q 95 46, 175 30 T 300 14 T 380 4"
                        fill="none"
                        stroke={`url(#${lineGradId})`}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="175" cy="30" r="4" fill="var(--nexora-primary)" />
                      <circle cx="380" cy="4" r="4.5" fill="var(--nexora-accent)" />
                    </svg>

                    {/* Layered KPI Sub-Cards */}
                    {hasStats && (
                      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3">
                        {slide.stat1Value && (
                          <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3.5">
                            {slide.stat1Label && (
                              <span className="text-[10.5px] font-medium text-slate-500 block">
                                {slide.stat1Label}
                              </span>
                            )}
                            <div className="flex items-center gap-1 mt-1">
                              <span className="font-heading text-lg sm:text-xl font-bold text-slate-950 tabular-nums">
                                {slide.stat1Value}
                              </span>
                              {stat1Down ? (
                                <ArrowDownRight className="w-4 h-4 text-primary" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4 text-primary" />
                              )}
                            </div>
                            {slide.stat1Sub && (
                              <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                                {slide.stat1Sub}
                              </span>
                            )}
                          </div>
                        )}

                        {slide.stat2Value && (
                          <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3.5">
                            {slide.stat2Label && (
                              <span className="text-[10.5px] font-medium text-slate-500 block">
                                {slide.stat2Label}
                              </span>
                            )}
                            <div className="flex items-center gap-1 mt-1">
                              <span className="font-heading text-lg sm:text-xl font-bold text-slate-950 tabular-nums">
                                {slide.stat2Value}
                              </span>
                              <ArrowUpRight className="w-4 h-4 text-primary" />
                            </div>
                            {slide.stat2Sub && (
                              <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                                {slide.stat2Sub}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bottom Trust Footer */}
                    {slide.metricSubtitle && (
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                          <span>{slide.metricSubtitle}</span>
                        </span>
                        {slide.metricFooterNote && (
                          <span className="text-[11px] text-slate-400">
                            {slide.metricFooterNote}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                hasValidImage && (
                  <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full rounded-2xl overflow-hidden border border-slate-200/90 shadow-lg bg-slate-100">
                    <img
                      src={imageUrl}
                      alt={slide.imageAlt || slide.headline}
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                )
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Bottom Clean Light Slide Switcher */}
      {isMultiSlide && (
        <div className="relative z-10 w-full border-t border-slate-200/80 bg-white/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              {rawSlides.map((s, i) => {
                const isActive = safeIndex === i;
                const label = s.tag || s.eyebrow || s.headline || `Slide ${i + 1}`;
                return (
                  <button
                    key={s.id || i}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(i);
                      setImgError(false);
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                      isActive
                        ? "bg-primary/8 text-primary border-primary/30 font-bold"
                        : "bg-white text-slate-600 border-slate-200/80 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedIndex((safeIndex - 1 + rawSlides.length) % rawSlides.length);
                  setImgError(false);
                }}
                aria-label="Previous slide"
                className="w-8 h-8 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-primary/40 flex items-center justify-center text-slate-600 hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedIndex((safeIndex + 1) % rawSlides.length);
                  setImgError(false);
                }}
                aria-label="Next slide"
                className="w-8 h-8 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 hover:border-primary/40 flex items-center justify-center text-slate-600 hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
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

      <InstantAuditModal
        open={auditModalOpen}
        domain={auditDomain}
        onClose={() => setAuditModalOpen(false)}
      />
    </section>
  );
};
