"use client";

import React, { useRef, useState } from "react";
import type { CmsBlock } from "../../lib/cms";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Rocket,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Stagger, StaggerItem } from "../motion/Stagger";
import { ProgressLine } from "../motion/ProgressLine";

interface StepItem {
  number: string;
  title: string;
  timeline: string;
  description: string;
  deliverables: string[];
  outcome?: string;
  clientEffort?: string;
  shortLabel?: string;
}

interface ProcessStepsContent {
  sectionTitle?: string;
  sectionSubtitle?: string;
  steps?: StepItem[];
  ctaText?: string;
  ctaLink?: string;
}

const DEFAULT_OUTCOMES = [
  "Stop 25–35% Ad Waste",
  "2x–3x Higher Page CVR",
  "Live Revenue Attribution",
  "Compounding ROAS",
];

const DEFAULT_EFFORTS = [
  "Your Effort: 45-min Kickoff",
  "Your Effort: Creative Approval Only",
  "Your Effort: 15-min Weekly Sync",
  "Your Effort: Executive Review Only",
];

const DEFAULT_SHORT_LABELS = ["Audit", "Build", "Launch", "Scale"];

export const ProcessSteps: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const content = (block.content || {}) as ProcessStepsContent;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const title =
    content.sectionTitle || "The 4-Phase Growth Framework That Multiplies Your Revenue";
  const subtitle =
    content.sectionSubtitle ||
    "A systematic, battle-tested execution process designed to turn unpredictable marketing spend into a predictable customer acquisition machine.";

  const defaultSteps: StepItem[] = [
    {
      number: "01",
      shortLabel: "Audit",
      title: "Deep-Funnel Audit & Leakage Teardown",
      timeline: "Days 1–7",
      outcome: "Stop 25–35% Ad Waste",
      clientEffort: "Your Effort: 45-min Kickoff",
      description:
        "We audit your historical ad accounts, landing page drop-offs, tracking gaps, and competitor positioning to reduce immediate budget waste.",
      deliverables: [
        "Full ad spend leakage teardown",
        "Competitor creative intelligence brief",
        "High-intent keyword opportunities list",
      ],
    },
    {
      number: "02",
      shortLabel: "Build",
      title: "High-Converting Creatives & Landing Pages",
      timeline: "Days 8–14",
      outcome: "2x–3x Higher Page CVR",
      clientEffort: "Your Effort: Creative Approval Only",
      description:
        "Our creative and development teams craft high-converting video and image ad variants, write clear sales copy, and deploy fast-loading landing pages.",
      deliverables: [
        "Multi-variant landing page deployment",
        "Performance Meta & Google ad creatives",
        "Automated WhatsApp & email lead routing",
      ],
    },
    {
      number: "03",
      shortLabel: "Launch",
      title: "Omnichannel Media Launch & Scaling",
      timeline: "Days 15–45",
      outcome: "Live Revenue Attribution",
      clientEffort: "Your Effort: 15-min Weekly Sync",
      description:
        "We deploy targeted paid media across Google, Meta, and LinkedIn with disciplined budget rebalancing toward top-performing campaigns.",
      deliverables: [
        "Targeted multi-channel ad campaign rollout",
        "Live transparent revenue reporting dashboard",
        "Weekly performance sprint reviews",
      ],
    },
    {
      number: "04",
      shortLabel: "Scale",
      title: "Continuous CRO & Market Dominance",
      timeline: "Ongoing",
      outcome: "Compounding ROAS",
      clientEffort: "Your Effort: Executive Review Only",
      description:
        "Double down on verified high-ROI audiences, launch automated retention drips, and institutionalize conversion rate optimizations that compound monthly.",
      deliverables: [
        "Continuous multivariate A/B testing",
        "LTV & repeat buyer email automation",
        "Quarterly executive growth strategy roadmap",
      ],
    },
  ];

  const steps = content.steps && content.steps.length > 0 ? content.steps : defaultSteps;

  const stepIcons: React.ComponentType<{ className?: string }>[] = [
    Compass,
    Layers,
    Rocket,
    TrendingUp,
  ];

  const handleJumpToStep = (idx: number) => {
    setActiveIndex(idx);
    const target = stepRefs.current[idx];
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-slate-50/70 border-t border-slate-200/80 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Header + CTA (Attio / Framer Style) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] sm:text-xs font-bold uppercase tracking-widest">
              <span>Proven Execution Process</span>
            </div>

            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-950 tracking-tight leading-[1.2]">
              {title}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {subtitle}
            </p>

            {/* Clickable Phase Navigator Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
              {steps.map((step, idx) => {
                const isActive = activeIndex === idx;
                const shortLabel =
                  step.shortLabel || DEFAULT_SHORT_LABELS[idx] || step.title.split(" ")[0];
                return (
                  <button
                    key={step.number || idx}
                    type="button"
                    onClick={() => handleJumpToStep(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-xs shadow-primary/25"
                        : "bg-white text-slate-700 border-slate-200/90 hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    <span className="font-bold opacity-85">{step.number}</span>
                    <span>{shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 space-y-2.5">
              <Link
                href={content.ctaLink || "/contact"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm shadow-sm shadow-primary/20 transition-all group"
              >
                <span>{content.ctaText || "Initiate Discovery Sprint"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>

              {/* Zero-Risk / Friction-Free Micro-Trust Strip */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-[11px] font-medium text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                  100% Client-Owned Ad Accounts
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  &bull;
                </span>
                <span>No Long-Term Lock-In</span>
                <span className="text-slate-300" aria-hidden="true">
                  &bull;
                </span>
                <span>~30 Min/Week Effort</span>
              </div>
            </div>

            {/* Quick Milestone Summary Strip */}
            <div className="pt-5 border-t border-slate-200/80 grid grid-cols-3 gap-3 text-left max-w-md mx-auto lg:mx-0">
              {[
                { k: "7 Days", v: "Deep Audit" },
                { k: "14 Days", v: "Live Launch" },
                { k: "Weekly", v: "ROI Sprints" },
              ].map((m) => (
                <div key={m.k} className="rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
                  <div className="font-heading text-sm font-bold text-primary">{m.k}</div>
                  <div className="text-[11px] font-medium text-slate-600">{m.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Vertical 4-Row Timeline */}
          <div className="lg:col-span-7 relative pl-8 sm:pl-10">
            {/* Scroll-Linked Vertical Timeline Track */}
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-3.5 top-6 bottom-6 w-0.5"
            >
              <ProgressLine orientation="vertical" className="w-0.5 h-full" />
            </div>

            <Stagger staggerMs={90} className="space-y-5">
              {steps.map((step, idx) => {
                const Icon = stepIcons[idx % stepIcons.length] ?? Compass;
                const isActive = activeIndex === idx;
                const outcome = step.outcome || DEFAULT_OUTCOMES[idx % DEFAULT_OUTCOMES.length];
                const clientEffort =
                  step.clientEffort || DEFAULT_EFFORTS[idx % DEFAULT_EFFORTS.length];

                return (
                  <StaggerItem key={step.number || idx} index={idx}>
                    <div
                      ref={(el) => {
                        stepRefs.current[idx] = el;
                      }}
                      onClick={() => setActiveIndex(idx)}
                      className="relative group cursor-pointer"
                    >
                      {/* Interactive Timeline Node */}
                      <div
                        className={`absolute -left-8 sm:-left-10 top-6 w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center shadow-xs transition-all duration-200 z-10 ${
                          isActive
                            ? "bg-primary border-primary text-primary-foreground scale-110"
                            : "bg-white border-primary/40 text-primary group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110"
                        }`}
                      >
                        <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </div>

                      {/* Wide Phase Card */}
                      <div
                        className={`rounded-2xl bg-white border p-5 sm:p-7 transition-all duration-300 space-y-4 ${
                          isActive
                            ? "border-primary/50 shadow-xl shadow-primary/[0.07]"
                            : "border-slate-200/90 hover:border-primary/40 shadow-xs hover:shadow-xl hover:shadow-primary/[0.06]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-primary uppercase tracking-wider">
                            Phase {step.number} &bull; {step.timeline}
                          </span>

                          {/* Business Outcome Badge */}
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[11px] font-bold">
                            {outcome}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-heading text-lg sm:text-xl font-bold text-slate-950 tracking-tight group-hover:text-primary transition-colors">
                            {step.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {step.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="flex flex-wrap gap-2">
                            {step.deliverables.map((deliv, dIdx) => (
                              <span
                                key={dIdx}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-1.5 text-xs font-medium text-slate-700"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                                <span>{deliv}</span>
                              </span>
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 pt-1">
                            <Clock className="w-3.5 h-3.5 text-primary/70 shrink-0" />
                            <span>{clientEffort}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  );
};
