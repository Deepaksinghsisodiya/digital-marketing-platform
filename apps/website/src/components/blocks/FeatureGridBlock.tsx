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
import { Stagger, StaggerItem } from "../motion/Stagger";
import { SectionHeading } from "../ui/SectionHeading";

interface FeatureItem {
  title: string;
  description: string;
  icon?: string;
}

const FEATURE_METADATA = [
  {
    icon: Search,
    tag: "Search Architecture",
    badge: "Technical & Organic SEO",
  },
  {
    icon: Target,
    tag: "Paid Acquisition",
    badge: "Search & Social Media",
  },
  {
    icon: BarChart3,
    tag: "Analytics & Attribution",
    badge: "First-Party Measurement",
  },
  {
    icon: TrendingUp,
    tag: "Conversion Optimization",
    badge: "Landing & Funnel CRO",
  },
  {
    icon: MailCheck,
    tag: "Lead Operations",
    badge: "CRM & Workflow Sync",
  },
  {
    icon: ShieldCheck,
    tag: "Web Engineering",
    badge: "Next.js Performance",
  },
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
        "Structured site architecture, Core Web Vitals optimization, schema markup, and search-led content built to capture high-intent organic demand.",
    },
    {
      title: "Performance Paid Media",
      description:
        "Targeted Google Ads and paid social campaigns with disciplined keyword filtering, creative testing, and transparent budget pacing.",
    },
    {
      title: "Paid Social & Brand Demand",
      description:
        "Audience-segmented creative campaigns and retargeting funnels across LinkedIn, Meta, and social channels for B2B and consumer brands.",
    },
    {
      title: "Landing Page & Funnel CRO",
      description:
        "Structured A/B testing, messaging clarity, and fast mobile experiences engineered to turn existing traffic into qualified inquiries.",
    },
    {
      title: "CRM & Lead Automation",
      description:
        "Direct integration between website forms, CRM pipelines, and automated follow-up workflows so every inquiry is routed cleanly.",
    },
    {
      title: "Analytics & Attribution Reporting",
      description:
        "First-party conversion tracking and executive dashboards connecting campaign spend to qualified pipeline and business outcomes.",
    },
  ];

  const incomingList =
    Array.isArray(content?.services) && content.services.length > 0
      ? (content.services as Array<FeatureItem & { link?: string; enabled?: boolean }>)
      : Array.isArray(content?.features) && content.features.length > 0
        ? (content.features as Array<FeatureItem & { link?: string; enabled?: boolean }>)
        : [];

  const features = incomingList.filter(
    (f) => (f as { enabled?: boolean }).enabled !== false && f.title,
  );

  if (features.length === 0) {
    return null;
  }

  return (
    <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Section Header */}
      <SectionHeading
        eyebrow="Comprehensive Growth Pillars"
        title={sectionTitle}
        description={sectionSubtitle}
      />

      {/* Editorial Asymmetric Split: Featured Pillar Spotlight + Structured Capability Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full">
        {features.slice(0, 1).map((featured, idx) => {
          const meta = FEATURE_METADATA[0]!;
          const Icon = meta.icon;
          const targetLink = (featured as { link?: string }).link || "/services";

          return (
            <div key={idx} className="lg:col-span-5 lg:sticky lg:top-28">
              <Link
                href={targetLink}
                className="block rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.04] via-white to-white p-6 sm:p-8 shadow-sm hover:shadow-lg hover:border-primary/45 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary/10 blur-2xl" />
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <span className="inline-flex items-center text-[11px] font-bold px-3 py-1 rounded-full bg-primary/5 text-primary border border-primary/25">
                    {meta.badge}
                  </span>
                </div>

                <div className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                  {meta.tag}
                </div>

                <h3 className="font-heading text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-3 tracking-tight group-hover:text-primary transition-colors">
                  {featured.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  {featured.description}
                </p>

                <div className="pt-5 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-bold text-primary">
                  <span>Explore flagship capability</span>
                  <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </Link>
            </div>
          );
        })}

        <Stagger className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 items-stretch w-full">
          {features.slice(1).map((feature, rawIdx) => {
            const idx = rawIdx + 1;
            const meta =
              FEATURE_METADATA[idx % FEATURE_METADATA.length] ??
              FEATURE_METADATA[0]!;
            const Icon = meta.icon;
            const targetLink = (feature as { link?: string }).link || "/services";

            return (
              <StaggerItem key={idx} index={idx} className="h-full">
                <Link
                  href={targetLink}
                  className="w-full h-full rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs hover:border-primary/40 hover:shadow-xl hover:shadow-primary/[0.06] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        {meta.badge}
                      </span>
                    </div>

                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-primary transition-colors mb-1">
                      {meta.tag}
                    </div>

                    <h3 className="font-heading text-base sm:text-lg font-bold text-slate-900 mb-2 tracking-tight group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 group-hover:text-primary">
                    <span>Explore capability</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>

      {/* Clean Architectural 3-Stage Execution Strip */}
      <div className="mt-10 sm:mt-14 rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden w-full">
        <div className="px-5 py-5 sm:px-8 sm:py-6 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="text-[10px] sm:text-xs uppercase font-bold tracking-widest text-primary">
              Automated Execution Pipeline
            </span>
            <h3 className="font-heading text-base sm:text-xl font-bold mt-0.5 text-slate-900 leading-snug">
              How Nexora Transforms Digital Inquiries into Qualified Pipeline
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 w-full">
          {/* Stage 1: Capture */}
          <div className="p-5 sm:p-7 flex flex-col justify-between group hover:bg-slate-50/50 transition-colors">
            <div>
              <div className="flex items-center justify-between text-primary font-mono text-xs font-bold mb-2">
                <span>01. CAPTURE</span>
                <span className="text-[10px] text-slate-400 font-sans font-semibold">Stage 1</span>
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-slate-900">
                Commercial Intent Discovery
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                High-intent search campaigns, targeted paid social, and conversion-focused
                landing pages designed to capture qualified demand.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Demand Capture</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>

          {/* Stage 2: Attribute */}
          <div className="p-5 sm:p-7 flex flex-col justify-between group hover:bg-slate-50/50 transition-colors">
            <div>
              <div className="flex items-center justify-between text-primary font-mono text-xs font-bold mb-2">
                <span>02. ATTRIBUTE</span>
                <span className="text-[10px] text-slate-400 font-sans font-semibold">Stage 2</span>
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-slate-900">
                First-Party Measurement
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Server-side event tracking and multi-touch attribution connecting
                campaign spend directly to qualified leads and pipeline.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Multi-Touch Attribution</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>

          {/* Stage 3: Convert */}
          <div className="p-5 sm:p-7 flex flex-col justify-between group hover:bg-slate-50/50 transition-colors">
            <div>
              <div className="flex items-center justify-between text-primary font-mono text-xs font-bold mb-2">
                <span>03. CONVERT</span>
                <span className="text-[10px] text-slate-400 font-sans font-semibold">Stage 3</span>
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-slate-900">
                CRM Sync &amp; Lead Routing
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Automated form-to-CRM integration, instant team notifications, and
                structured follow-up workflows for every inquiry.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>CRM Workflow Automation</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
