import React from "react";
import Link from "next/link";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Crown,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

export const CtaBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const headline =
    (content.headline as string) ||
    "Ready to Accelerate Your Enterprise Pipeline?";
  const buttonText =
    (content.buttonText as string) || "Schedule Free Growth Diagnostic";
  const buttonLink = (content.buttonLink as string) || "/contact";

  const renderHeadline = () => {
    const words = headline.trim().split(/\s+/);
    if (words.length <= 2) return headline;
    const prefix = words.slice(0, -2).join(" ");
    const highlight = words.slice(-2).join(" ");
    return (
      <>
        {prefix}{" "}
        <span className="relative inline-block text-primary">
          {highlight}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 12"
            fill="none"
            className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/55 pointer-events-none"
            preserveAspectRatio="none"
          >
            <path
              d="M2 8.5C68 2.5 178 2 258 8"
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
    <section className="relative py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.05] text-slate-900 border-t border-slate-200/70 w-full overflow-hidden">
      {/* Dynamic Theme-Tinted Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Headline + 3 Pillars + 90-Day Roadmap Visual */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-white text-primary border border-primary/20 shadow-2xs">
              <Target className="w-3.5 h-3.5 text-primary" />
              <span>Zero-Obligation Growth Assessment</span>
            </div>

            <h2 className="font-heading text-2xl xs:text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.025em] text-slate-950 leading-[1.14]">
              {renderHeadline()}
            </h2>

            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-normal max-w-2xl">
              Book an executive growth diagnostic with our senior performance
              marketing directors. We analyze your acquisition funnel, ad spend
              efficiency, attribution models, and present a custom 90-day ROI
              roadmap.
            </p>

            {/* 3 Pillars + 90-Day Roadmap Visual */}
            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
              <div className="space-y-4 flex-1 min-w-0">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-950">
                      Ad Spend &amp; Funnel Efficiency Audit
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Identify budget leakage and verify true customer acquisition cost across channels.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-950">
                      Custom 90-Day Scaling Blueprint
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Target ROAS projections, recommended media mix, and conversion optimization plan.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-950">
                      Direct Senior Strategist Diagnostic
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      1-on-1 strategy session with senior growth directors focused on actionable insights.
                    </p>
                  </div>
                </div>
              </div>

              {/* Theme-Colored 90-Day ROI Roadmap Visual */}
              <div className="hidden md:flex flex-col items-center shrink-0 pb-1">
                <svg
                  viewBox="0 0 160 135"
                  className="w-40 h-32 drop-shadow-xs"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="84" cy="76" r="46" fill="var(--nexora-secondary, #EFF6FF)" fillOpacity="0.8" />
                  <rect x="38" y="88" width="14" height="24" rx="4" fill="var(--nexora-accent, #3B82F6)" fillOpacity="0.45" />
                  <rect x="60" y="74" width="14" height="38" rx="4" fill="var(--nexora-accent, #3B82F6)" fillOpacity="0.7" />
                  <rect x="82" y="58" width="14" height="54" rx="4" fill="var(--nexora-primary, #2563EB)" />
                  <path
                    d="M32 108 Q 74 96 114 58"
                    stroke="var(--nexora-primary, #2563EB)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M104 56 L117 55 L114 68"
                    stroke="var(--nexora-primary, #2563EB)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <g transform="rotate(28 112 30)">
                    <path d="M112 8c8 10 9 20 6 31h-12c-3-11-2-21 6-31z" fill="#FFFFFF" stroke="var(--nexora-primary, #2563EB)" strokeWidth="2" />
                    <circle cx="112" cy="25" r="4" fill="var(--nexora-primary, #2563EB)" />
                    <path d="M106 32l-6 7 6-1.5M118 32l6 7-6-1.5" fill="var(--nexora-accent, #3B82F6)" />
                  </g>
                </svg>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 shadow-xs text-[11px] font-bold text-slate-800 -mt-2">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  <span>90-Day ROI Roadmap</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated White Action Card with Curved Theme Header */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-slate-200/85 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] overflow-hidden relative">
              {/* Curved Theme Accent Header */}
              <div className="h-8 bg-gradient-to-r from-slate-950 via-primary-hover to-primary relative">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 24"
                  preserveAspectRatio="none"
                  className="absolute bottom-0 inset-x-0 w-full h-5"
                >
                  <path d="M0 24 Q 200 0 400 24 L400 24 L0 24 Z" fill="#FFFFFF" />
                </svg>
              </div>

              <div className="p-6 sm:p-7 pt-3 space-y-4 text-center">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-full shadow-2xs">
                    <Crown className="w-3.5 h-3.5 text-primary" />
                    <span>Complimentary Executive Diagnostic</span>
                  </span>
                  <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                    Request a Growth Diagnostic
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-sm mx-auto">
                    Receive a tailored review of your acquisition channels, landing pages, and tracking setup.
                  </p>
                </div>

                {/* Live Slot Indicator Pill */}
                <div className="rounded-full bg-primary/[0.07] border border-primary/15 px-3.5 py-1.5 inline-flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-slate-700">
                  <Zap className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>Only 2 Onboarding Slots Left This Month</span>
                  <span className="text-slate-300">|</span>
                  <span className="font-bold text-primary">Custom &amp; Retainer Plans</span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={buttonLink}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover px-6 py-3.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-lg transition-all group cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span>{buttonText}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/case-studies"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-primary/35 px-6 py-3 text-xs sm:text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-primary shrink-0" />
                    <span>Explore Audited Case Studies</span>
                  </Link>
                </div>

                {/* Trust Badges */}
                <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5 text-left text-[11.5px] text-slate-600 font-medium">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                    100% Confidential
                  </span>
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary shrink-0" />
                    Actionable Roadmap
                  </span>
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-primary shrink-0" />
                    NDA Available
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    Zero Sales Pressure
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
