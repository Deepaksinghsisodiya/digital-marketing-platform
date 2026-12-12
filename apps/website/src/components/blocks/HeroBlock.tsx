"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
  Globe,
  BarChart2,
  ShieldCheck,
} from "lucide-react";
import { MagneticButton } from "../motion/MagneticButton";
import { type HeroMetricConfig } from "../home/HeroResultsVisual";
import { InstantAuditModal } from "../home/InstantAuditModal";
import { useReducedMotion } from "../motion/useReducedMotion";

export type HeroLayoutVariant = "split-dashboard" | "split-clean-media" | "centered-editorial";
export type HeroHeightMode = "screen" | "compact";
export type HeroSurfaceTheme = "light" | "tinted" | "dark";

export interface HeroSlide extends HeroMetricConfig {
  id?: string;
  enabled?: boolean;
  tag?: string;
  eyebrow?: string;
  tabLabel?: string;
  headline: string;
  headlineHighlightWords?: number;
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
  auditPlaceholder?: string;
  auditButtonText?: string;
  urgencyText?: string;
  ratingText?: string;
  socialProofText?: string;
  trustBadges?: string[];
}

function renderHighlightedHeadline(headline: string, highlightWords = 2, isDark = false) {
  const words = headline.trim().split(/\s+/);
  if (highlightWords <= 0 || words.length < highlightWords + 3) {
    return headline;
  }
  const splitAt = words.length - highlightWords;
  const leading = words.slice(0, splitAt).join(" ");
  const trailing = words.slice(splitAt).join(" ");
  return (
    <>
      {leading}{" "}
      <span className={isDark ? "text-accent" : "text-primary"}>{trailing}</span>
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
        tabLabel: (content.tabLabel as string) || "",
        headline: content.headline as string,
        headlineHighlightWords:
          typeof content.headlineHighlightWords === "number"
            ? content.headlineHighlightWords
            : undefined,
        subheadline: (content.subheadline as string) || "",
        primaryCtaText: (content.primaryCtaText as string) || "",
        primaryCtaLink: (content.primaryCtaLink as string) || "/contact",
        secondaryCtaText: (content.secondaryCtaText as string) || "",
        secondaryCtaLink: (content.secondaryCtaLink as string) || "",
        imageUrl: (content.imageUrl as string) || "",
        imageAlt: (content.imageAlt as string) || (content.headline as string),
        imageBadge: (content.imageBadge as string) || "",
        showQuickAudit: content.showQuickAudit as boolean | undefined,
        auditPlaceholder: (content.auditPlaceholder as string) || "",
        auditButtonText: (content.auditButtonText as string) || "",
        urgencyText: (content.urgencyText as string) || "",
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
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const showHeroUrgency = block.settings?.showHeroUrgency !== false;
  const showInstantAuditModal = block.settings?.showInstantAuditModal !== false;
  const layoutVariant = ((block.settings?.layoutVariant || content?.layoutVariant || "split-dashboard") as HeroLayoutVariant);
  const heightMode = ((block.settings?.heightMode || content?.heightMode || "screen") as HeroHeightMode);
  const surfaceTheme = ((block.settings?.surfaceTheme || content?.surfaceTheme || "light") as HeroSurfaceTheme);
  const showGridBackdrop = block.settings?.showGridBackdrop !== false && content?.showGridBackdrop !== false;
  const isDarkTheme = surfaceTheme === "dark";

  const isMultiSlide = rawSlides.length > 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: isMultiSlide,
    align: "start",
    duration: 28,
    watchDrag: isMultiSlide,
  });

  const onEmblaSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onEmblaSelect();
    emblaApi.on("select", onEmblaSelect);
    emblaApi.on("reInit", onEmblaSelect);
    return () => {
      emblaApi.off("select", onEmblaSelect);
      emblaApi.off("reInit", onEmblaSelect);
    };
  }, [emblaApi, onEmblaSelect]);

  const autoplayEnabled =
    content?.autoplay !== false &&
    isMultiSlide &&
    !isHoverPaused &&
    !isManualPaused;
  const parsedInterval = Number(content?.interval);
  const intervalMs =
    Number.isFinite(parsedInterval) && parsedInterval > 0
      ? parsedInterval < 100
        ? parsedInterval * 1000
        : parsedInterval
      : 3000;

  useEffect(() => {
    if (!autoplayEnabled) return;
    const timer = setInterval(() => {
      if (emblaApi) {
        emblaApi.scrollNext();
      } else {
        setSelectedIndex((prev) => (prev + 1) % rawSlides.length);
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoplayEnabled, emblaApi, intervalMs, rawSlides.length]);

  if (rawSlides.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < rawSlides.length ? selectedIndex : 0;

  const goToSlide = (targetIdx: number) => {
    const normalized = ((targetIdx % rawSlides.length) + rawSlides.length) % rawSlides.length;
    if (emblaApi) {
      emblaApi.scrollTo(normalized);
    } else {
      setSelectedIndex(normalized);
    }
  };

  const nextSlide = () => {
    if (emblaApi) {
      emblaApi.scrollNext();
    } else {
      setSelectedIndex((safeIndex + 1) % rawSlides.length);
    }
  };

  const prevSlide = () => {
    if (emblaApi) {
      emblaApi.scrollPrev();
    } else {
      setSelectedIndex((safeIndex - 1 + rawSlides.length) % rawSlides.length);
    }
  };

  const sectionThemeClass =
    surfaceTheme === "dark"
      ? "bg-slate-950 text-white border-b border-slate-800"
      : surfaceTheme === "tinted"
        ? "bg-gradient-to-b from-primary/[0.04] via-white to-white text-slate-900 border-b border-slate-200/80"
        : "bg-white text-slate-900 border-b border-slate-200/80";

  const heightClass =
    heightMode === "compact"
      ? "py-4 sm:py-6"
      : "lg:min-h-[calc(100vh-104px)]";

  return (
    <section
      onKeyDown={(e) => {
        if (!isMultiSlide) return;
        if (e.key === "ArrowRight") nextSlide();
        if (e.key === "ArrowLeft") prevSlide();
      }}
      className={`relative w-full overflow-x-clip ${sectionThemeClass} ${heightClass} flex flex-col justify-between`}
    >
      {/* Subtle Hairline Grid (No AI Glow Blobs) */}
      {showGridBackdrop && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 [background-size:72px_72px] opacity-60 ${
            isDarkTheme
              ? "bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)]"
              : "bg-[linear-gradient(to_right,rgba(15,23,42,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.025)_1px,transparent_1px)]"
          }`}
        />
      )}

      {/* Embla Infinite-Loop Smooth Horizontal Carousel Viewport */}
      <div
        ref={emblaRef}
        className="relative z-10 w-full flex-1 flex items-center overflow-hidden"
      >
        <div className="flex items-center w-full">
          {rawSlides.map((slide, slideIdx) => {
            const tagText = slide.tag || slide.eyebrow || "";
            const isInvalidBlob =
              typeof slide.imageUrl === "string" && slide.imageUrl.startsWith("blob:");
            const imageUrl = !slide.imageUrl || isInvalidBlob ? "" : slide.imageUrl;
            const hasValidImage = Boolean(imageUrl) && !imgErrors[slideIdx];
            const hasStats = Boolean(slide.stat1Value?.trim() || slide.stat2Value?.trim());
            const hasMetrics =
              layoutVariant !== "split-clean-media" &&
              Boolean(slide.metricValue?.trim() || slide.metricTitle?.trim() || hasStats);
            const hasVisual = hasValidImage || hasMetrics;
            const isCenteredLayout = layoutVariant === "centered-editorial" || !hasVisual;
            const stat1Down = Boolean(slide.stat1Value?.trim().startsWith("-"));
            const isActiveSlide = slideIdx === safeIndex;
            const HeadingTag = slideIdx === 0 ? "h1" : "h2";

            return (
              <div
                key={slide.id || slideIdx}
                aria-hidden={!isActiveSlide}
                className={`w-full shrink-0 transition-opacity duration-500 ${
                  isActiveSlide ? "opacity-100" : "opacity-35"
                }`}
              >
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-7">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 2xl:gap-14 items-center w-full">
                    {/* Left / Center Column: Clean Editorial Copy */}
                    <div
                      className={
                        isCenteredLayout
                          ? "lg:col-span-12 max-w-3xl mx-auto flex flex-col items-center text-center space-y-4 sm:space-y-5"
                          : "lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left space-y-4 sm:space-y-4.5"
                      }
                    >
              {(tagText || slide.imageBadge) && (
                <div className={`flex flex-wrap items-center gap-2 ${isCenteredLayout ? "justify-center" : "justify-center lg:justify-start"}`}>
                  {tagText && (
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide border ${
                      isDarkTheme
                        ? "text-accent bg-accent/15 border-accent/30"
                        : "text-primary bg-primary/[0.06] border-primary/20"
                    }`}>
                      {tagText}
                    </span>
                  )}
                  {slide.imageBadge && (
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium ${
                      isDarkTheme
                        ? "bg-slate-900/80 text-slate-300"
                        : "bg-slate-100/80 text-slate-600"
                    }`}>
                      {slide.imageBadge}
                    </span>
                  )}
                </div>
              )}

              <HeadingTag className={`font-heading text-2xl min-[375px]:text-3xl sm:text-4xl md:text-[46px] lg:text-[48px] xl:text-[52px] 2xl:text-[58px] font-bold tracking-[-0.03em] leading-[1.15] sm:leading-[1.12] max-w-xl xl:max-w-2xl ${
                isDarkTheme ? "text-white" : "text-slate-950"
              }`}>
                {renderHighlightedHeadline(slide.headline, slide.headlineHighlightWords ?? 2, isDarkTheme)}
              </HeadingTag>

              {slide.subheadline && (
                <p className={`text-sm sm:text-base md:text-[17px] max-w-xl leading-[1.65] font-normal ${
                  isDarkTheme ? "text-slate-300" : "text-slate-600"
                }`}>
                  {slide.subheadline}
                </p>
              )}

              {(slide.primaryCtaText || slide.secondaryCtaText) && (
                <div className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 w-full sm:w-auto ${
                  isCenteredLayout ? "justify-center" : "justify-center lg:justify-start"
                }`}>
                  {slide.primaryCtaText && (
                    <MagneticButton>
                      <Link
                        href={slide.primaryCtaLink || "/contact"}
                        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/25 transition-all w-full sm:w-auto cursor-pointer"
                      >
                        <span>{slide.primaryCtaText}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 shrink-0" />
                      </Link>
                    </MagneticButton>
                  )}

                  {slide.secondaryCtaText && (
                    slide.showQuickAudit === true ? (
                      <Link
                        href={slide.secondaryCtaLink || "/services"}
                        className={`group inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-semibold transition-colors ${
                          isDarkTheme
                            ? "text-slate-300 hover:text-white"
                            : "text-slate-700 hover:text-primary"
                        }`}
                      >
                        <span>{slide.secondaryCtaText}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 shrink-0" />
                      </Link>
                    ) : (
                      <Link
                        href={slide.secondaryCtaLink || "/services"}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold shadow-2xs transition-all w-full sm:w-auto ${
                          isDarkTheme
                            ? "bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-slate-500 text-white"
                            : "bg-white hover:bg-slate-50 border-slate-200/90 hover:border-slate-300 text-slate-800 hover:text-primary"
                        }`}
                      >
                        <span>{slide.secondaryCtaText}</span>
                      </Link>
                    )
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
                  <div className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-1.5 p-1.5 rounded-xl border shadow-xs focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/15 transition-all ${
                    isDarkTheme
                      ? "bg-slate-900 border-slate-700"
                      : "bg-white border-slate-200/90"
                  }`}>
                    <div className="flex items-center gap-2 flex-1 px-2.5 min-w-0">
                      <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={auditDomain}
                        onChange={(e) => setAuditDomain(e.target.value)}
                        placeholder={slide.auditPlaceholder?.trim() || "Enter website URL (e.g. yoursite.com)"}
                        aria-label="Website URL for free audit"
                        className={`w-full bg-transparent text-xs border-0 outline-none focus:outline-none focus:ring-0 py-1.5 sm:py-1 ${
                          isDarkTheme
                            ? "text-white placeholder:text-slate-400"
                            : "text-slate-800 placeholder:text-slate-400"
                        }`}
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <span>{slide.auditButtonText?.trim() || "Free Audit"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}

              {(slide.ratingText || slide.socialProofText || (showHeroUrgency && slide.urgencyText?.trim())) && (
                <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs ${
                  isCenteredLayout ? "justify-center" : "justify-center lg:justify-start"
                } ${isDarkTheme ? "text-slate-300" : "text-slate-500"}`}>
                  {slide.ratingText && (
                    <div className={`inline-flex items-center gap-1.5 font-semibold ${
                      isDarkTheme ? "text-white" : "text-slate-700"
                    }`}>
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
                    <span className={isDarkTheme ? "text-slate-600" : "text-slate-300"}>&bull;</span>
                  )}
                  {slide.socialProofText && <span>{slide.socialProofText}</span>}
                  {showHeroUrgency && slide.urgencyText?.trim() && (
                    <>
                      {(slide.ratingText || slide.socialProofText) && (
                        <span className={`${isDarkTheme ? "text-slate-600" : "text-slate-300"} hidden sm:inline`}>&bull;</span>
                      )}
                      <span className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium ${
                        isDarkTheme ? "text-emerald-300" : "text-slate-600"
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                        {slide.urgencyText.trim()}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

          {/* Right / Bottom Visual Column */}
          {hasVisual && (
            <div
              className={
                layoutVariant === "centered-editorial"
                  ? "lg:col-span-12 relative pt-2 sm:pt-4"
                  : "lg:col-span-6 relative py-2 sm:py-4"
              }
            >
                {hasMetrics ? (
                  <div className={`relative mx-auto ${
                    layoutVariant === "centered-editorial"
                      ? "max-w-3xl"
                      : "max-w-xl 2xl:max-w-[620px]"
                  }`}>
                    {/* Clean Grounded Editorial Showcase Card (No AI Glassmorphism / Halo) */}
                    <div className={`rounded-2xl border overflow-hidden shadow-md ${
                      isDarkTheme
                        ? "bg-slate-900 border-slate-800"
                        : "bg-white border-slate-200"
                    }`}>
                      {/* Top Editorial Image */}
                      <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                        {hasValidImage ? (
                          <img
                            src={imageUrl}
                            alt={slide.imageAlt || slide.metricTitle || slide.headline}
                            onError={() => setImgErrors((prev) => ({ ...prev, [slideIdx]: true }))}
                            className="w-full h-full object-cover object-center"
                          />
                        ) : (
                          <img
                            src="/images/hero-bg.jpg"
                            alt={slide.imageAlt || slide.metricTitle || slide.headline}
                            className="w-full h-full object-cover object-center"
                          />
                        )}
                        {(slide.metricTitle || slide.metricBadge) && (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent pointer-events-none" />
                            <div className="absolute bottom-3 inset-x-4 flex items-center justify-between gap-2">
                              {slide.metricTitle && (
                                <span className="text-xs font-semibold text-white truncate">
                                  {slide.metricTitle}
                                </span>
                              )}
                              {slide.metricBadge && (
                                <span className="hidden min-[380px]:inline-flex px-2.5 py-0.5 rounded-md bg-white/95 text-[11px] font-semibold text-slate-900 shrink-0 ml-auto">
                                  {slide.metricBadge}
                                </span>
                              )}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Structured Financial / Analytics Strip */}
                      <div className={`p-5 sm:p-6 space-y-4 ${
                        isDarkTheme ? "bg-slate-900" : "bg-white"
                      }`}>
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <div>
                            {slide.metricLabel && (
                              <span className={`text-[11px] uppercase font-semibold tracking-wider block ${
                                isDarkTheme ? "text-slate-400" : "text-slate-500"
                              }`}>
                                {slide.metricLabel}
                              </span>
                            )}
                            <div className="flex items-baseline gap-2.5 mt-1">
                              {slide.metricValue && (
                                <span className={`font-heading text-3xl sm:text-[34px] font-bold tabular-nums tracking-tight ${
                                  isDarkTheme ? "text-white" : "text-slate-950"
                                }`}>
                                  {slide.metricValue}
                                </span>
                              )}
                              {slide.metricDelta && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-semibold">
                                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                                  {slide.metricDelta}
                                </span>
                              )}
                            </div>
                          </div>
                          <BarChart2 className="w-5 h-5 text-slate-400 hidden sm:block" />
                        </div>

                        {/* Crisp Hairline-Divided Sub-Metrics */}
                        {hasStats && (
                          <div className={`grid grid-cols-1 min-[380px]:grid-cols-2 divide-y min-[380px]:divide-y-0 min-[380px]:divide-x rounded-xl border ${
                            isDarkTheme
                              ? "border-slate-800 divide-slate-800 bg-slate-950/60"
                              : "border-slate-200 divide-slate-200 bg-slate-50/60"
                          }`}>
                            {slide.stat1Value && (
                              <div className="p-3.5">
                                {slide.stat1Label && (
                                  <span className={`text-[11px] font-medium block ${
                                    isDarkTheme ? "text-slate-400" : "text-slate-500"
                                  }`}>
                                    {slide.stat1Label}
                                  </span>
                                )}
                                <div className="flex items-center gap-1 mt-1">
                                  <span className={`font-heading text-lg font-bold tabular-nums ${
                                    isDarkTheme ? "text-white" : "text-slate-950"
                                  }`}>
                                    {slide.stat1Value}
                                  </span>
                                  {stat1Down ? (
                                    <ArrowDownRight className="w-4 h-4 text-primary" />
                                  ) : (
                                    <ArrowUpRight className="w-4 h-4 text-primary" />
                                  )}
                                </div>
                                {slide.stat1Sub && (
                                  <span className={`text-[11px] block truncate mt-0.5 ${
                                    isDarkTheme ? "text-slate-400" : "text-slate-500"
                                  }`}>
                                    {slide.stat1Sub}
                                  </span>
                                )}
                              </div>
                            )}

                            {slide.stat2Value && (
                              <div className="p-3.5">
                                {slide.stat2Label && (
                                  <span className={`text-[11px] font-medium block ${
                                    isDarkTheme ? "text-slate-400" : "text-slate-500"
                                  }`}>
                                    {slide.stat2Label}
                                  </span>
                                )}
                                <div className="flex items-center gap-1 mt-1">
                                  <span className={`font-heading text-lg font-bold tabular-nums ${
                                    isDarkTheme ? "text-white" : "text-slate-950"
                                  }`}>
                                    {slide.stat2Value}
                                  </span>
                                  <ArrowUpRight className="w-4 h-4 text-primary" />
                                </div>
                                {slide.stat2Sub && (
                                  <span className={`text-[11px] block truncate mt-0.5 ${
                                    isDarkTheme ? "text-slate-400" : "text-slate-500"
                                  }`}>
                                    {slide.stat2Sub}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {slide.metricSubtitle && (
                          <div className={`pt-3 border-t flex items-center justify-between text-xs ${
                            isDarkTheme
                              ? "border-slate-800 text-slate-400"
                              : "border-slate-100 text-slate-500"
                          }`}>
                            <span className={`inline-flex items-center gap-1.5 font-medium ${
                              isDarkTheme ? "text-slate-200" : "text-slate-700"
                            }`}>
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
                  </div>
                ) : (
                  hasValidImage && (
                    <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-100">
                      <img
                        src={imageUrl}
                        alt={slide.imageAlt || slide.headline}
                        onError={() => setImgErrors((prev) => ({ ...prev, [slideIdx]: true }))}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  )
                )}
            </div>
          )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grounded Editorial Multi-Slide Tab Bar */}
      {isMultiSlide && (
        <div className={`relative z-10 w-full border-t ${
          isDarkTheme
            ? "border-slate-800 bg-slate-950"
            : "border-slate-200 bg-slate-50/70"
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              onMouseEnter={() => setIsHoverPaused(true)}
              onMouseLeave={() => setIsHoverPaused(false)}
              className="flex items-center justify-between gap-3"
            >
              {/* Desktop & Tablet: Sharp Editorial Tabs */}
              <div className="hidden md:flex items-center gap-1 flex-1 min-w-0">
                {rawSlides.map((s, i) => {
                  const isActive = safeIndex === i;
                  const titleText =
                    s.tabLabel?.trim() || s.tag || s.eyebrow || s.headline || `Slide ${i + 1}`;

                  return (
                    <button
                      key={s.id || i}
                      type="button"
                      onClick={() => goToSlide(i)}
                      className={`relative text-left px-4 py-3.5 transition-colors cursor-pointer flex items-center gap-2.5 whitespace-nowrap ${
                        isActive
                          ? isDarkTheme
                            ? "text-white font-semibold"
                            : "text-slate-950 font-semibold"
                          : isDarkTheme
                            ? "text-slate-400 hover:text-slate-200 font-medium"
                            : "text-slate-500 hover:text-slate-900 font-medium"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute top-0 inset-x-0 h-[2px] bg-slate-200/60 dark:bg-slate-800" />
                      )}
                      {isActive && autoplayEnabled && (
                        <motion.span
                          key={`progress-${safeIndex}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: intervalMs / 1000, ease: "linear" }}
                          className="absolute top-0 inset-x-0 h-[2px] origin-left bg-primary z-10"
                        />
                      )}
                      {isActive && !autoplayEnabled && (
                        <span className="absolute top-0 inset-x-0 h-[2px] bg-primary z-10" />
                      )}

                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isActive ? "text-primary font-bold" : "opacity-60"
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span className="text-xs">{titleText}</span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile: Clean Dots + Counter */}
              <div className="flex md:hidden items-center gap-2 py-3 flex-1">
                <div className="flex items-center gap-1.5">
                  {rawSlides.map((s, i) => {
                    const isActive = safeIndex === i;
                    return (
                      <button
                        key={s.id || i}
                        type="button"
                        onClick={() => goToSlide(i)}
                        aria-label={`Go to slide ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive
                            ? "w-6 bg-primary"
                            : isDarkTheme
                              ? "w-1.5 bg-slate-700"
                              : "w-1.5 bg-slate-300"
                        }`}
                      />
                    );
                  })}
                </div>
                <span
                  className={`ml-auto text-[11px] font-mono font-semibold tabular-nums ${
                    isDarkTheme ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  0{safeIndex + 1} / 0{rawSlides.length}
                </span>
              </div>

              {/* Compact Control Cluster */}
              <div className="flex items-center gap-1 shrink-0 py-2">
                {content?.autoplay !== false && (
                  <button
                    type="button"
                    onClick={() => setIsManualPaused((prev) => !prev)}
                    aria-label={isManualPaused ? "Resume autoplay" : "Pause autoplay"}
                    title={isManualPaused ? "Resume autoplay" : "Pause autoplay"}
                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                      isDarkTheme
                        ? "hover:bg-slate-800 text-slate-400 hover:text-white"
                        : "hover:bg-slate-200/70 text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {isManualPaused ? (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                    isDarkTheme
                      ? "hover:bg-slate-800 text-slate-400 hover:text-white"
                      : "hover:bg-slate-200/70 text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                    isDarkTheme
                      ? "hover:bg-slate-800 text-slate-400 hover:text-white"
                      : "hover:bg-slate-200/70 text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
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
