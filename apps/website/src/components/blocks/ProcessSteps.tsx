"use client";

import React from "react";
import { motion } from "framer-motion";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  Zap,
  Target,
  Users,
  TrendingUp,
  Layers,
} from "lucide-react";
import Link from "next/link";
import {
  DEFAULT_PROCESS_HEADER,
  DEFAULT_PROCESS_STAGES,
  DEFAULT_PROCESS_OUTCOMES,
  type GrowthProcessStage,
} from "../../content/capabilities";
import { useReducedMotion } from "../motion/useReducedMotion";

interface ProcessStepInput {
  number?: string;
  phase?: string;
  title?: string;
  description?: string;
  desc?: string;
}

interface ProcessStepsContent {
  eyebrow?: string;
  sectionTitle?: string;
  title?: string;
  sectionSubtitle?: string;
  subtitle?: string;
  steps?: ProcessStepInput[];
  outcomes?: Array<{ id?: string; title?: string; description?: string }>;
  ctaText?: string;
  ctaLink?: string;
}

const OUTCOME_ICONS = [Target, Users, TrendingUp, Layers];

function PhaseIllustration({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 150 96" className="w-36 h-24 mx-auto drop-shadow-xs" fill="none" aria-hidden="true">
        <rect x="54" y="10" width="72" height="72" rx="12" fill="var(--nexora-secondary, #EFF6FF)" stroke="var(--nexora-primary, #2563EB)" strokeOpacity="0.3" strokeWidth="1.5" />
        <path d="M68 28h10m6 0h28M68 45h10m6 0h24M68 62h10m6 0h20" stroke="var(--nexora-primary, #2563EB)" strokeOpacity="0.7" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="48" cy="48" r="25" fill="#FFFFFF" stroke="var(--nexora-primary, #2563EB)" strokeWidth="4" />
        <rect x="36" y="49" width="5.5" height="11" rx="2" fill="var(--nexora-accent, #3B82F6)" fillOpacity="0.6" />
        <rect x="45" y="42" width="5.5" height="18" rx="2" fill="var(--nexora-accent, #3B82F6)" fillOpacity="0.85" />
        <rect x="54" y="36" width="5.5" height="24" rx="2" fill="var(--nexora-primary, #2563EB)" />
        <path d="M30 66l-12 12" stroke="var(--nexora-primary-hover, #1D4ED8)" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 150 96" className="w-36 h-24 mx-auto drop-shadow-xs" fill="none" aria-hidden="true">
        <rect x="20" y="14" width="104" height="66" rx="12" fill="#FFFFFF" stroke="var(--nexora-primary, #2563EB)" strokeOpacity="0.3" strokeWidth="1.5" />
        <rect x="20" y="14" width="104" height="15" rx="12" fill="var(--nexora-primary, #2563EB)" />
        <circle cx="31" cy="21.5" r="2" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="38" cy="21.5" r="2" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="45" cy="21.5" r="2" fill="#FFFFFF" fillOpacity="0.7" />
        <rect x="29" y="37" width="40" height="34" rx="7" fill="var(--nexora-secondary, #EFF6FF)" />
        <path d="M34 65l11-13 8 8 6-6 7 11H34z" fill="var(--nexora-primary, #2563EB)" />
        <path d="M77 41h34M77 50h28M77 59h22" stroke="var(--nexora-accent, #3B82F6)" strokeOpacity="0.55" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M108 56l17 8-7 3.5-3.5 7.5-6.5-19z" fill="var(--nexora-primary, #2563EB)" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 150 96" className="w-36 h-24 mx-auto drop-shadow-xs" fill="none" aria-hidden="true">
        <path d="M46 37l38-17v36L46 41v-4z" fill="var(--nexora-accent, #3B82F6)" />
        <rect x="36" y="34" width="12" height="14" rx="4" fill="var(--nexora-primary, #2563EB)" />
        <path d="M40 48l4 13h6l-3-13" fill="var(--nexora-primary-hover, #1D4ED8)" />
        <path d="M92 22l9-4M95 35l10 0M92 48l9 4" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="18" y="56" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        <text x="32" y="75" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2563EB">G</text>
        <rect x="61" y="60" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        <text x="75" y="78" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0284C7">∞</text>
        <rect x="104" y="54" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        <text x="118" y="72" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">in</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 150 96" className="w-36 h-24 mx-auto drop-shadow-md" fill="none" aria-hidden="true">
      <rect x="84" y="54" width="11" height="28" rx="3.5" fill="#FFFFFF" fillOpacity="0.35" />
      <rect x="100" y="41" width="11" height="41" rx="3.5" fill="#FFFFFF" fillOpacity="0.55" />
      <rect x="116" y="26" width="11" height="56" rx="3.5" fill="#FFFFFF" fillOpacity="0.85" />
      <g transform="rotate(28 64 44)">
        <path d="M64 12c11 13 13 28 9 43H55c-4-15-2-30 9-43z" fill="#FFFFFF" />
        <path d="M64 12c5.5 6.5 8.5 14 9.5 21.5h-19C55.5 26 58.5 18.5 64 12z" fill="var(--nexora-accent, #3B82F6)" fillOpacity="0.8" />
        <circle cx="64" cy="38" r="5.5" fill="#0F172A" />
        <path d="M55 46l-9 11 9-2.5M73 46l9 11-9-2.5" fill="var(--nexora-accent, #3B82F6)" />
        <path d="M60 55c1 8.5 4 15 4 15s3-6.5 4-15h-8z" fill="#FBBF24" />
      </g>
    </svg>
  );
}

export const ProcessSteps: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const content = (block.content || {}) as ProcessStepsContent;
  const isReduced = useReducedMotion();

  const eyebrow = content.eyebrow || DEFAULT_PROCESS_HEADER.eyebrow;
  const title =
    content.sectionTitle || content.title || DEFAULT_PROCESS_HEADER.title;
  const subtitle =
    content.sectionSubtitle ||
    content.subtitle ||
    DEFAULT_PROCESS_HEADER.subtitle;
  const ctaLink = content.ctaLink || "/free-audit";

  const stages: GrowthProcessStage[] =
    Array.isArray(content.steps) && content.steps.length > 0
      ? content.steps
          .filter((s) => s && (s.title || s.description || s.desc))
          .map((s, idx) => {
            const fallback =
              DEFAULT_PROCESS_STAGES[idx % DEFAULT_PROCESS_STAGES.length] ??
              DEFAULT_PROCESS_STAGES[0]!;
            return {
              number: s.number || s.phase || `Phase 0${idx + 1}`,
              title: s.title || fallback.title,
              description: s.description || s.desc || fallback.description,
            };
          })
      : DEFAULT_PROCESS_STAGES;

  const outcomes =
    Array.isArray(content.outcomes) && content.outcomes.length > 0
      ? content.outcomes
          .filter((o) => o && o.title)
          .map((o, i) => ({
            id: o.id || `outcome-${i}`,
            title: o.title || "",
            description: o.description || "",
          }))
      : DEFAULT_PROCESS_OUTCOMES;

  if (stages.length === 0) return null;

  const renderHeading = () => {
    const twoLineBreak = "That Multiplies Your Revenue";
    const highlight = "Your Revenue";
    if (title.includes(twoLineBreak)) {
      const line1 = title.replace(twoLineBreak, "").trim();
      return (
        <>
          {line1}
          <br className="hidden sm:block" /> That Multiplies{" "}
          <span className="relative inline-block text-primary">
            {highlight}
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
    if (title.includes(highlight)) {
      const prefix = title.replace(highlight, "");
      return (
        <>
          {prefix}
          <span className="relative inline-block text-primary">
            {highlight}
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
    return title;
  };

  return (
    <section
      id="growth-process"
      className="relative py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.02] text-slate-900 border-t border-slate-200/70 w-full overflow-x-clip"
    >
      {/* Theme-Tinted Ambient Shapes & Subtle Dot-Grid Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:grid grid-cols-4 gap-2 absolute top-28 left-12 opacity-35"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="w-1 h-1 rounded-full bg-primary/60" />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:grid grid-cols-5 gap-2 absolute top-14 right-14 opacity-35"
      >
        {Array.from({ length: 15 }).map((_, i) => (
          <span key={i} className="w-1 h-1 rounded-full bg-primary/60" />
        ))}
      </div>

      <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Centered Header */}
        <motion.div
          initial={isReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: isReduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center space-y-3 mb-5 sm:mb-7"
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
            <Zap className="w-3.5 h-3.5 text-primary fill-primary/20" />
            <span>{eyebrow}</span>
          </div>

          <h2 className="font-heading text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.14]">
            {renderHeading()}
          </h2>

          {subtitle && (
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </motion.div>

        {/* Connected Ascending Growth Curve (Desktop) */}
        <div className="hidden lg:block relative -mb-3 z-20 pointer-events-none text-primary" aria-hidden="true">
          <svg
            viewBox="0 0 1200 54"
            fill="none"
            className="w-full h-12 overflow-visible"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M 140 38 Q 290 16, 445 36 T 755 30 T 1055 16 L 1165 4"
              stroke="currentColor"
              strokeOpacity="0.85"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={isReduced ? false : { pathLength: 0, opacity: 0.4 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            />
            <path
              d="M 1152 2 L 1168 4 L 1160 17"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[
              { cx: 140, cy: 38 },
              { cx: 445, cy: 36 },
              { cx: 755, cy: 30 },
              { cx: 1055, cy: 16 },
            ].map((pt, i) => (
              <g key={i}>
                <circle cx={pt.cx} cy={pt.cy} r="9" fill="currentColor" fillOpacity="0.2" />
                <circle cx={pt.cx} cy={pt.cy} r="5" fill="currentColor" />
              </g>
            ))}
          </svg>
        </div>

        {/* 4-Phase Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-stretch">
          {stages.map((stage, idx) => {
            const isFeatured = idx === stages.length - 1;
            const phaseLabel = stage.number.toLowerCase().startsWith("phase")
              ? stage.number
              : `Phase ${stage.number}`;

            return (
              <motion.div
                key={stage.number + stage.title}
                initial={isReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: isReduced ? 0 : 0.42,
                  delay: isReduced ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 overflow-hidden ${
                  isFeatured
                    ? "bg-gradient-to-br from-slate-950 via-primary-hover to-primary text-white shadow-[0_24px_55px_-15px_rgba(15,23,42,0.38)] lg:-translate-y-2"
                    : "bg-white/95 border border-slate-200/80 text-slate-900 shadow-[0_18px_45px_-22px_rgba(15,23,42,0.12)] hover:shadow-lg hover:border-primary/35"
                }`}
              >
                <div className="space-y-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${
                      isFeatured
                        ? "bg-white/15 text-white border border-white/20"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {phaseLabel}
                  </span>

                  <div className="py-1 transition-transform duration-300 group-hover:scale-105">
                    <PhaseIllustration index={idx % 4} />
                  </div>

                  <div className="space-y-2">
                    <h3
                      className={`font-heading text-lg font-extrabold leading-snug tracking-tight ${
                        isFeatured ? "text-white" : "text-slate-950"
                      }`}
                    >
                      {stage.title}
                    </h3>
                    <p
                      className={`text-[13px] leading-relaxed ${
                        isFeatured ? "text-white/90" : "text-slate-600"
                      }`}
                    >
                      {stage.description}
                    </p>
                  </div>
                </div>

                <div className="pt-5 flex justify-end">
                  <Link
                    href={ctaLink}
                    aria-label={`Learn more about ${stage.title}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      isFeatured
                        ? "bg-white text-primary hover:bg-white/90"
                        : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Outcomes Strip */}
        <motion.div
          initial={isReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: isReduced ? 0 : 0.4, delay: 0.1 }}
          className="mt-5 sm:mt-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs px-4 py-3.5 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100"
        >
          {outcomes.map((outcome, idx) => {
            const OIcon = OUTCOME_ICONS[idx % OUTCOME_ICONS.length] ?? Target;
            return (
              <div
                key={outcome.id}
                className="flex items-center gap-3 py-2.5 sm:py-1 sm:px-4 first:sm:pl-0 last:sm:pr-0"
              >
                <span className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/15 text-primary flex items-center justify-center shrink-0">
                  <OIcon className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-slate-900 leading-snug">
                    {outcome.title}
                  </p>
                  <p className="text-xs text-slate-500 leading-snug">
                    {outcome.description}
                  </p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
