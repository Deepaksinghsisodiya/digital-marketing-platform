export interface CapabilityService {
  id: string;
  category: string;
  title: string;
  shortTagline: string;
  description: string;
  deliverables: string[];
  ctaLabel: string;
  link: string;
  imageUrl: string;
  imageAlt: string;
}

export interface GrowthProcessStage {
  number: string;
  title: string;
  description: string;
}

export interface CapabilityBenefit {
  id: string;
  title: string;
  description: string;
}

export const DEFAULT_CAPABILITIES_HEADER = {
  eyebrow: "Our Capabilities",
  title: "Everything You Need to Grow Online.",
  description:
    "From attracting the right audience to converting more customers, we bring your digital marketing and technology together.",
};

export const DEFAULT_CAPABILITY_BENEFITS: CapabilityBenefit[] = [
  {
    id: "audience",
    title: "Attract the Right Audience",
    description: "Reach people who actually need your product or service.",
  },
  {
    id: "leads",
    title: "Generate Qualified Leads",
    description: "Turn interest into real business opportunities.",
  },
  {
    id: "conversions",
    title: "Improve Conversions",
    description: "Get more value from your existing traffic.",
  },
  {
    id: "performance",
    title: "Measure Performance",
    description: "Track, analyze and keep improving what works.",
  },
];

export const DEFAULT_CAPABILITIES: CapabilityService[] = [
  {
    id: "seo",
    category: "SEO",
    title: "Search & Technical SEO",
    shortTagline: "Rank for high-intent searches",
    description:
      "Site architecture, technical fixes, commercial landing pages, structured data and search visibility improvements.",
    deliverables: [
      "Technical site audit and crawl issue resolution",
      "On-page SEO for titles, metadata, and headings",
      "Site architecture and internal linking cleanup",
      "Commercial and service page optimization",
      "Schema markup and structured data implementation",
    ],
    ctaLabel: "Explore SEO Services",
    link: "/services/seo",
    imageUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Marketing team reviewing search strategy and site structure in a bright office",
  },
  {
    id: "paid-search",
    category: "Paid Search",
    title: "Paid Search & Google Ads",
    shortTagline: "Capture active buyer demand",
    description:
      "Google Ads account setup, campaign structure, negative keyword management and conversion tracking.",
    deliverables: [
      "Google Ads account setup and campaign restructuring",
      "High-intent keyword grouping and ad copy testing",
      "Ongoing negative keyword management",
      "Primary conversion and call tracking configuration",
    ],
    ctaLabel: "Explore Paid Search",
    link: "/services/paid-ads",
    imageUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Strategist working on paid search campaigns at a clean workspace",
  },
  {
    id: "paid-social",
    category: "Paid Social",
    title: "Paid Social",
    shortTagline: "Reach & engage target buyers",
    description:
      "Meta and LinkedIn campaign management, creative testing, audience targeting and retargeting.",
    deliverables: [
      "Meta and LinkedIn campaign setup and management",
      "Structured ad creative and messaging testing",
      "Audience targeting and lookalike segmentation",
      "Full-funnel retargeting for site visitors",
    ],
    ctaLabel: "Explore Paid Social",
    link: "/services/paid-social",
    imageUrl:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Creative marketing team collaborating on paid social campaigns",
  },
  {
    id: "cro",
    category: "CRO",
    title: "Landing Pages & CRO",
    shortTagline: "Turn visits into inquiries",
    description:
      "Campaign landing pages, conversion-focused messaging, A/B testing and form optimization.",
    deliverables: [
      "Dedicated landing pages aligned to ad campaigns",
      "Clear, conversion-focused headline and offer copy",
      "Structured A/B testing on page layouts and CTAs",
      "Form friction reduction and mobile speed tuning",
    ],
    ctaLabel: "Explore CRO Services",
    link: "/services/cro",
    imageUrl:
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "UX designer and marketer planning landing page conversion flow",
  },
  {
    id: "automation",
    category: "Automation",
    title: "Lead Routing & Follow-Up",
    shortTagline: "Respond faster to every lead",
    description:
      "CRM integration, lead assignment, WhatsApp notifications and automated email follow-ups.",
    deliverables: [
      "Direct CRM integration from website forms",
      "Automated lead assignment to sales owners",
      "Instant WhatsApp inquiry notifications",
      "Structured automated email follow-up sequences",
    ],
    ctaLabel: "Explore Automation",
    link: "/services/marketing-automation",
    imageUrl:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Operations team coordinating CRM workflows and client follow-up",
  },
  {
    id: "attribution",
    category: "Attribution",
    title: "Tracking & Attribution",
    shortTagline: "Measure what drives pipeline",
    description:
      "Conversion tracking, server-side tracking, analytics configuration and CRM-based reporting.",
    deliverables: [
      "End-to-end website and form conversion tracking",
      "Server-side event tracking configuration",
      "Clean analytics setup and UTM governance",
      "CRM-based reporting tied to qualified pipeline",
    ],
    ctaLabel: "Explore Attribution",
    link: "/services/attribution",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Marketing analyst reviewing campaign attribution and conversion data",
  },
];

export const DEFAULT_PROCESS_HEADER = {
  eyebrow: "Our Growth Process",
  title: "The 4-Phase Growth Framework That Multiplies Your Revenue",
  subtitle:
    "A systematic execution process designed to turn marketing spend into predictable customer acquisition.",
};

export const DEFAULT_PROCESS_STAGES: GrowthProcessStage[] = [
  {
    number: "Phase 01",
    title: "Ad Spend & Funnel Audit",
    description:
      "We analyze your existing ad accounts, competitor campaigns, and website drop-offs to stop wasted marketing spend.",
  },
  {
    number: "Phase 02",
    title: "High-Converting Creatives & Landing Pages",
    description:
      "Our team designs scroll-stopping ad creatives and writes clear, persuasive copy that hooks buyers and compels action.",
  },
  {
    number: "Phase 03",
    title: "Multi-Channel Campaign Launch",
    description:
      "We launch targeted campaigns across Google, Meta, and LinkedIn with continuous budget optimization towards your highest-converting ads.",
  },
  {
    number: "Phase 04",
    title: "Scale, Optimize & Compound Profits",
    description:
      "We double down on winning audiences, test fresh creative hooks, and optimize conversion rates so customer acquisition gets cheaper over time.",
  },
];

export const DEFAULT_PROCESS_OUTCOMES = [
  {
    id: "roas",
    title: "Higher ROAS",
    description: "Spend smarter, get better returns",
  },
  {
    id: "leads",
    title: "Quality Leads",
    description: "Attract the right customers",
  },
  {
    id: "conversions",
    title: "Better Conversions",
    description: "Turn more visitors into buyers",
  },
  {
    id: "growth",
    title: "Sustainable Growth",
    description: "Scale profitably, month after month",
  },
];
