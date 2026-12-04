"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Sparkles, ArrowRight } from "lucide-react";
import { useReducedMotion } from "../motion/useReducedMotion";

export interface AnnouncementItem {
  id: string;
  badge?: string;
  text: string;
  linkText?: string;
  linkUrl?: string;
  enabled?: boolean;
}

export interface AnnouncementConfig {
  enabled?: boolean;
  autoplay?: boolean;
  interval?: number;
  items?: AnnouncementItem[];
  // Legacy single item fields
  text?: string;
  link?: string;
  badge?: string;
}

interface AnnouncementBarProps {
  announcementBarJson?: string | null;
  defaultMessage?: string | null;
  isScrolled?: boolean;
}

function parseAnnouncementConfig(
  announcementBarJson?: string | null,
  defaultMessage?: string | null,
): {
  items: AnnouncementItem[];
  intervalMs: number;
  autoplayEnabled: boolean;
  explicitlyDisabled: boolean;
} {
  if (announcementBarJson) {
    try {
      const parsed: AnnouncementConfig = JSON.parse(announcementBarJson);

      if (parsed.enabled === false) {
        return { items: [], intervalMs: 4000, autoplayEnabled: false, explicitlyDisabled: true };
      }

      if (Array.isArray(parsed.items) && parsed.items.length > 0) {
        const activeItems = parsed.items.filter(
          (it) => it.enabled !== false && it.text && it.text.trim().length > 0,
        );
        if (activeItems.length > 0) {
          const intervalMs = typeof parsed.interval === "number" && parsed.interval >= 1500 ? parsed.interval : 4000;
          return {
            items: activeItems,
            intervalMs,
            autoplayEnabled: parsed.autoplay !== false && activeItems.length > 1,
            explicitlyDisabled: false,
          };
        }
        return { items: [], intervalMs: 4000, autoplayEnabled: false, explicitlyDisabled: true };
      }

      if (parsed.text && parsed.text.trim().length > 0) {
        return {
          items: [
            {
              id: "ann-legacy-1",
              badge: parsed.badge || "ANNOUNCEMENT",
              text: parsed.text,
              linkText: "Explore",
              linkUrl: parsed.link || "/services",
              enabled: true,
            },
          ],
          intervalMs: 4000,
          autoplayEnabled: false,
          explicitlyDisabled: false,
        };
      }
    } catch {
      // Safe fallback below
    }
  }

  if (defaultMessage) {
    return {
      items: [
        {
          id: "ann-default-1",
          badge: "GROWTH ENGINE",
          text: defaultMessage,
          linkText: "Explore",
          linkUrl: "/services",
          enabled: true,
        },
      ],
      intervalMs: 4000,
      autoplayEnabled: false,
      explicitlyDisabled: false,
    };
  }

  return { items: [], intervalMs: 4000, autoplayEnabled: false, explicitlyDisabled: false };
}

const AnnouncementCarousel: React.FC<{
  items: AnnouncementItem[];
  intervalMs: number;
  autoplayEnabled: boolean;
  isScrolled: boolean;
}> = ({ items, intervalMs, autoplayEnabled, isScrolled }) => {
  const isMultiSlide = items.length > 1;
  const isReduced = useReducedMotion();

  // Exact same Embla Carousel + Autoplay loop configuration as HeroBlock (continuous right-to-left)
  const [emblaRef] = useEmblaCarousel(
    {
      loop: isMultiSlide,
      duration: 35,
    },
    autoplayEnabled && isMultiSlide && !isReduced
      ? [
          Autoplay({
            delay: intervalMs,
            stopOnInteraction: false,
            stopOnMouseEnter: true,
          }),
        ]
      : [],
  );

  return (
    <div className="overflow-hidden w-full" ref={emblaRef}>
      <div className="flex w-full">
        {items.map((item, idx) => (
          <div
            key={item.id || idx}
            className="flex-[0_0_100%] min-w-0 flex items-center justify-center gap-2 sm:gap-2.5 text-center px-2"
          >
            {item.badge && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-extrabold border border-primary/25 text-[10px] uppercase tracking-wider shrink-0">
                <Sparkles className="w-3 h-3 text-primary" />
                <span>{item.badge}</span>
              </span>
            )}

            <span className="text-slate-700 font-medium text-[11px] sm:text-xs truncate min-w-0 max-w-[230px] xs:max-w-[340px] sm:max-w-xl md:max-w-3xl">
              {item.text}
            </span>

            {item.linkUrl && (
              <Link
                href={item.linkUrl}
                tabIndex={isScrolled ? -1 : undefined}
                className="inline-flex items-center gap-1 font-bold text-primary hover:text-primary-foreground hover:bg-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full transition-colors shrink-0 text-[11px] group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>{item.linkText || "Explore"}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  announcementBarJson,
  defaultMessage,
  isScrolled = false,
}) => {
  const { items, intervalMs, autoplayEnabled, explicitlyDisabled } = useMemo(
    () => parseAnnouncementConfig(announcementBarJson, defaultMessage),
    [announcementBarJson, defaultMessage],
  );

  if (explicitlyDisabled || items.length === 0) return null;

  const carouselKey = `${items.map((i) => i.id).join("-")}-${autoplayEnabled}-${intervalMs}`;

  return (
    <div
      aria-hidden={isScrolled}
      className={`relative z-50 w-full bg-white text-slate-800 text-[11px] sm:text-xs transition-all duration-300 ease-out select-none overflow-hidden ${
        isScrolled
          ? "max-h-0 opacity-0 py-0 border-b-0 pointer-events-none invisible"
          : "max-h-14 opacity-100 py-1.5 sm:py-2 border-b border-slate-200/80 bg-[linear-gradient(90deg,rgb(var(--nexora-primary-rgb)/0.05)_0%,var(--nexora-surface)_50%,rgb(var(--nexora-accent-rgb)/0.05)_100%)]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <AnnouncementCarousel
          key={carouselKey}
          items={items}
          intervalMs={intervalMs}
          autoplayEnabled={autoplayEnabled}
          isScrolled={isScrolled}
        />
      </div>
    </div>
  );
};
