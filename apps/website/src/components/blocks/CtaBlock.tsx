import React from "react";
import Link from "next/link";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Clock,
  Layers,
} from "lucide-react";

export const CtaBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const headline =
    (content.headline as string) ||
    "Ready to Scale Revenue with Predictable Marketing ROI?";
  const buttonText =
    (content.buttonText as string) || "Schedule Executive Diagnostic";
  const buttonLink = (content.buttonLink as string) || "/contact";

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full relative">
      {/* Clean Light-Editorial Split Card (Stripe / Linear Style) */}
      <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-primary/[0.04] text-slate-900 p-6 sm:p-10 lg:p-12 xl:p-14 overflow-hidden shadow-xs">
        {/* Subtle Architectural Dot-Grid Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-35"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
          {/* Left Column: Value Proposition & Borderless Checklist (Span 7) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
              <span>Zero-Obligation Growth Assessment</span>
            </div>

            <h2 className="font-heading text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 leading-[1.16]">
              {headline}
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl">
              Book an executive growth diagnostic with our senior performance
              marketing directors. We analyze your customer acquisition funnel,
              ad spend efficiency, attribution models, and present a custom
              90-day ROI roadmap.
            </p>

            {/* 3 Clean Borderless Deliverable Rows */}
            <div className="pt-2 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-950">
                    Ad Spend &amp; Funnel Efficiency Audit
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Identify budget leakage and verify true customer acquisition cost across channels.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-950">
                    Custom 90-Day Scaling Blueprint
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Target ROAS projections, recommended media mix, and conversion optimization plan.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-950">
                    Direct Senior Strategist Diagnostic
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    1-on-1 strategy session with senior growth directors focused on actionable insights.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated Pure White Action Card (Span 5) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-xl shadow-slate-900/[0.06] space-y-5 text-center relative overflow-hidden">
              {/* Top Primary Accent Bar */}
              <div className="absolute top-0 inset-x-0 h-1 bg-primary" />

              <div className="space-y-2.5 pt-1">
                <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-full">
                  Complimentary Executive Diagnostic
                </span>
                <h3 className="font-heading text-lg sm:text-xl font-bold text-slate-950">
                  Request a Growth Diagnostic
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Receive a tailored review of your acquisition channels, landing pages, and tracking setup.
                </p>

                {/* High-Contrast Live Slot Badge */}
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span>2 Onboarding Slots Left This Month &bull; Custom &amp; Retainer Plans</span>
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link
                  href={buttonLink}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary-hover px-6 py-3.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 hover:shadow-md transition-all group cursor-pointer"
                >
                  <span>{buttonText}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/case-studies"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200/90 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 px-6 py-3 text-xs sm:text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <span>Explore Audited Case Studies</span>
                </Link>
              </div>

              {/* Clean Trust Badges */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5 text-left text-[11px] text-slate-600 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  100% Confidential
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  Actionable Roadmap
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                  NDA Available
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  Zero Sales Pressure
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
