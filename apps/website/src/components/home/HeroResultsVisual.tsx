"use client";

import React, { useId, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  BarChart2,
} from "lucide-react";
import { useReducedMotion } from "../motion/useReducedMotion";

export interface HeroMetricConfig {
  metricTitle?: string;
  metricBadge?: string;
  metricLabel?: string;
  metricValue?: string;
  metricDelta?: string;
  metricSubtitle?: string;
  metricFooterNote?: string;
  stat1Label?: string;
  stat1Value?: string;
  stat1Sub?: string;
  stat2Label?: string;
  stat2Value?: string;
  stat2Sub?: string;
}

interface HeroResultsVisualProps extends HeroMetricConfig {
  imageUrl?: string;
  imageAlt?: string;
  slideIndex?: number;
}

export const HeroResultsVisual: React.FC<HeroResultsVisualProps> = ({
  imageUrl,
  imageAlt,
  slideIndex = 0,
  metricTitle,
  metricBadge,
  metricLabel,
  metricValue,
  metricDelta,
  metricSubtitle,
  metricFooterNote,
  stat1Label,
  stat1Value,
  stat1Sub,
  stat2Label,
  stat2Value,
  stat2Sub,
}) => {
  const [imgError, setImgError] = useState(false);
  const isReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const areaGradId = `hero-area-grad-${uid}`;
  const lineGradId = `hero-line-grad-${uid}`;

  const hasValidImage =
    Boolean(imageUrl) && !imageUrl?.startsWith("blob:") && !imgError;
  const hasStats = Boolean(stat1Value?.trim() || stat2Value?.trim());
  const hasMetrics = Boolean(
    metricValue?.trim() || metricTitle?.trim() || hasStats,
  );

  if (!hasValidImage && !hasMetrics) {
    return null;
  }

  const stat1Down = Boolean(stat1Value?.trim().startsWith("-"));

  return (
    <motion.div
      key={`bento-${slideIndex}-${metricValue || "visual"}`}
      initial={isReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={isReduced ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-lg sm:max-w-xl mx-auto"
    >
      {/* Animated Ambient Theme Glow */}
      {isReduced ? (
        <>
          <div
            aria-hidden="true"
            className="absolute -top-8 -right-8 w-64 h-64 bg-primary/15 rounded-full blur-3xl pointer-events-none opacity-60"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-8 -left-8 w-64 h-64 bg-accent/15 rounded-full blur-3xl pointer-events-none opacity-50"
          />
        </>
      ) : (
        <>
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.85, 0.5] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-8 -right-8 w-64 h-64 bg-primary/15 rounded-full blur-3xl pointer-events-none"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.75, 0.4] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-8 -left-8 w-64 h-64 bg-accent/15 rounded-full blur-3xl pointer-events-none"
          />
        </>
      )}

      {/* High-Contrast Dark Bento Showcase Card (100% Admin/DB Driven) */}
      <motion.div
        whileHover={isReduced ? undefined : { y: -3 }}
        transition={isReduced ? { duration: 0 } : { duration: 0.25 }}
        className="relative rounded-2xl bg-slate-950 border border-slate-800/90 ring-1 ring-white/10 shadow-[0_32px_80px_-15px_rgba(15,23,42,0.38)] text-white overflow-hidden"
      >
        {/* Pure SaaS Telemetry Header (Stripe / Ramp Style — no stock photo clutter when metrics are present) */}
        {hasMetrics ? (
          <div className="relative px-5 sm:px-6 pt-5 pb-4 bg-gradient-to-b from-white/[0.04] to-transparent border-b border-slate-800/80 space-y-4">
            {/* Subtle Architectural Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] [background-size:24px_24px]"
            />

            {/* Top Window Bar */}
            {(metricTitle || metricBadge) && (
              <div className="relative z-10 flex items-center justify-between gap-2">
                {metricTitle ? (
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                    <BarChart2 className="w-3.5 h-3.5 text-primary" />
                    <span>{metricTitle}</span>
                  </div>
                ) : (
                  <span />
                )}
                {metricBadge && (
                  <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/20 border border-primary/35 text-[10px] font-bold text-white">
                    <span>{metricBadge}</span>
                  </div>
                )}
              </div>
            )}

            {/* Primary Metric Display */}
            {(metricLabel || metricValue) && (
              <div className="relative z-10 flex items-end justify-between gap-3 pt-1">
                <div>
                  {metricLabel && (
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      {metricLabel}
                    </span>
                  )}
                  {metricValue && (
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <motion.span
                        initial={isReduced ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={isReduced ? { duration: 0 } : { duration: 0.4, delay: 0.1 }}
                        className="text-3xl sm:text-4xl font-bold text-white font-heading tracking-tight tabular-nums"
                      >
                        {metricValue}
                      </motion.span>
                      {metricDelta && (
                        <span className="inline-flex items-center text-[11px] font-bold text-white bg-primary/20 px-2 py-0.5 rounded-full border border-primary/30">
                          <ArrowUpRight className="w-3 h-3 mr-0.5 text-primary" />
                          {metricDelta}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="relative w-full h-64 sm:h-72 overflow-hidden bg-gradient-to-br from-slate-900 via-primary/80 to-slate-900 border-b border-slate-800/80">
            {hasValidImage ? (
              <motion.img
                initial={isReduced ? false : { scale: 1.06 }}
                animate={{ scale: 1 }}
                transition={isReduced ? { duration: 0 } : { duration: 0.9, ease: "easeOut" }}
                src={imageUrl}
                alt={imageAlt || metricTitle || "Hero showcase"}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center opacity-85"
              />
            ) : (
              <div className="w-full h-full bg-[radial-gradient(circle_at_30%_30%,rgb(var(--nexora-primary-rgb)/0.28),transparent_60%),radial-gradient(circle_at_80%_70%,rgb(var(--nexora-accent-rgb)/0.2),transparent_55%)]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          </div>
        )}

        {/* Lower Analytics & Outcome Body */}
        {hasMetrics && (
          <div className="p-5 sm:p-6 lg:p-7 space-y-4 sm:space-y-5">
            {/* Animated SVG Conversion Curve */}
            <div className="h-16 w-full relative">
              <svg
                viewBox="0 0 400 60"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--nexora-primary)" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="var(--nexora-primary)" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id={lineGradId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--nexora-primary)" />
                    <stop offset="65%" stopColor="var(--nexora-accent)" />
                    <stop offset="100%" stopColor="var(--nexora-accent)" />
                  </linearGradient>
                </defs>
                {/* Subtle Dashboard Gridlines */}
                <line x1="0" y1="15" x2="400" y2="15" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
                <line x1="0" y1="35" x2="400" y2="35" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
                <line x1="0" y1="55" x2="400" y2="55" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
                <motion.path
                  d="M 0 50 Q 100 40, 180 28 T 320 15 T 400 5"
                  fill="none"
                  stroke={`url(#${lineGradId})`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={isReduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={isReduced ? { duration: 0 } : { duration: 1.1, ease: "easeOut" }}
                />
                <motion.path
                  d="M 0 50 Q 100 40, 180 28 T 320 15 T 400 5 L 400 60 L 0 60 Z"
                  fill={`url(#${areaGradId})`}
                  initial={isReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={isReduced ? { duration: 0 } : { duration: 0.8, delay: 0.35 }}
                />
                <motion.circle
                  cx="180"
                  cy="28"
                  r="3.5"
                  fill="var(--nexora-primary)"
                  initial={isReduced ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={isReduced ? { duration: 0 } : { delay: 0.6 }}
                />
                <motion.circle
                  cx="400"
                  cy="5"
                  r="4"
                  fill="var(--nexora-accent)"
                  initial={isReduced ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={isReduced ? { duration: 0 } : { delay: 0.9 }}
                />
              </svg>
            </div>

            {/* 2-Column Outcome Cards (Only rendered when provided by Admin) */}
            {hasStats && (
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3">
                {stat1Value && (
                  <motion.div
                    initial={isReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={isReduced ? { duration: 0 } : { duration: 0.35, delay: 0.2 }}
                    className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-0.5 hover:border-primary/40 transition-colors"
                  >
                    {stat1Label && (
                      <span className="text-[10.5px] text-slate-400 block font-medium">
                        {stat1Label}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <span className="text-base sm:text-lg font-bold text-white font-heading tabular-nums">
                        {stat1Value}
                      </span>
                      {stat1Down ? (
                        <ArrowDownRight className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    {stat1Sub && (
                      <span className="text-[10px] text-slate-400 block truncate">
                        {stat1Sub}
                      </span>
                    )}
                  </motion.div>
                )}

                {stat2Value && (
                  <motion.div
                    initial={isReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={isReduced ? { duration: 0 } : { duration: 0.35, delay: 0.3 }}
                    className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-0.5 hover:border-primary/40 transition-colors"
                  >
                    {stat2Label && (
                      <span className="text-[10.5px] text-slate-400 block font-medium">
                        {stat2Label}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <span className="text-base sm:text-lg font-bold text-white font-heading tabular-nums">
                        {stat2Value}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-primary" />
                    </div>
                    {stat2Sub && (
                      <span className="text-[10px] text-slate-400 block truncate">
                        {stat2Sub}
                      </span>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            {/* Bottom Trust Line (Only rendered when provided by Admin) */}
            {(metricSubtitle || metricFooterNote) && (
              <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400 border-t border-slate-800/80">
                {metricSubtitle ? (
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    <span>{metricSubtitle}</span>
                  </div>
                ) : (
                  <span />
                )}
                {metricFooterNote && (
                  <span className="text-slate-400 font-mono text-[10px]">
                    {metricFooterNote}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
