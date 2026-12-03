import React from "react";
import type { CmsBlock } from "../../lib/cms";
import { HelpCircle, ChevronRight, MessageSquare } from "lucide-react";
import Link from "next/link";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../ui/accordion";
import { Badge } from "../ui/badge";
import { Stagger, StaggerItem } from "../motion/Stagger";

interface FaqItem {
  question: string;
  answer: string;
}

export const FaqBlock: React.FC<{ block: CmsBlock }> = ({ block }) => {
  const { content } = block;
  const title = (content.title as string) || "Frequently Asked Questions";
  const rawItems = Array.isArray(content?.items)
    ? (content.items as Array<FaqItem & { enabled?: boolean }>)
    : [];

  const items = rawItems.filter((i) => i && i.enabled !== false && i.question);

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
    <section className="py-10 sm:py-14 lg:py-18 bg-background text-slate-900 border-t border-slate-200/80 w-full relative overflow-hidden">
      {/* Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Unified max-w-7xl container with exact navbar padding (px-4 sm:px-6 lg:px-8) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (Sticky on Desktop): Section Header + Support Callout */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="text-center lg:text-left space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-primary" />
                <span>Knowledge &amp; FAQ</span>
              </div>
              <h2 className="font-heading text-2xl xs:text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                {title}
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
                Everything you need to know about our growth methodology, revenue tracking, and campaign launch timelines.
              </p>
            </div>

            {/* Support Question Callout Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/90 border border-slate-200/90 flex flex-col gap-4 shadow-2xs">
              <div className="flex items-start gap-3.5 text-left">
                <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-md shadow-primary/25">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    Have a specific question about your growth strategy or technical setup?
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
                    Connect with our team for a tailored walkthrough of your goals.
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-card border border-slate-300 hover:border-primary/50 px-5 py-2.5 text-xs font-bold text-slate-800 hover:text-primary transition-all shadow-2xs w-full sm:w-auto lg:w-full text-center"
              >
                <span>Ask Custom Question</span>
                <ChevronRight className="w-4 h-4 text-primary" />
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Responsive Accordion */}
          <div className="lg:col-span-7">
            <Stagger staggerMs={70}>
              <Accordion type="single" collapsible defaultValue="item-0" className="space-y-3 sm:space-y-3.5">
                {items.map((item, idx) => (
                  <StaggerItem key={idx} index={idx}>
                    <AccordionItem
                      value={`item-${idx}`}
                      className="border border-slate-200/90 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-0.5 sm:py-1 data-[state=open]:border-primary/40 data-[state=open]:bg-primary/5 data-[state=open]:shadow-2xs transition-all duration-200 bg-card"
                    >
                      <AccordionTrigger className="text-sm sm:text-base md:text-lg font-bold text-slate-900 hover:text-primary hover:no-underline py-3.5 sm:py-4.5 text-left">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal pb-4 sm:pb-5 pt-1">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  </StaggerItem>
                ))}
              </Accordion>
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  );
};
