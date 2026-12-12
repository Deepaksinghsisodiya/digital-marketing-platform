"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { MagneticButton } from "../motion/MagneticButton";
import { InstantAuditModal } from "../home/InstantAuditModal";

export type HeroLayoutVariant = "split-clean-media" | "centered-editorial";
export type HeroHeightMode = "screen" | "compact";
export type HeroSurfaceTheme = "light" | "tinted" | "dark";

export interface HeroSlide {
  id?: string;
  enabled?: boolean;
  tag?: string;
  tabLabel?: string;
  headline: string;
  headlineHighlightWords?: number;
  subheadline?: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  imageUrl?: string;
  imageAlt?: string;
  overlayOpacity?: number;
  showQuickAudit?: boolean;
  auditPlaceholder?: string;
  auditButtonText?: string;
  metricTitle?: string;
  metricValue?: string;
  metricLabel?: string;
  metricDelta?: string;
}

function renderHighlightedHeadline(headline: string, highlightWords = 0) {
  const words = headline.trim().split(/\s+/);
  if (!highlightWords || words.length < highlightWords + 3) {
    return headline;
  }
  const splitAt = words.length - highlightWords;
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
  const uid = useId().replace(/:/g, "");

  let rawSlides: HeroSlide[] = [];

  if (Array.isArray(content?.slides)) {
    rawSlides = (content.slides as HeroSlide[]).filter(
      (s) => s.enabled !== false && s.headline,
    );
  } else if (content?.headline) {
    rawSlides = [
      {
        id: "slide-1",
        tag: (content.tag as string) || "",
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
        overlayOpacity: typeof content.overlayOpacity === "number" ? content.overlayOpacity : 0.5,
        showQuickAudit: content.showQuickAudit as boolean | undefined,
        auditPlaceholder: (content.auditPlaceholder as string) || "",
        auditButtonText: (content.auditButtonText as string) || "",
        metricTitle: (content.metricTitle as string) || "",
        metricValue: (content.metricValue as string) || "",
        metricLabel: (content.metricLabel as string) || "",
        metricDelta: (content.metricDelta as string) || "",
      },
    ];
  }

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);

  const showInstantAuditModal = block.settings?.showInstantAuditModal !== false;
  const layoutVariant = ((block.settings?.layoutVariant || content?.layoutVariant || "split-clean-media") as HeroLayoutVariant);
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
      : 4000;

  useEffect(() => {
    if (!autoplayEnabled) return;
    const timer = setInterval(() => {
      if (emblaApi) {
        emblaApi.scrollNext();
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoplayEnabled, emblaApi, intervalMs]);

  if (rawSlides.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < rawSlides.length ? selectedIndex : 0;
  const slide = rawSlides[safeIndex]!;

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
        ? "bg-gradient-to-b from-primary/[0.03] via-white to-white text-slate-900 border-b border-slate-200/60"
        : "bg-white text-slate-900 border-b border-slate-200/60";

  const heightClass =
    heightMode === "compact"
      ? "py-4 sm:py-6"
      : "lg:min-h-[calc(100vh-104px)]";

  const hasValidImage =
    typeof slide.imageUrl === "string" &&
    !slide.imageUrl.startsWith("blob:") &&
    !imgErrors[safeIndex];
  const hasMetric = Boolean(
    slide.metricValue?.trim() || slide.metricTitle?.trim(),
  );

  return (
    <section
      onKeyDown={(e) => {
        if (!isMultiSlide) return;
        if (e.key === "ArrowRight") nextSlide();
        if (e.key === "ArrowLeft") prevSlide();
      }}
      className={`relative w-full overflow-x-clip ${sectionThemeClass} ${heightClass} flex flex-col`}
    >
      {showGridBackdrop && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 [background-size:72px_72px] opacity-25 ${
            isDarkTheme
              ? "bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)]"
              : "bg-[linear-gradient(to_right,rgba(15,23,42,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.01)_1px,transparent_1px)]"
          }`}
        />
      )}

      <div ref={emblaRef} className="relative z-10 w-full flex-1 flex items-center overflow-hidden">
        <div className="flex items-center w-full">
          {rawSlides.map((s, idx) => {
            const isActive = idx === safeIndex;
            const tagText = s.tag || "";
            const isInvalidBlob =
              typeof s.imageUrl === "string" && s.imageUrl.startsWith("blob:");
            const imageUrl = !s.imageUrl || isInvalidBlob ? "" : s.imageUrl;
            const hasValidImage =
              Boolean(imageUrl) && !imgErrors[idx];

            return (
              <div
                key={s.id || idx}
                aria-hidden={!isActive}
                className={`w-full shrink-0 transition-opacity duration-700 ${
                  isActive ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-14 xl:py-20">
                  <div
                    className={`grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-center`}
                  >
                    {layoutVariant === "centered-editorial" ? (
                      <>
                        <div className="lg:col-span-12 max-w-3xl mx-auto text-center">
                          {tagText && (
                            <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full text-[10px] font-semibold tracking-wider border mb-8 ${
                              isDarkTheme
                                ? "text-accent bg-accent/10 border-accent/20"
                                : "text-primary bg-primary/5 border-primary/10"
                            }`}>
                              {tagText}
                            </span>
                          )}

                          <h1 className={`font-heading text-4xl sm:text-5xl md:text-[56px] lg:text-[64px] xl:text-[72px] font-bold tracking-[-0.025em] leading-[1.1] mb-8 ${
                            isDarkTheme ? "text-white" : "text-slate-950"
                          }`}>
                            {renderHighlightedHeadline(
                              s.headline,
                              s.headlineHighlightWords ?? 0,
                            )}
                          </h1>

                          {s.subheadline && (
                            <p className={`text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-[1.75] font-normal mb-12 ${
                              isDarkTheme ? "text-slate-300" : "text-slate-600"
                            }`}>
                              {s.subheadline}
                            </p>
                          )}

                          {(s.primaryCtaText || s.secondaryCtaText) && (
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-6 mt-4">
                              {s.primaryCtaText && (
                                <MagneticButton>
                                  <Link
                                    href={s.primaryCtaLink || "/contact"}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-8 py-4 text-base font-semibold text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/30 transition-all w-full sm:w-auto cursor-pointer"
                                  >
                                    <span>{s.primaryCtaText}</span>
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 shrink-0" />
                                  </Link>
                                </MagneticButton>
                              )}

                              {s.secondaryCtaText && (
                                <Link
                                  href={s.secondaryCtaLink || "/services"}
                                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-8 py-4 text-base font-semibold shadow-xs transition-all w-full sm:w-auto ${
                                    isDarkTheme
                                      ? "bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-slate-500 text-white"
                                      : "bg-white hover:bg-slate-50 border-slate-200/90 hover:border-slate-300 text-slate-800 hover:text-primary"
                                  }`}
                                >
                                  <span>{s.secondaryCtaText}</span>
                                </Link>
                              )}
                            </div>
                          )}

                          {s.showQuickAudit === true && showInstantAuditModal && (
                            <button
                              type="button"
                              onClick={() => setAuditModalOpen(true)}
                              className={`mt-8 sm:mt-0 inline-flex items-center justify-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-semibold transition-colors ${
                                isDarkTheme
                                  ? "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                                  : "border-slate-200/90 text-slate-800 hover:bg-slate-50 hover:border-slate-300"
                              }`}
                            >
                              <span>{s.auditButtonText?.trim() || "Free Website Audit"}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {hasValidImage && (
                          <div className="lg:col-span-12 mt-12 sm:mt-16 lg:mt-0">
                            <div className="relative w-full aspect-[16/9] max-w-4xl mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-100">
                              <img
                                src={imageUrl}
                                alt={s.imageAlt || s.headline}
                                onError={() =>
                                  setImgErrors((prev) => ({
                                    ...prev,
                                    [idx]: true,
                                  }))
                                }
                                className="w-full h-full object-cover object-center"
                              />
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {/* Left: Editorial Copy */}
                        <div className="lg:col-span-6 flex flex-col justify-center lg:text-left space-y-10 lg:space-y-12">
                          {tagText && (
                            <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full text-[10px] font-semibold tracking-wider border mb-6 ${
                              isDarkTheme
                                ? "text-accent bg-accent/10 border-accent/20"
                                : "text-primary bg-primary/5 border-primary/10"
                            }`}>
                              {tagText}
                            </span>
                          )}

                          <h1 className={`font-heading text-3xl sm:text-4xl md:text-[48px] lg:text-[56px] xl:text-[64px] font-bold tracking-[-0.025em] leading-[1.1] mb-8 ${
                            isDarkTheme ? "text-white" : "text-slate-950"
                          }`}>
                            {renderHighlightedHeadline(
                              s.headline,
                              s.headlineHighlightWords ?? 0,
                            )}
                          </h1>

                          {s.subheadline && (
                            <p className={`text-sm sm:text-base md:text-lg max-w-xl leading-[1.75] font-normal mb-10 ${
                              isDarkTheme ? "text-slate-300" : "text-slate-600"
                            }`}>
                              {s.subheadline}
                            </p>
                          )}

                          {(s.primaryCtaText || s.secondaryCtaText) && (
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 mt-4">
                              {s.primaryCtaText && (
                                <MagneticButton>
                                  <Link
                                    href={s.primaryCtaLink || "/contact"}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-8 py-4 text-base font-semibold text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/30 transition-all w-full sm:w-auto cursor-pointer"
                                  >
                                    <span>{s.primaryCtaText}</span>
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 shrink-0" />
                                  </Link>
                                </MagneticButton>
                              )}

                              {s.secondaryCtaText && (
                                <Link
                                  href={s.secondaryCtaLink || "/services"}
                                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-8 py-4 text-base font-semibold shadow-xs transition-all w-full sm:w-auto ${
                                    isDarkTheme
                                      ? "bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-slate-500 text-white"
                                      : "bg-white hover:bg-slate-50 border-slate-200/90 hover:border-slate-300 text-slate-800 hover:text-primary"
                                  }`}
                                >
                                  <span>{s.secondaryCtaText}</span>
                                </Link>
                              )}
                            </div>
                          )}

                          {s.showQuickAudit === true && showInstantAuditModal && (
                            <button
                              type="button"
                              onClick={() => setAuditModalOpen(true)}
                              className={`mt-8 sm:mt-0 inline-flex items-center justify-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-semibold transition-colors ${
                                isDarkTheme
                                  ? "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                                  : "border-slate-200/90 text-slate-800 hover:bg-slate-50 hover:border-slate-300"
                              }`}
                            >
                              <span>{s.auditButtonText?.trim() || "Free Website Audit"}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Right: Image */}
                        {hasValidImage || hasMetric ? (
                          <div className="lg:col-span-6 relative">
                            {hasMetric ? (
                              <div className={`relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl ${
                                isDarkTheme ? "bg-slate-900" : "bg-white"
                              }`}>
                                {hasValidImage && (
                                  <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                                    <img
                                      src={imageUrl}
                                      alt={s.imageAlt || s.headline}
                                      onError={() =>
                                        setImgErrors((prev) => ({
                                          ...prev,
                                          [idx]: true,
                                        }))
                                      }
                                      className="w-full h-full object-cover object-center"
                                    />
                                    {(s.metricTitle || s.metricValue) && (
                                      <>
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/50 via-[#0F172A]/10 to-transparent pointer-events-none" />
                                        <div className="absolute bottom-6 inset-x-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6">
                                          {s.metricTitle && (
                                            <span className="text-xs font-semibold text-white truncate">
                                              {s.metricTitle}
                                            </span>
                                          )}
                                          {s.metricValue && (
                                            <span className="text-sm sm:text-base font-bold text-white tabular-nums">
                                              {s.metricValue}
                                            </span>
                                          )}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                )}
                                <div className="mt-6 p-6">
                                  <div className="flex items-baseline justify-between gap-3">
                                    <div>
                                      {s.metricLabel && (
                                        <span className={`text-[10px] uppercase font-semibold tracking-wider block ${
                                          isDarkTheme ? "text-slate-400" : "text-slate-500"
                                        }`}>
                                          {s.metricLabel}
                                        </span>
                                      )}
                                      <div className="flex items-baseline gap-2.5 mt-1">
                                        {s.metricValue && (
                                          <span className={`font-heading text-3xl sm:text-[34px] font-bold tabular-nums tracking-tight ${
                                            isDarkTheme ? "text-white" : "text-slate-950"
                                          }`}>
                                            {s.metricValue}
                                          </span>
                                        )}
                                        {s.metricDelta && (
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-semibold">
                                            <ArrowRight className="w-3.5 h-3.5 mr-0.5" />
                                            {s.metricDelta}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-100">
                                <img
                                  src={imageUrl}
                                  alt={s.imageAlt || s.headline}
                                  onError={() =>
                                    setImgErrors((prev) => ({
                                      ...prev,
                                      [idx]: true,
                                    }))
                                  }
                                  className="w-full h-full object-cover object-center"
                                />
                              </div>
                            )}
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isMultiSlide && (
        <div className={`relative z-10 w-full border-t ${
          isDarkTheme
            ? "border-slate-800 bg-slate-950"
            : "border-slate-200 bg-slate-50/60"
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              onMouseEnter={() => setIsHoverPaused(true)}
              onMouseLeave={() => setIsHoverPaused(false)}
              className="flex items-center justify-between gap-3 py-5"
            >
              <div className="hidden md:flex items-center gap-1 flex-1 min-w-0">
                {rawSlides.map((s, i) => {
                  const isActive = safeIndex === i;
                  const titleText =
                    s.tabLabel?.trim() || s.tag || s.headline || `Slide ${i + 1}`;

                  return (
                    <button
                      key={s.id || i}
                      type="button"
                      onClick={() => goToSlide(i)}
                      className={`relative text-left px-4 py-3 transition-colors cursor-pointer flex items-center gap-2.5 whitespace-nowrap ${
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
                        className={`text-[10px] font-mono tabular-nums ${
                          isActive ? "text-primary font-bold" : "opacity-50"
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span className="text-xs">{titleText}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex md:hidden items-center gap-2 py-2 flex-1">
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
                  className={`ml-auto text-[10px] font-mono font-semibold tabular-nums ${
                    isDarkTheme ? "text-slate-300" : "text-slate-600"
                  }`}>
                  0{safeIndex + 1} / 0{rawSlides.length}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0 py-2">
                {content?.autoplay !== false && (
                  <button
                    type="button"
                    onClick={() => setIsManualPaused((prev) => !prev)}
                    aria-label={isManualPaused ? "Resume autoplay" : "Pause autoplay"}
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
        domain=""
        onClose={() => setAuditModalOpen(false)}
      />
    </section>
  );
};
