"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CmsBlock } from "../../lib/cms";
import {
  Search,
  Megaphone,
  Share2,
  Layers,
  Users,
  BarChart3,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Check,
  Play,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  DEFAULT_CAPABILITIES,
  DEFAULT_CAPABILITIES_HEADER,
  DEFAULT_CAPABILITY_BENEFITS,
  type CapabilityService,
} from "../../content/capabilities";
import { useReducedMotion } from "../motion/useReducedMotion";

interface CmsFeatureInput {
  title?: string;
  description?: string;
  link?: string;
  shortTagline?: string;
  category?: string;
  deliverables?: string[];
  tags?: string[];
  ctaLabel?: string;
  imageUrl?: string;
  imageAlt?: string;
  enabled?: boolean;
}

const CAPABILITY_ICONS = [Search, Megaphone, Share2, Layers, Users, BarChart3];
const BENEFIT_ICONS = [Target, Users, TrendingUp, Layers];
const FALLBACK_LOCAL_IMAGE = "/images/hero/seo-engineering.jpg";

const CATEGORY_SUBLABELS: Record<string, string> = {
  SEO: "Organic Growth",
  "Paid Search": "High-Intent Demand",
  "Paid Social": "Audience Growth",
  CRO: "Conversion Systems",
  Automation: "Lead Workflows",
  Attribution: "Pipeline Analytics",
};

export const FeatureGridBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const isReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number | null>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const eyebrow =
    (content?.eyebrow as string) || DEFAULT_CAPABILITIES_HEADER.eyebrow;
  const sectionTitle =
    (content?.sectionTitle as string) || DEFAULT_CAPABILITIES_HEADER.title;
  const sectionSubtitle =
    (content?.subheadline as string) ||
    (content?.sectionSubtitle as string) ||
    DEFAULT_CAPABILITIES_HEADER.description;

  const incomingList =
    Array.isArray(content?.services) && content.services.length > 0
      ? (content.services as CmsFeatureInput[])
      : Array.isArray(content?.features) && content.features.length > 0
        ? (content.features as CmsFeatureInput[])
        : null;

  const services: CapabilityService[] = incomingList
    ? incomingList
        .filter((item) => item && item.enabled !== false && item.title)
        .map((item, idx) => {
          const fallback =
            DEFAULT_CAPABILITIES[idx % DEFAULT_CAPABILITIES.length] ??
            DEFAULT_CAPABILITIES[0]!;
          const deliverables =
            Array.isArray(item.deliverables) && item.deliverables.length > 0
              ? item.deliverables
              : Array.isArray(item.tags) && item.tags.length > 0
                ? item.tags
                : fallback.deliverables;

          return {
            id: fallback.id + "-" + idx,
            category: item.category || fallback.category,
            title: item.title || fallback.title,
            shortTagline: item.shortTagline || fallback.shortTagline,
            description: item.description || fallback.description,
            deliverables,
            ctaLabel: item.ctaLabel || fallback.ctaLabel,
            link: item.link || fallback.link,
            imageUrl: item.imageUrl || fallback.imageUrl,
            imageAlt: item.imageAlt || item.title || fallback.imageAlt,
          };
        })
    : DEFAULT_CAPABILITIES;

  const incomingBenefits =
    Array.isArray(content?.benefits) && content.benefits.length > 0
      ? (content.benefits as Array<{ id?: string; title?: string; description?: string }>)
          .filter((b) => b && b.title)
          .map((b, i) => ({
            id: b.id || `benefit-${i}`,
            title: b.title || "",
            description: b.description || "",
          }))
      : DEFAULT_CAPABILITY_BENEFITS;

  if (services.length === 0) {
    return null;
  }

  const safeIndex = activeIndex < services.length ? activeIndex : 0;
  const activeService = services[safeIndex]!;
  const subLabel = CATEGORY_SUBLABELS[activeService.category] || "Growth Channel";

  const resolveImageSrc = (service: CapabilityService) =>
    failedImages[service.id] ? FALLBACK_LOCAL_IMAGE : service.imageUrl;

  const handleScrollToProcess = () => {
    if (typeof document === "undefined") return;
    const el = document.getElementById("growth-process");
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHeading = () => {
    const highlightPhrase = "Grow Online.";
    if (sectionTitle.includes(highlightPhrase)) {
      const prefix = sectionTitle.replace(highlightPhrase, "");
      return (
        <>
          {prefix}
          <span className="relative inline-block text-primary">
            {highlightPhrase}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 12"
              fill="none"
              className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/45 pointer-events-none"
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
    return sectionTitle;
  };

  return (
    <section className="relative py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.02] text-slate-900 border-t border-slate-200/70 w-full overflow-x-clip">
      {/* Subtle Theme-Tinted Ambient Shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[380px] h-[380px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-20 w-[340px] h-[340px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Centered Editorial Header */}
        <motion.div
          initial={isReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: isReduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center space-y-3 mb-7 sm:mb-9"
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
            <Zap className="w-3.5 h-3.5 text-primary fill-primary/20" />
            <span>{eyebrow}</span>
          </div>

          <h2 className="font-heading text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.14]">
            {renderHeading()}
          </h2>

          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {sectionSubtitle}
          </p>
        </motion.div>

        {/* MOBILE (< md): Touch-Friendly Service Accordion */}
        <div className="md:hidden space-y-2.5">
          {services.map((service, idx) => {
            const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length] ?? Search;
            const isOpen = mobileOpenIndex === idx;
            return (
              <div
                key={service.id}
                className={`rounded-2xl border transition-colors overflow-hidden bg-white ${
                  isOpen ? "border-primary/40 shadow-sm" : "border-slate-200/80"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setMobileOpenIndex(isOpen ? null : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-950 truncate">
                        {service.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {service.shortTagline}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={isReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={isReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden border-t border-slate-100"
                    >
                      <div className="p-4 space-y-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold text-primary">
                          {service.category}
                        </span>

                        <p className="text-sm text-slate-600 leading-relaxed">
                          {service.description}
                        </p>

                        <ul className="space-y-2">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-xs text-slate-700"
                            >
                              <span className="mt-0.5 w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="relative h-48 rounded-xl overflow-hidden bg-slate-100">
                          <img
                            src={resolveImageSrc(service)}
                            alt={service.imageAlt}
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [service.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover object-center"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <Link
                            href={service.link || "/services"}
                            className="inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors"
                          >
                            <span>{service.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={handleScrollToProcess}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <Play className="w-3 h-3 text-primary" />
                            <span>How It Works</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* DESKTOP & TABLET (md+): Soft-Framed Explorer Shell */}
        <motion.div
          initial={isReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: isReduced ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="hidden md:block rounded-3xl bg-white/85 backdrop-blur-xs border border-slate-200/80 shadow-[0_24px_70px_-28px_rgba(15,23,42,0.12)] p-3 sm:p-4"
        >
          {/* Tablet Horizontal Selector */}
          <div
            role="tablist"
            aria-label="Marketing capabilities"
            className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-3 border-b border-slate-100"
          >
            {services.map((service, idx) => {
              const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length] ?? Search;
              const isActive = idx === safeIndex;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                    isActive
                      ? "bg-primary text-primary-foreground border-primary shadow-xs"
                      : "bg-white text-slate-700 border-slate-200/80 hover:border-primary/40"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{service.title}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* LEFT: 6 Service Cards (Desktop) */}
            <div
              role="tablist"
              aria-label="Marketing capabilities"
              className="hidden lg:flex lg:col-span-4 flex-col justify-between gap-2"
            >
              {services.map((service, idx) => {
                const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length] ?? Search;
                const isActive = idx === safeIndex;

                return (
                  <button
                    key={service.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative w-full text-left rounded-xl px-3.5 py-2.5 flex items-center gap-3 transition-all cursor-pointer border focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? "border-transparent text-primary-foreground"
                        : "bg-white border-slate-200/75 text-slate-800 hover:border-primary/35 hover:bg-primary/[0.02]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`cap-active-nav-${uid}`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent shadow-md shadow-primary/20"
                      />
                    )}

                    <div
                      className={`relative z-10 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <p
                        className={`text-[13.5px] font-bold leading-snug truncate ${
                          isActive ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {service.title}
                      </p>
                      <p
                        className={`text-[11.5px] truncate mt-0.5 ${
                          isActive ? "text-white/85" : "text-slate-500"
                        }`}
                      >
                        {service.shortTagline}
                      </p>
                    </div>

                    <ChevronRight
                      className={`relative z-10 w-4 h-4 shrink-0 transition-transform ${
                        isActive
                          ? "text-white translate-x-0.5"
                          : "text-slate-400 group-hover:text-primary group-hover:translate-x-0.5"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* CENTER + RIGHT CARD */}
            <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/75 shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-12">
              {/* CENTER: Selected Service Details */}
              <div className="md:col-span-7 p-6 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 relative z-10 bg-white">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`cap-detail-${safeIndex}`}
                    initial={isReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: isReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold text-primary">
                        {activeService.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-600">
                        <TrendingUp className="w-3 h-3 text-primary" />
                        <span>{subLabel}</span>
                      </span>
                    </div>

                    <div>
                      <h3 className="font-heading text-2xl sm:text-[26px] font-extrabold text-slate-950 tracking-tight leading-tight">
                        {activeService.title}
                      </h3>
                      <p className="mt-2 text-[13.5px] sm:text-sm text-slate-600 leading-relaxed">
                        {activeService.description}
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-1">
                      {activeService.deliverables.map((item, dIdx) => (
                        <motion.li
                          key={item}
                          initial={isReduced ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: isReduced ? 0 : dIdx * 0.035,
                            duration: 0.22,
                          }}
                          className="flex items-start gap-2.5 text-[13.5px] text-slate-700"
                        >
                          <span className="mt-0.5 w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                          <span>{item}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>

                {/* CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={activeService.link || "/services"}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-hover px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-primary-foreground shadow-xs hover:shadow-md transition-all"
                  >
                    <span>{activeService.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleScrollToProcess}
                    className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-primary fill-primary/15" />
                    <span>How It Works</span>
                  </button>
                </div>
              </div>

              {/* RIGHT: Genuine High-Resolution Photography with Curved Theme Edge */}
              <div className="md:col-span-5 relative min-h-[370px] lg:min-h-[410px] overflow-hidden bg-slate-100 group/media">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`cap-img-${safeIndex}`}
                    initial={isReduced ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={isReduced ? { opacity: 0 } : { opacity: 0 }}
                    transition={{ duration: isReduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                    src={resolveImageSrc(activeService)}
                    alt={activeService.imageAlt}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [activeService.id]: true,
                      }))
                    }
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover/media:scale-105"
                  />
                </AnimatePresence>

                {/* Signature Organic S-Curve White + Theme Accent Transition */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 90 420"
                  preserveAspectRatio="none"
                  className="pointer-events-none hidden md:block absolute inset-y-0 left-0 h-full w-16 lg:w-20 z-10 text-primary"
                >
                  <path
                    d="M0 0 L52 0 C18 115 80 285 40 420 L0 420 Z"
                    fill="#FFFFFF"
                  />
                  <path
                    d="M52 0 C18 115 80 285 40 420"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeOpacity="0.22"
                  />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom 4-Card Benefits Strip */}
        <motion.div
          initial={isReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: isReduced ? 0 : 0.4, delay: 0.08 }}
          className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          {incomingBenefits.map((benefit, idx) => {
            const BIcon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length] ?? Target;
            return (
              <div
                key={benefit.id}
                className="flex items-start gap-3 rounded-2xl bg-white/90 border border-slate-200/75 px-4 py-3.5 shadow-2xs"
              >
                <span className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <BIcon className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-slate-900 leading-snug">
                    {benefit.title}
                  </p>
                  <p className="text-xs text-slate-500 leading-snug mt-0.5">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Screen-reader & SEO index for all services */}
        <div className="sr-only">
          {services.map((s) => (
            <div key={s.id}>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
