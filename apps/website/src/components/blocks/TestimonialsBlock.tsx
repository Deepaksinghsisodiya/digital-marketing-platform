"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { CmsBlock } from "../../lib/cms";
import {
  Star,
  Quote,
  Users,
  ChevronLeft,
  ChevronRight,
  Check,
  Award,
  Building2,
} from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useReducedMotion } from "../motion/useReducedMotion";

interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
  rating?: number;
  avatarUrl?: string;
  enabled?: boolean;
}

export const TestimonialsBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const sectionTitle =
    (content.sectionTitle as string) || "Trusted by Growth-Focused Businesses";
  const sectionSubtitle =
    (content.sectionSubtitle as string) ||
    "Real results from founders and marketing leaders who have grown their business with Nexora.";

  const rawItems = Array.isArray(content?.testimonials)
    ? (content.testimonials as TestimonialItem[])
    : [];

  const items = rawItems.filter(
    (item) => item && item.enabled !== false && item.quote && item.author,
  );

  const isReduced = useReducedMotion();
  const canSlideDesktop = items.length > 3;

  const plugins =
    isReduced || !canSlideDesktop
      ? []
      : [
          Autoplay({
            delay: 5000,
            stopOnInteraction: false,
            stopOnMouseEnter: true,
          }),
        ];

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: canSlideDesktop,
      align: "start",
      skipSnaps: false,
    },
    plugins,
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedAvatars, setFailedAvatars] = useState<Record<number, boolean>>({});

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (items.length === 0) {
    return null;
  }

  const centerCardIndex =
    items.length >= 3 ? (selectedIndex + 1) % items.length : selectedIndex;

  const uniqueCompanies = Array.from(
    new Set(items.map((it) => it.company).filter(Boolean)),
  ).slice(0, 5);

  const renderHeading = () => {
    const words = sectionTitle.trim().split(/\s+/);
    if (words.length <= 1) return sectionTitle;
    const lastWord = words[words.length - 1];
    const prefix = words.slice(0, -1).join(" ");
    return (
      <>
        {prefix}{" "}
        <span className="relative inline-block text-primary">
          {lastWord}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 12"
            fill="none"
            className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/60 pointer-events-none"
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
    <section className="relative py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.02] text-slate-900 overflow-hidden border-t border-slate-200/70 w-full">
      {/* Soft Theme-Tinted Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 z-10 w-full">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-7 sm:mb-9">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
              <Users className="w-3.5 h-3.5 text-primary" />
              <span>Client Success Stories</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.025em] text-slate-950 leading-[1.12]">
              {renderHeading()}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 font-normal leading-relaxed max-w-xl">
              {sectionSubtitle}
            </p>
          </div>

          {/* Right Avatar Stack + Verified Badge + Mobile Controls */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 sm:gap-5 shrink-0">
            <div className="flex items-center gap-3.5">
              <div className="flex -space-x-2.5">
                {items.slice(0, 3).map((item, i) => {
                  const initials = item.author
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2);
                  const avatarSrc = !failedAvatars[i] && item.avatarUrl;
                  return (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full ring-2 ring-white bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs overflow-hidden shadow-2xs"
                    >
                      {avatarSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarSrc}
                          alt={item.author}
                          onError={() =>
                            setFailedAvatars((prev) => ({ ...prev, [i]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </div>
                  );
                })}
              </div>

              <span className="h-8 w-px bg-slate-200" aria-hidden="true" />

              <div className="flex items-center gap-2 text-left">
                <Award className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <div className="text-sm font-extrabold text-slate-950 leading-none">
                    100%
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                    Verified Clients
                  </div>
                </div>
              </div>
            </div>

            {/* Compact Arrows on < xl */}
            {items.length > 1 && (
              <div className="flex xl:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={scrollPrev}
                  className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:border-primary/40 text-slate-700 flex items-center justify-center transition shadow-2xs cursor-pointer"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollNext}
                  className="w-9 h-9 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground flex items-center justify-center transition shadow-xs cursor-pointer"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Embla Carousel with Side Arrow Buttons on Desktop (>3 items) */}
        <div className="relative">
          {canSlideDesktop && (
            <>
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous testimonial"
                className="hidden xl:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-slate-200/90 hover:border-primary/40 text-slate-700 items-center justify-center shadow-md transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next testimonial"
                className="hidden xl:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground items-center justify-center shadow-md shadow-primary/25 transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          <div
            className={`overflow-hidden py-2 ${canSlideDesktop ? "cursor-grab active:cursor-grabbing" : ""}`}
            ref={emblaRef}
          >
            <div className="flex -ml-4 sm:-ml-5 items-stretch">
              {items.map((item, idx) => {
                const isFeatured = idx === centerCardIndex;
                const initials = item.author
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .substring(0, 2);
                const avatarSrc = !failedAvatars[idx] && item.avatarUrl;

                return (
                  <div
                    key={idx}
                    className="pl-4 sm:pl-5 min-w-0 flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
                  >
                    <div
                      className={`h-full rounded-2xl p-6 flex flex-col justify-between select-none relative overflow-hidden transition-all duration-300 ${
                        isFeatured
                          ? "bg-gradient-to-br from-slate-950 via-primary-hover to-primary text-white shadow-[0_22px_55px_-18px_rgba(15,23,42,0.38)] lg:-translate-y-1"
                          : "bg-white border border-slate-200/80 text-slate-900 shadow-[0_16px_40px_-22px_rgba(15,23,42,0.1)] hover:border-primary/35"
                      }`}
                    >
                      <div className="relative z-10">
                        {/* Rating Stars & Verified Tag */}
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: item.rating || 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className="w-4 h-4 fill-amber-400 text-amber-400"
                              />
                            ))}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                              isFeatured
                                ? "bg-white/15 text-white border-white/20"
                                : "bg-primary/10 text-primary border-primary/20"
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[2.5]" />
                            <span>Verified Client</span>
                          </span>
                        </div>

                        <div className="relative">
                          <Quote
                            className={`w-5 h-5 mb-2 ${
                              isFeatured ? "text-white/60" : "text-primary/40"
                            }`}
                          />
                          <p
                            className={`text-[13.5px] sm:text-sm leading-relaxed font-normal mb-5 ${
                              isFeatured ? "text-white/95" : "text-slate-700"
                            }`}
                          >
                            &ldquo;{item.quote}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Author & Company Footer */}
                      <div
                        className={`relative z-10 pt-4 border-t flex items-center justify-between gap-3 ${
                          isFeatured ? "border-white/15" : "border-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden ${
                              isFeatured
                                ? "bg-white/15 text-white border border-white/25"
                                : "bg-primary/10 text-primary border border-primary/20"
                            }`}
                          >
                            {avatarSrc ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={avatarSrc}
                                alt={item.author}
                                onError={() =>
                                  setFailedAvatars((prev) => ({
                                    ...prev,
                                    [idx]: true,
                                  }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              initials
                            )}
                          </div>
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-bold truncate ${
                                isFeatured ? "text-white" : "text-slate-950"
                              }`}
                            >
                              {item.author}
                            </div>
                            <div
                              className={`text-[11px] truncate ${
                                isFeatured ? "text-white/80" : "text-slate-500"
                              }`}
                            >
                              {item.role}
                            </div>
                          </div>
                        </div>

                        {item.company && (
                          <>
                            <span
                              className={`h-6 w-px shrink-0 ${
                                isFeatured ? "bg-white/20" : "bg-slate-200"
                              }`}
                              aria-hidden="true"
                            />
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Building2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isFeatured ? "text-white/80" : "text-primary"
                                }`}
                              />
                              <span
                                className={`text-[11px] font-semibold truncate ${
                                  isFeatured ? "text-white/95" : "text-slate-700"
                                }`}
                              >
                                {item.company}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {canSlideDesktop && (
            <div className="flex items-center justify-center gap-2 mt-4">
              {items.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => emblaApi?.scrollTo(index)}
                  aria-label={`Go to testimonial ${index + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    index === selectedIndex
                      ? "w-7 bg-primary"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom Client Company Strip */}
        {uniqueCompanies.length > 0 && (
          <div className="mt-5 sm:mt-6 rounded-2xl bg-white/95 border border-slate-200/80 shadow-2xs px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-primary shrink-0">
              Trusted by Growth Teams
            </span>
            <div className="flex-1 flex flex-wrap items-center justify-around gap-4 sm:gap-6">
              {uniqueCompanies.map((company) => (
                <div
                  key={company}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                >
                  <Building2 className="w-3.5 h-3.5 text-primary" />
                  <span>{company}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
