"use client";

import React, { useMemo, useState } from "react";
import type { CmsBlock } from "../../lib/cms";
import {
  ChevronRight,
  Clock,
  HelpCircle,
  MessageSquare,
  Search,
  X,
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
    return "Results & Timeline";
  }
  if (/\b(track|tracking|pixel|capi|analytics|crm|hubspot|seo|landing|dashboard|own|account)\b/.test(text)) {
    return "Tech & Tracking";
  }
  return "Strategy & Process";
}

export const FaqBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const title = (content.title as string) || "Frequently Asked Questions";
  const rawItems = Array.isArray(content?.items)
    ? (content.items as Array<FaqItem & { enabled?: boolean }>)
    : [];

  const items = useMemo(
    () =>
      rawItems
        .filter((i) => i && i.enabled !== false && i.question)
        .map((i) => ({
          ...i,
          resolvedCategory: inferCategory(i),
        })),
    [rawItems]
  );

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
    <section className="py-12 sm:py-16 lg:py-22 bg-background text-slate-900 border-t border-slate-200/80 w-full relative overflow-hidden">
      {/* Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Unified max-w-7xl container with exact navbar padding (px-4 sm:px-6 lg:px-8) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (Sticky on Desktop): Header + Search + Categories + Support Callout */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div className="text-center lg:text-left space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-primary" />
                <span>Knowledge &amp; FAQ</span>
              </div>
              <h2 className="font-heading text-2xl xs:text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight leading-tight">
                {title}
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
                Everything you need to know about our growth methodology, revenue tracking, and campaign launch timelines.
              </p>
            </div>

            {/* Instant Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pricing, timeline, tracking..."
                aria-label="Search frequently asked questions"
                className="w-full rounded-xl bg-white border border-slate-200/90 pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear FAQ search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                          : "bg-white text-slate-600 border-slate-200/90 hover:border-primary/40 hover:text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Support Question Callout Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/90 border border-slate-200/90 flex flex-col gap-4 shadow-2xs">
              <div className="flex items-start gap-3.5 text-left">
                <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-md shadow-primary/25">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    Have a specific question about your growth strategy?
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
                    Connect with our team for a tailored walkthrough of your goals.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-300 hover:border-primary/50 px-5 py-2.5 text-xs font-bold text-slate-800 hover:text-primary transition-all shadow-2xs w-full text-center"
                >
                  <span>Ask Custom Question</span>
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Link>
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>Typical response time: under 2 business hours</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Numbered Accordion with Category Tags */}
          <div className="lg:col-span-7">
            {filteredItems.length > 0 ? (
              <Stagger staggerMs={60}>
                <Accordion
                  type="single"
                  collapsible
                  defaultValue="item-0"
                  className="space-y-3"
                >
                  {filteredItems.map((item, idx) => (
                    <StaggerItem key={`${item.question}-${idx}`} index={idx}>
                      <AccordionItem
                        value={`item-${idx}`}
                        className="border border-slate-200/90 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-0.5 data-[state=open]:border-primary/40 data-[state=open]:border-l-4 data-[state=open]:border-l-primary data-[state=open]:bg-primary/[0.03] data-[state=open]:shadow-xs transition-all duration-200 bg-white"
                      >
                        <AccordionTrigger
                          iconVariant="plus-minus"
                          className="text-sm sm:text-base font-bold text-slate-900 hover:text-primary hover:no-underline py-4 text-left gap-3"
                        >
                          <span className="flex items-start gap-3 text-left">
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-slate-600 text-[11px] font-bold shrink-0 mt-0.5">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{item.question}</span>
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="text-xs sm:text-sm md:text-[15px] text-slate-600 leading-relaxed font-normal pl-9 space-y-2.5">
                          <p>{item.answer}</p>
                          <div className="pt-1 flex items-center justify-between text-[11px]">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                              {item.resolvedCategory}
                            </span>
                            <Link
                              href="/contact"
                              className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                            >
                              <span>Book 15-min clarity call</span>
                              <ChevronRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </StaggerItem>
                  ))}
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
      </div>
    </section>
  );
};
