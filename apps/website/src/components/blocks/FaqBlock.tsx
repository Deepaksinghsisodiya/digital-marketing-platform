"use client";

import React, { useMemo, useState } from "react";
import type { CmsBlock } from "../../lib/cms";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Clock,
  Code2,
  Database,
  Globe,
  HelpCircle,
  Layers,
  Rocket,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../ui/accordion";
import { Stagger, StaggerItem } from "../motion/Stagger";

interface FaqItem {
  question: string;
  answer: string;
  category?: string;
}

function inferCategory(item: FaqItem): string {
  if (item.category && item.category.trim()) {
    return item.category.trim();
  }
  const text = `${item.question} ${item.answer}`.toLowerCase();
  if (/\b(price|pricing|cost|budget|retainer|contract|lock-in|fee|payment|refund)\b/.test(text)) {
    return "Pricing & Contracts";
  }
  if (/\b(time|timeline|days|weeks|months|fast|roi|roas|results|guarantee|scale)\b/.test(text)) {
    return "Timeline";
  }
  if (/\b(track|tracking|pixel|capi|analytics|crm|hubspot|attribution)\b/.test(text)) {
    return "Tracking";
  }
  if (/\b(seo|landing|website|edit|cms|developer|tech|page)\b/.test(text)) {
    return "Technology";
  }
  return "Strategy";
}

function getQuestionIcon(question: string) {
  const q = question.toLowerCase();
  if (/\b(quick|fast|deploy|launch|days|time)\b/.test(q)) return Zap;
  if (/\b(country|global|india|usa|market|region)\b/.test(q)) return Globe;
  if (/\b(edit|cms|code|developer|website|page)\b/.test(q)) return Code2;
  if (/\b(track|attribution|server|crm|data|analytics)\b/.test(q)) return Database;
  return HelpCircle;
}

function getCategoryIcon(cat: string) {
  const c = cat.toLowerCase();
  if (c.includes("strategy")) return Rocket;
  if (c.includes("track")) return BarChart3;
  if (c.includes("tech")) return Layers;
  if (c.includes("time")) return Clock;
  return HelpCircle;
}

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Expert Guidance",
    description: "Get answers from real specialists",
  },
  {
    icon: Zap,
    title: "Fast Response",
    description: "Typically under 2 business hours",
  },
  {
    icon: Layers,
    title: "Practical & Relevant",
    description: "Clear, implementation ready answers",
  },
  {
    icon: Rocket,
    title: "Growth Focused",
    description: "Built around real business outcomes",
  },
];

export const FaqBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const title = (content.title as string) || "Frequently Asked Questions";
  const items = useMemo(() => {
    const rawItems = Array.isArray(content?.items)
      ? (content.items as Array<FaqItem & { enabled?: boolean }>)
      : [];
    return rawItems
      .filter((i) => i && i.enabled !== false && i.question)
      .map((i) => ({
        ...i,
        resolvedCategory: inferCategory(i),
      }));
  }, [content?.items]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.resolvedCategory)));
    return unique.length > 1 ? ["All", ...unique] : ["All"];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.resolvedCategory === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [items, searchQuery, selectedCategory]);

  if (items.length === 0) {
    return null;
  }

  // Highlight the last word dynamically using the Admin theme color (text-primary)
  const renderHeading = () => {
    const words = title.trim().split(/\s+/);
    if (words.length <= 1) return title;
    const lastWord = words[words.length - 1];
    const prefix = words.slice(0, -1).join(" ");
    return (
      <>
        {prefix}{" "}
        <span className="relative inline-block text-primary">
          {lastWord}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 12"
            fill="none"
            className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/55 pointer-events-none"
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
  };

  // FAQPage JSON-LD Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.02] text-slate-900 border-t border-slate-200/80 w-full relative overflow-hidden">
      {/* Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Dynamic Theme-Tinted Ambient Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-16 w-[340px] h-[340px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Header + Search + Category Pills + Still Have a Question Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="text-center lg:text-left space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[11px] font-bold tracking-wide shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-primary" />
                <span>Knowledge &amp; FAQ</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.12]">
                {renderHeading()}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
                Everything you need to know about our growth methodology, revenue tracking, and campaign launch timelines.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your question..."
                aria-label="Search frequently asked questions"
                className="w-full rounded-xl bg-white border border-slate-200/90 pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear FAQ search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            {/* Category Filter Pills */}
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  const CatIcon = cat === "All" ? null : getCategoryIcon(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary shadow-xs"
                          : "bg-white text-slate-600 border-slate-200/90 hover:border-primary/40 hover:text-primary"
                      }`}
                    >
                      {CatIcon && (
                        <CatIcon
                          className={`w-3 h-3 ${isActive ? "text-primary-foreground" : "text-primary"}`}
                        />
                      )}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Still Have a Question Card (Theme-Tinted) */}
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-primary/[0.08] via-primary/[0.03] to-white border border-primary/20 relative overflow-hidden shadow-2xs">
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="space-y-3 max-w-xs">
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-slate-950">
                      Still have a question?
                    </h4>
                    <p className="text-xs sm:text-[13px] text-slate-600 font-normal mt-1 leading-relaxed">
                      Talk to our team for a personalized walkthrough of your goals.
                    </p>
                  </div>

                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground px-5 py-2.5 text-xs font-semibold shadow-sm shadow-primary/25 transition-all group"
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Ask a Custom Question</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>Typical response time: under 2 business hours</span>
                  </div>
                </div>

                {/* Theme-Colored Dual Chat Bubble SVG */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 110 95"
                  className="hidden sm:block w-24 h-20 shrink-0 text-primary"
                  fill="none"
                >
                  <path
                    d="M38 36c0-10 9-18 20-18h24c11 0 20 8 20 18v12c0 10-9 18-20 18H67l-12 10 2-10c-11-1-19-8-19-18V36z"
                    fill="#FFFFFF"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 24c0-10 9-18 20-18h24c11 0 20 8 20 18v11c0 10-9 18-20 18H39l-12 10 2-10C18 52 8 45 8 35V24z"
                    fill="currentColor"
                  />
                  <circle cx="28" cy="30" r="3" fill="#FFFFFF" />
                  <circle cx="40" cy="30" r="3" fill="#FFFFFF" />
                  <circle cx="52" cy="30" r="3" fill="#FFFFFF" />
                </svg>
              </div>
            </div>
          </div>

          {/* Right Column: Icon-Led Accordion Cards */}
          <div className="lg:col-span-7">
            {filteredItems.length > 0 ? (
              <Stagger staggerMs={60}>
                <Accordion
                  type="single"
                  collapsible
                  defaultValue="item-0"
                  className="space-y-3"
                >
                  {filteredItems.map((item, idx) => {
                    const QIcon = getQuestionIcon(item.question);
                    return (
                      <StaggerItem key={`${item.question}-${idx}`} index={idx}>
                        <AccordionItem
                          value={`item-${idx}`}
                          className="border border-slate-200/90 rounded-2xl px-4 sm:px-5 py-0.5 data-[state=open]:border-primary/45 data-[state=open]:bg-primary/[0.03] data-[state=open]:shadow-sm transition-all duration-200 bg-white"
                        >
                          <AccordionTrigger
                            iconVariant="chevron"
                            className="text-sm sm:text-[15px] font-bold text-slate-900 hover:text-primary hover:no-underline py-4 text-left gap-3"
                          >
                            <span className="flex items-center gap-3.5 text-left">
                              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10 text-primary shrink-0">
                                <QIcon className="w-4 h-4" />
                              </span>
                              <span className="leading-snug">{item.question}</span>
                            </span>
                          </AccordionTrigger>
                          <AccordionContent className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal pl-12.5 space-y-3 pb-4">
                            <p>{item.answer}</p>
                            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200/90 text-slate-600 font-medium">
                                  <Layers className="w-3 h-3 text-primary" />
                                  <span>{item.resolvedCategory}</span>
                                </span>
                              </div>
                              <Link
                                href="/contact"
                                className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                              >
                                <span>Book 15-min clarity call</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </StaggerItem>
                    );
                  })}
                </Accordion>
              </Stagger>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 text-center space-y-3">
                <p className="font-heading text-base font-bold text-slate-900">
                  No matching questions found
                </p>
                <p className="text-xs sm:text-sm text-slate-600">
                  Try another keyword or reset your filters to view all answers.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom 4-Item Trust Strip */}
        <div className="mt-7 sm:mt-9 pt-6 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-slate-950 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
