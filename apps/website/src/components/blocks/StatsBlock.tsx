import React from "react";
import type { CmsBlock } from "../../lib/cms";
import { TrendingUp, ShieldCheck, DollarSign, Clock, ArrowUpRight } from "lucide-react";
import { CountUp } from "../motion/CountUp";
import { Stagger, StaggerItem } from "../motion/Stagger";

interface MetricItem {
  value: string;
  label: string;
  change?: string;
}

const STAT_METADATA = [
  {
    icon: TrendingUp,
    accentLine: "from-primary to-accent",
    dot: "bg-primary",
    iconBg: "bg-primary/10 text-primary border-primary/20 group-hover:bg-primary group-hover:text-primary-foreground",
    hoverBorder: "hover:border-primary/40",
    hoverGlow: "bg-primary/5 group-hover:bg-primary/10",
    hoverText: "group-hover:text-primary",
  },
  {
    icon: DollarSign,
    accentLine: "from-accent to-primary",
    dot: "bg-accent",
    iconBg: "bg-accent/10 text-accent border-accent/20 group-hover:bg-accent group-hover:text-accent-foreground",
    hoverBorder: "hover:border-accent/40",
    hoverGlow: "bg-accent/5 group-hover:bg-accent/10",
    hoverText: "group-hover:text-accent",
  },
  {
    icon: ShieldCheck,
    accentLine: "from-primary to-accent",
    dot: "bg-primary",
    iconBg: "bg-primary/10 text-primary border-primary/20 group-hover:bg-primary group-hover:text-primary-foreground",
    hoverBorder: "hover:border-primary/40",
    hoverGlow: "bg-primary/5 group-hover:bg-primary/10",
    hoverText: "group-hover:text-primary",
  },
  {
    icon: Clock,
    accentLine: "from-accent to-primary",
    dot: "bg-accent",
    iconBg: "bg-accent/10 text-accent border-accent/20 group-hover:bg-accent group-hover:text-accent-foreground",
    hoverBorder: "hover:border-accent/40",
    hoverGlow: "bg-accent/5 group-hover:bg-accent/10",
    hoverText: "group-hover:text-accent",
  },
];

export const StatsBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const metrics = Array.isArray(content?.metrics)
    ? (content.metrics as MetricItem[]).filter((m) => m && m.value && m.label)
    : [];

  if (metrics.length === 0) {
    return null;
  }

  return (
    <section className="py-8 sm:py-12 md:py-14 lg:py-16 bg-gradient-to-b from-background via-surface to-background border-y border-slate-200/80 text-slate-900 w-full relative overflow-hidden">
      {/* Subtle background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[280px] bg-primary/5 blur-[100px] pointer-events-none rounded-full" />

      {/* Unified max-w-[1270px] container with exact navbar padding (px-4 sm:px-6 lg:px-8) */}
      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* 100% Pure Responsive CSS Grid:
            - Mobile (< 640px): 1 clean full-width column (grid-cols-1) with comfortable padding and zero collision
            - Tablet (640px - 1023px): 2 balanced columns (sm:grid-cols-2)
            - Laptop / Desktop (1024px+): 4 columns side by side (lg:grid-cols-4)
            All cards have equal height (h-full), distinct accent lines, and proportional padding.
        */}
        <Stagger staggerMs={90} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full">
          {metrics.map((m, idx) => {
            const meta = STAT_METADATA[idx % STAT_METADATA.length] ?? STAT_METADATA[0]!;
            const Icon = meta.icon;

            return (
              <StaggerItem key={idx} index={idx} className="h-full">
                <div
                  className={`w-full h-full rounded-2xl bg-white border border-slate-200/90 ${meta.hoverBorder} p-6 sm:p-7 shadow-xs hover:shadow-xl hover:shadow-primary/[0.06] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden`}
                >
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${meta.accentLine} opacity-85 group-hover:opacity-100 transition-opacity`} />

                  <div>
                    {/* Top: Status pill + Icon */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot} shrink-0`} />
                        <span className="truncate max-w-[140px] sm:max-w-none">
                          {m.change || "Growth Metric"}
                        </span>
                      </span>
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-300 shrink-0 ${meta.iconBg}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Value with CountUp Animation */}
                    <div className={`text-3xl sm:text-4xl font-black tracking-tight tabular-nums text-slate-900 ${meta.hoverText} transition-colors my-1 leading-none`}>
                      <CountUp value={m.value} />
                    </div>
                  </div>

                  {/* Bottom label + arrow */}
                  <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug line-clamp-2">
                      {m.label}
                    </div>
                    <ArrowUpRight className={`w-4 h-4 text-slate-400 ${meta.hoverText} group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0`} />
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
};
