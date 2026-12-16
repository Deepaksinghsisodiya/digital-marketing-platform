"use client";

import React from "react";
import Link from "next/link";
import type { CmsBlock } from "../../lib/cms";
import { ArrowRight, TrendingUp, BarChart3, Target, CheckCircle2 } from "lucide-react";

export const CaseStudyShowcaseBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const title = (content?.title as string) || "Client Success Spotlight";
  const subtitle =
    (content?.subtitle as string) ||
    "Documented outcomes and performance delivery from published engagements.";

  const company = (content?.company as string)?.trim();
  const industry = (content?.industry as string)?.trim();
  const timeline = (content?.timeline as string)?.trim();
  const quote = (content?.quote as string)?.trim();
  const author = (content?.author as string)?.trim();
  const link = (content?.link as string)?.trim() || "/case-studies";

  interface ShowcaseMetric {
    label: string;
    before: string;
    after: string;
    change: string;
  }

  const rawMetrics = Array.isArray(content?.metrics)
    ? (content.metrics as ShowcaseMetric[]).filter(
        (m) => m && m.label && m.after,
      )
    : [];

  if (!company || rawMetrics.length === 0) {
    return null;
  }

  const icons = [TrendingUp, BarChart3, Target];

  return (
    <section className="py-6 sm:py-8 lg:py-10 bg-slate-950 text-white w-full relative overflow-hidden border-y border-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.14),transparent_60%)] pointer-events-none" />

      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-widest bg-primary/15 text-blue-300 border border-primary/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
            <span>Documented Performance</span>
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            {title}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed font-normal">
            {subtitle}
          </p>
        </div>

        {/* Big Showcase Card */}
        <div className="rounded-3xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-sm p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Row: Client Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-800">
            <div>
              {(industry || timeline) && (
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  {[industry, timeline].filter(Boolean).join(" • ")}
                </span>
              )}
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                {company}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 text-xs font-bold self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Published Case Study
            </span>
          </div>

          {/* Metrics 3-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 my-8">
            {rawMetrics.map((m, i) => {
              const Icon = icons[i % icons.length] ?? TrendingUp;
              return (
                <div
                  key={i}
                  className="p-5 sm:p-6 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-primary/50 transition-all duration-300 group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {m.label}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-primary/15 text-blue-400 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="flex items-end gap-3 mt-2">
                    {m.before && (
                      <>
                        <div>
                          <div className="text-[10px] text-slate-500 font-bold uppercase">Before</div>
                          <div className="text-sm font-bold text-slate-500 line-through font-mono">
                            {m.before}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-primary mb-1 shrink-0" />
                      </>
                    )}
                    <div>
                      <div className="text-[10px] text-blue-400 font-bold uppercase">After</div>
                      <div className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums">
                        {m.after}
                      </div>
                    </div>
                  </div>

                  {m.change && (
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <span>{m.change} measurable change</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quote & CTA */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pt-6 border-t border-slate-800">
            <div className="space-y-1 max-w-xl">
              {quote && (
                <p className="text-xs sm:text-sm text-slate-300 italic font-medium leading-relaxed">
                  &ldquo;{quote}&rdquo;
                </p>
              )}
              {author && (
                <p className="text-xs font-bold text-white">
                  — {author}, {company}
                </p>
              )}
            </div>

            <Link
              href={link}
              className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 hover:shadow-primary/40 transition-all shrink-0 cursor-pointer group"
            >
              <span>Explore All Case Studies</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
