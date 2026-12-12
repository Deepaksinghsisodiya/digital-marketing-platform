"use client";

import React, { useState } from "react";
import type { CmsBlock } from "../../lib/cms";
import {
  Search,
  Lightbulb,
  Rocket,
  BarChart3,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

interface TimelineStep {
  id: string;
  phase: string;
  title: string;
  duration?: string;
  description?: string;
  deliverables: string[];
  icon: LucideIcon;
}

const ICONS: Record<string, LucideIcon> = {
  search: Search,
  audit: Search,
  discovery: Search,
  lightbulb: Lightbulb,
  strategy: Lightbulb,
  rocket: Rocket,
  execution: Rocket,
  chart: BarChart3,
  "bar-chart": BarChart3,
  analytics: BarChart3,
  optimization: BarChart3,
};

function resolveIcon(name: unknown): LucideIcon {
  if (typeof name !== "string") return Search;
  return ICONS[name.toLowerCase()] || Search;
}

function parseSteps(content: Record<string, unknown> | undefined): TimelineStep[] {
  const raw = Array.isArray(content?.steps)
    ? (content.steps as Array<Record<string, unknown>>)
    : [];

  return raw
    .filter((step) => step && step.enabled !== false && step.title)
    .map((step, index) => ({
      id: String(step.id || `step-${index + 1}`),
      phase: String(step.phase || String(index + 1).padStart(2, "0")),
      title: String(step.title),
      duration: step.duration ? String(step.duration) : undefined,
      description: step.description
        ? String(step.description)
        : step.desc
          ? String(step.desc)
          : undefined,
      deliverables: Array.isArray(step.deliverables)
        ? step.deliverables.map(String).filter(Boolean)
        : [],
      icon: resolveIcon(step.icon),
    }));
}

export const ProcessTimelineBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const [activeStep, setActiveStep] = useState(0);
  const steps = parseSteps(content);
  const title = content?.title as string | undefined;
  const subtitle = content?.subtitle as string | undefined;

  if (steps.length === 0) {
    return null;
  }

  const safeActiveStep = Math.min(activeStep, steps.length - 1);
  const active = steps[safeActiveStep];
  const progress =
    steps.length > 1 ? (safeActiveStep / (steps.length - 1)) * 76 : 0;

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-surface/50 text-foreground w-full relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-14">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
              Execution Methodology
            </span>
            {title && (
              <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                {subtitle}
              </p>
            )}
          </div>
        )}

        <div className="hidden lg:block mb-8">
          <div className="grid grid-cols-4 gap-4 relative">
            <div className="absolute top-7 left-[12%] right-[12%] h-1 bg-slate-200 rounded-full z-0" />
            <div
              className="absolute top-7 left-[12%] h-1 bg-primary rounded-full z-0 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />

            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === safeActiveStep;
              const isPast = idx < safeActiveStep;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-current={isActive ? "step" : undefined}
                  className="flex flex-col items-center text-center group cursor-pointer relative z-10 focus:outline-hidden"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md ${
                      isActive
                        ? "bg-primary text-primary-foreground scale-110 shadow-primary/30 ring-4 ring-primary/20"
                        : isPast
                          ? "bg-primary/20 text-primary border border-primary/40"
                          : "bg-white text-slate-400 border border-slate-200 hover:border-primary/40"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  {step.duration && (
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary mt-3">
                      {step.duration}
                    </span>
                  )}
                  <span
                    className={`text-sm font-bold mt-1 transition-colors ${
                      isActive ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"
                    }`}
                  >
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="rounded-2xl border border-slate-200 bg-card p-8 shadow-xs relative overflow-hidden">
            <div className="grid grid-cols-12 gap-8 items-center">
              <div className="col-span-7 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Phase {active.phase}
                  {active.duration ? ` • ${active.duration}` : ""}
                </span>
                <h3 className="font-heading text-2xl font-bold text-slate-900">
                  {active.title}
                </h3>
                {active.description && (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {active.description}
                  </p>
                )}
              </div>

              {active.deliverables.length > 0 && (
                <div className="col-span-5 bg-surface rounded-2xl p-5 border border-slate-200/80 space-y-2.5">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Core Deliverables
                  </span>
                  <ul className="space-y-2">
                    {active.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:hidden space-y-3.5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="p-5 rounded-2xl bg-card border border-slate-200/90 shadow-2xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary block">
                      {step.phase}
                      {step.duration ? ` • ${step.duration}` : ""}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{step.title}</h4>
                  </div>
                </div>
                {step.description && (
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {step.description}
                  </p>
                )}
                {step.deliverables.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {step.deliverables.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md"
                      >
                        <CheckCircle2 className="w-3 h-3 text-primary" />
                        <span>{d}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
