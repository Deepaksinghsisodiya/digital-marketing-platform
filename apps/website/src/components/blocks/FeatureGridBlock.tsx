import React from "react";
import type { CmsBlock } from "../../lib/cms";
import {
  Search,
  Target,
  BarChart3,
  TrendingUp,
  MailCheck,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "../ui/SectionHeading";

interface FeatureItem {
  title: string;
  description: string;
  icon?: string;
  link?: string;
  enabled?: boolean;
}

const FEATURE_META = [
  { icon: Search, label: "Search" },
  { icon: Target, label: "Paid Media" },
  { icon: BarChart3, label: "Demand" },
  { icon: TrendingUp, label: "Conversion" },
  { icon: MailCheck, label: "Automation" },
  { icon: ShieldCheck, label: "Attribution" },
];

export const FeatureGridBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;

  const sectionTitle =
    (content.sectionTitle as string) || "Full-Stack Performance Marketing Engines";
  const sectionSubtitle =
    (content.subheadline as string) ||
    (content.sectionSubtitle as string) ||
    "Everything your brand needs to generate qualified customer inquiries, maximize ad spend efficiency, and scale predictable revenue.";

  const defaultFeatures: FeatureItem[] = [
    {
      title: "Commercial & Technical SEO",
      description:
        "Structured site architecture, schema markup, and authority content built to capture high-intent organic demand.",
    },
    {
      title: "Performance Paid Media",
      description:
        "Targeted Google Ads campaigns with strict keyword filtering, creative testing, and transparent ROAS pacing.",
    },
    {
      title: "Paid Social & Brand Demand",
      description:
        "Audience-segmented creative campaigns and retargeting funnels across LinkedIn and Meta.",
    },
    {
      title: "Landing Page & Funnel CRO",
      description:
        "Structured A/B testing and fast mobile pages engineered to double conversion rates.",
    },
    {
      title: "CRM & Lead Automation",
      description:
        "Instant WhatsApp, email, and CRM routing so every qualified inquiry gets booked fast.",
    },
    {
      title: "Analytics & Attribution",
      description:
        "First-party conversion tracking connecting campaign spend directly to qualified pipeline.",
    },
  ];

  const incomingList =
    Array.isArray(content?.services) && content.services.length > 0
      ? (content.services as FeatureItem[])
      : Array.isArray(content?.features) && content.features.length > 0
        ? (content.features as FeatureItem[])
        : defaultFeatures;

  const features = incomingList.filter((f) => f && f.enabled !== false && f.title);

  if (features.length === 0) {
    return null;
  }

  const topRow = features.slice(0, 2);
  const bottomRow = features.slice(2);

  return (
    <section className="py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <SectionHeading
        eyebrow="Growth Capabilities"
        title={sectionTitle}
        description={sectionSubtitle}
      />

      {/* Unified Architectural Hairline Frame (Linear / Vercel / Resend Style) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs">
        {/* Row 1: 2 Wide Flagship Pillars with Minimal Visuals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/90">
          {topRow.map((feature, idx) => {
            const meta = FEATURE_META[idx] ?? FEATURE_META[0]!;
            const Icon = meta.icon;
            const targetLink = feature.link || "/services";

            return (
              <Link
                key={feature.title + idx}
                href={targetLink}
                className="group relative p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-8 hover:bg-slate-50/70 transition-colors duration-200"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-primary">
                      <Icon className="w-4 h-4" />
                      <span className="uppercase tracking-wider">{meta.label}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>

                  <div>
                    <h3 className="font-heading text-xl sm:text-2xl font-bold text-slate-900 tracking-tight group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-lg">
                      {feature.description}
                    </p>
                  </div>
                </div>

                {/* Minimal Architectural Visual */}
                {idx === 0 ? (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-slate-500 block">
                        Organic Demand Trajectory
                      </span>
                      <span className="text-lg font-bold font-heading text-slate-900">
                        Page #1 Visibility
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 180 44"
                      className="w-36 sm:w-44 h-11 shrink-0 overflow-visible"
                      fill="none"
                    >
                      <path
                        d="M 2 38 Q 45 34, 82 22 T 138 11 T 178 3"
                        stroke="var(--nexora-primary)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="178" cy="3" r="3.5" fill="var(--nexora-primary)" />
                    </svg>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        Paid Spend Efficiency
                      </span>
                      <span className="font-heading font-bold text-primary">
                        4.5x ROAS Target
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-2">
                      <div className="rounded-full bg-primary" />
                      <div className="rounded-full bg-primary/80" />
                      <div className="rounded-full bg-primary/60" />
                      <div className="rounded-full bg-primary/25" />
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Row 2: Clean 4-Column Hairline Cells */}
        {bottomRow.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/90 border-t border-slate-200/90">
            {bottomRow.map((feature, rawIdx) => {
              const idx = rawIdx + 2;
              const meta = FEATURE_META[idx % FEATURE_META.length] ?? FEATURE_META[0]!;
              const Icon = meta.icon;
              const targetLink = feature.link || "/services";

              return (
                <Link
                  key={feature.title + idx}
                  href={targetLink}
                  className="group p-6 sm:p-7 flex flex-col justify-between gap-6 hover:bg-slate-50/70 transition-colors duration-200"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Icon className="w-4.5 h-4.5 text-primary" />
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all" />
                    </div>
                    <h3 className="font-heading text-base sm:text-lg font-bold text-slate-900 tracking-tight group-hover:text-primary transition-colors leading-snug">
                      {feature.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {feature.description}
                    </p>
                  </div>

                  <span className="text-xs font-semibold text-slate-500 group-hover:text-primary transition-colors">
                    Learn more &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Bottom Footer Link */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 px-1 text-xs sm:text-sm text-slate-500">
        <span>Need a custom mix of SEO, paid acquisition, and CRO?</span>
        <Link
          href="/free-audit"
          className="inline-flex items-center gap-1.5 font-bold text-primary hover:text-primary-hover transition-colors group"
        >
          <span>Request a Free 90-Day Growth Audit</span>
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </section>
  );
};
