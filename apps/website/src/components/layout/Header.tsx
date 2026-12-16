/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../motion/useReducedMotion";
import type { PublicSiteSettings, PublicMenu, PublicMenuItem } from "../../lib/cms";
import {
  Search,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  ArrowRight,
  Clock,
  Sparkles,
  TrendingUp,
  Code2,
  Cpu,
  Layers,
  Phone,
  Rocket,
  Calendar,
  BarChart3,
  Megaphone,
  Target,
  Users,
  Monitor,
  ShoppingCart,
  Zap,
  BarChart2,
  GitBranch,
  Database,
} from "lucide-react";
import { AnnouncementBar } from "./AnnouncementBar";

function getServiceLinkIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("seo")) return Search;
  if (lower.includes("paid") || lower.includes("ads")) return Megaphone;
  if (lower.includes("cro") || lower.includes("conversion")) return Target;
  if (lower.includes("content")) return Layers;
  if (lower.includes("social")) return Users;
  if (lower.includes("design")) return Monitor;
  if (lower.includes("app")) return Layers;
  if (lower.includes("commerce") || lower.includes("shop")) return ShoppingCart;
  if (lower.includes("ai")) return Zap;
  if (lower.includes("analytic") || lower.includes("report")) return BarChart2;
  if (lower.includes("lead")) return GitBranch;
  if (lower.includes("crm")) return Database;
  return Code2;
}

interface HeaderProps {
  settings?: PublicSiteSettings | null;
  currentRegionCode?: string;
  menu?: PublicMenu | null;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  menu,
}) => {
  const pathname = usePathname();
  const isReduced = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const navRef = React.useRef<HTMLElement | null>(null);
  const topItemRefs = React.useRef<Array<HTMLElement | null>>([]);
  const dropdownTriggerRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const dropdownLinkRefs = React.useRef<Record<string, Array<HTMLAnchorElement | null>>>({});
  const pendingFocusDropdownRef = React.useRef<string | null>(null);
  const mobileTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = React.useRef<HTMLDivElement | null>(null);
  const mobileCloseBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const wasMobileOpenRef = React.useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDropdownEnter = (key: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setActiveDropdown(key);
  };

  const handleDropdownLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
    setMobileAccordion(null);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          return;
        }
        if (activeDropdown) {
          const trigger = dropdownTriggerRefs.current[activeDropdown];
          setActiveDropdown(null);
          trigger?.focus();
        }
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeDropdown, mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (activeDropdown && pendingFocusDropdownRef.current === activeDropdown) {
      pendingFocusDropdownRef.current = null;
      requestAnimationFrame(() => {
        const firstLink = dropdownLinkRefs.current[activeDropdown]?.find(Boolean);
        firstLink?.focus();
      });
    }
  }, [activeDropdown]);

  useEffect(() => {
    if (mobileMenuOpen) {
      wasMobileOpenRef.current = true;
      document.body.style.overflow = "hidden";
      const raf = requestAnimationFrame(() => {
        mobileCloseBtnRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    } else if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false;
      document.body.style.overflow = "";
      mobileTriggerRef.current?.focus();
    }
  }, [mobileMenuOpen]);

  const companyName = settings?.companyName || "Nexora";
  const bookingUrl = settings?.bookingUrl || "/book-a-call";

  let navConfig: {
    tagline?: string;
    showSearch?: boolean;
    showCta?: boolean;
    ctaText?: string;
    showSecondaryCta?: boolean;
    secondaryCtaText?: string;
    secondaryCtaUrl?: string;
    megaMenuPromoTitle?: string;
    megaMenuPromoDesc?: string;
    megaMenuCtaText?: string;
    megaMenuFooterTitle?: string;
    megaMenuFooterDesc?: string;
    megaMenuFooterCtaText?: string;
    megaMenuFooterCtaUrl?: string;
    alignment?: "left" | "center" | "right";
    sticky?: boolean;
    hiddenMenuUrls?: string[];
  } = {};
  if (settings?.themeTokensJson) {
    try {
      const parsed = JSON.parse(settings.themeTokensJson) as {
        navbarConfig?: typeof navConfig;
      };
      navConfig = parsed.navbarConfig || {};
    } catch {
      navConfig = {};
    }
  }

  const tagline = navConfig.tagline?.trim() || "";
  const showSearch = navConfig.showSearch !== false;
  const showCta = navConfig.showCta !== false;
  const ctaText = navConfig.ctaText?.trim() || "Book a Call";
  const showSecondaryCta = navConfig.showSecondaryCta !== false;
  const secondaryCtaText = navConfig.secondaryCtaText?.trim() || "Talk to an Expert";
  const secondaryCtaUrl = navConfig.secondaryCtaUrl?.trim() || "/contact";
  const megaMenuPromoTitle = navConfig.megaMenuPromoTitle?.trim() || "Services Built for Real Growth";
  const megaMenuPromoDesc =
    navConfig.megaMenuPromoDesc?.trim() ||
    "Search, paid media, custom web apps, and CRM workflows built around measurable leads and revenue.";
  const megaMenuCtaText = navConfig.megaMenuCtaText?.trim() || "Explore All Services";
  const megaMenuFooterTitle =
    navConfig.megaMenuFooterTitle?.trim() || "Not sure where to start?";
  const megaMenuFooterDesc =
    navConfig.megaMenuFooterDesc?.trim() ||
    "Tell us your goals and we'll recommend the right scope.";
  const megaMenuFooterCtaText =
    navConfig.megaMenuFooterCtaText?.trim() || "Book a Free Consultation";
  const megaMenuFooterCtaUrl =
    navConfig.megaMenuFooterCtaUrl?.trim() || bookingUrl;
  const alignment = navConfig.alignment || "center";
  const isSticky = navConfig.sticky !== false;
  const hiddenSet = new Set(
    (navConfig.hiddenMenuUrls || []).map((u) => u.trim().toLowerCase()),
  );
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";

  const rawLogo =
    settings?.logoUrl ||
    (settings?.logoMediaId
      ? `/api/v1/public/media/${settings.logoMediaId}/download`
      : null);
  const logoUrl = rawLogo
    ? rawLogo.startsWith("http")
      ? rawLogo
      : `${apiBase}${rawLogo.startsWith("/") ? "" : "/"}${rawLogo}`
    : null;

  // 100% Admin-driven navigation items (from Admin -> Menus -> header), excluding deactivated items
  const resolvedMenuItems: PublicMenuItem[] =
    menu?.items && menu.items.length > 0
      ? [...menu.items]
        .filter((item) => !hiddenSet.has((item.url || "").trim().toLowerCase()))
        .map((item) => ({
          ...item,
          children: (item.children || []).filter(
            (c) => !hiddenSet.has((c.url || "").trim().toLowerCase()),
          ),
        }))
        .sort((a, b) => a.displayOrder - b.displayOrder)
      : [];

  const hasDropdown = (item: PublicMenuItem) =>
    Boolean(item.children && item.children.length > 0);

  const getItemDropdownKey = (item: PublicMenuItem) =>
    item.id || item.label;

  return (
    <header className={`${isSticky ? "sticky top-0" : "relative"} z-50 w-full transition-all duration-300`}>
      {/* 1. Dynamic Announcement Bar (Hides smoothly on scroll) */}
      <AnnouncementBar
        announcementBarJson={settings?.announcementBarJson}
        isScrolled={isSticky && isScrolled}
      />

      {/* 2. Main Sticky Header Navigation */}
      <div
        className={`w-full transition-all duration-300 border-b ${isScrolled
          ? "bg-white/95 backdrop-blur-md border-slate-200 shadow-sm"
          : "bg-white border-slate-200/80"
          }`}
      >
        <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-5 h-14 sm:h-16 relative">
          {/* Brand Logo & Wordmark (from Admin -> Site Settings) */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
            aria-label={`${companyName} Homepage`}
          >
            {logoUrl && !logoError ? (
              <img
                src={logoUrl}
                alt={companyName}
                onError={() => setLogoError(true)}
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200 p-0.5 sm:p-1 shadow-2xs"
              />
            ) : (
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-black text-sm sm:text-base shadow-sm shadow-primary/25 group-hover:scale-105 transition-transform duration-200 shrink-0">
                <span className="font-heading">{companyName.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight leading-none group-hover:text-primary transition-colors truncate max-w-[160px] sm:max-w-[260px] md:max-w-none font-heading">
                {companyName}
              </span>
              {tagline && (
                <span className="hidden md:block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5 whitespace-nowrap">
                  {tagline}
                </span>
              )}
            </div>
          </Link>

          {/* Desktop Navigation Links (100% Admin CMS Driven) */}
          <nav
            ref={navRef}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setActiveDropdown(null);
              }
            }}
            className={`hidden lg:flex flex-1 items-center gap-1 xl:gap-1.5 text-[13px] xl:text-sm font-semibold text-slate-700 whitespace-nowrap h-full px-4 ${
              alignment === "left"
                ? "justify-start"
                : alignment === "right"
                  ? "justify-end"
                  : "justify-center"
            }`}
            aria-label="Main Navigation"
          >
            {resolvedMenuItems.map((item, idx) => {
              const isDropdown = hasDropdown(item);
              const dropdownKey = getItemDropdownKey(item);
              const safeId = dropdownKey.replace(/[^a-zA-Z0-9_-]/g, "-");
              const triggerId = `nav-trigger-${safeId}`;
              const panelId = `nav-panel-${safeId}`;
              const isItemActive = Boolean(
                pathname &&
                (pathname === item.url ||
                  (item.url !== "/" && pathname.startsWith(item.url))),
              );

              const handleTopItemKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
                if (resolvedMenuItems.length === 0) return;
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setActiveDropdown(null);
                  topItemRefs.current[(idx + 1) % resolvedMenuItems.length]?.focus();
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setActiveDropdown(null);
                  topItemRefs.current[
                    (idx - 1 + resolvedMenuItems.length) % resolvedMenuItems.length
                  ]?.focus();
                } else if (e.key === "Home") {
                  e.preventDefault();
                  setActiveDropdown(null);
                  topItemRefs.current[0]?.focus();
                } else if (e.key === "End") {
                  e.preventDefault();
                  setActiveDropdown(null);
                  topItemRefs.current[resolvedMenuItems.length - 1]?.focus();
                } else if (e.key === "ArrowDown" && isDropdown) {
                  e.preventDefault();
                  pendingFocusDropdownRef.current = dropdownKey;
                  setActiveDropdown(dropdownKey);
                } else if (e.key === "ArrowUp" && isDropdown && activeDropdown === dropdownKey) {
                  e.preventDefault();
                  setActiveDropdown(null);
                }
              };

              if (isDropdown) {
                const sortedChildren = [...(item.children || [])].sort(
                  (a, b) => a.displayOrder - b.displayOrder,
                );
                const isWide = sortedChildren.length >= 4;
                const isMega =
                  sortedChildren.length >= 9 ||
                  (item.label.toLowerCase().includes("service") && sortedChildren.length >= 3);
                dropdownLinkRefs.current[dropdownKey] = [];
                let linkSlot = 0;

                return (
                  <div
                    key={dropdownKey}
                    className={`${isMega ? "static" : "relative"} shrink-0 h-full flex items-center`}
                    onMouseEnter={() => handleDropdownEnter(dropdownKey)}
                    onMouseLeave={handleDropdownLeave}
                  >
                    <button
                      ref={(el) => {
                        topItemRefs.current[idx] = el;
                        dropdownTriggerRefs.current[dropdownKey] = el;
                      }}
                      id={triggerId}
                      type="button"
                      onKeyDown={handleTopItemKeyDown}
                      className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary relative ${activeDropdown === dropdownKey || isItemActive
                        ? "text-primary bg-primary/10 font-bold"
                        : "hover:text-primary hover:bg-primary/5"
                        }`}
                      aria-expanded={activeDropdown === dropdownKey}
                      aria-haspopup="true"
                      aria-controls={panelId}
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === dropdownKey ? null : dropdownKey,
                        )
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === dropdownKey
                          ? "rotate-180 text-primary"
                          : "text-slate-400"
                          }`}
                      />
                    </button>

                    <AnimatePresence>
                      {activeDropdown === dropdownKey && (
                        <motion.div
                          key={panelId}
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={isReduced ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.985 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          style={{ transformOrigin: "top center" }}
                          onKeyDown={(e) => {
                          const links = (dropdownLinkRefs.current[dropdownKey] || []).filter(
                            Boolean,
                          ) as HTMLAnchorElement[];
                          const currentIdx = links.indexOf(
                            document.activeElement as HTMLAnchorElement,
                          );
                          if (e.key === "Escape") {
                            e.preventDefault();
                            e.stopPropagation();
                            setActiveDropdown(null);
                            topItemRefs.current[idx]?.focus();
                          } else if ((e.key === "ArrowDown" || e.key === "ArrowRight") && links.length > 0) {
                            e.preventDefault();
                            links[(currentIdx + 1) % links.length]?.focus();
                          } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                            e.preventDefault();
                            if (currentIdx <= 0) {
                              setActiveDropdown(null);
                              topItemRefs.current[idx]?.focus();
                            } else {
                              links[currentIdx - 1]?.focus();
                            }
                          } else if (e.key === "Home" && links.length > 0) {
                            e.preventDefault();
                            links[0]?.focus();
                          } else if (e.key === "End" && links.length > 0) {
                            e.preventDefault();
                            links[links.length - 1]?.focus();
                          }
                        }}
                        className={`absolute top-full mt-0 before:content-[''] before:absolute before:-top-2 before:inset-x-0 before:h-2 bg-white rounded-b-2xl rounded-t-none border border-t-0 border-slate-200/90 shadow-[0_24px_60px_-15px_rgba(17,24,39,0.16)] p-5 lg:p-6 z-50 select-none max-h-[78vh] overflow-y-auto whitespace-normal ${
                          isMega
                            ? "inset-x-4 sm:inset-x-6 lg:inset-x-8"
                            : isWide
                              ? "left-0 w-[520px] max-w-[calc(100vw-2rem)]"
                              : "left-0 min-w-[250px]"
                        }`}
                      >
                        {!isMega && (
                          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 px-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              {item.label} ({sortedChildren.length})
                            </span>
                          {item.url && (() => {
                            const slot = linkSlot++;
                            return (
                              <Link
                                ref={(el) => {
                                  dropdownLinkRefs.current[dropdownKey]![slot] = el;
                                }}
                                href={item.url}
                                onClick={() => setActiveDropdown(null)}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover transition-colors rounded-md px-1.5 py-0.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                              >
                                <span>Explore all {item.label}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            );
                          })()}
                          </div>
                        )}
                        {isMega ? (
                          (() => {
                            const growth: PublicMenuItem[] = [];
                            const web: PublicMenuItem[] = [];
                            const automation: PublicMenuItem[] = [];
                            const isWeb = (u: string, l: string) =>
                              /\b(web|ecommerce|software|app|design)\b/.test(`${u} ${l}`.toLowerCase());
                            const isAuto = (u: string, l: string) =>
                              /\b(ai|automation|crm|lead|analytics|reporting)\b/.test(`${u} ${l}`.toLowerCase());

                            sortedChildren.forEach((child) => {
                              if (isAuto(child.url || "", child.label || "")) {
                                automation.push(child);
                              } else if (isWeb(child.url || "", child.label || "")) {
                                web.push(child);
                              } else {
                                growth.push(child);
                              }
                            });

                            const hasAllGroups =
                              growth.length > 0 && web.length > 0 && automation.length > 0;
                            const columns = hasAllGroups
                              ? [
                                  {
                                    title: "Digital Growth",
                                    description: "Search, paid media, and conversion work focused on qualified leads.",
                                    icon: BarChart3,
                                    items: growth,
                                  },
                                  {
                                    title: "Web & Engineering",
                                    description: "Websites, web apps, and e-commerce built for speed and clarity.",
                                    icon: Code2,
                                    items: web,
                                  },
                                  {
                                    title: "AI, CRM & Analytics",
                                    description: "Lead routing, CRM setup, and tracking that ties spend to pipeline.",
                                    icon: Cpu,
                                    items: automation,
                                  },
                                ]
                              : [
                                  {
                                    title: "Digital Growth",
                                    description: "Search, paid media, and conversion work focused on qualified leads.",
                                    icon: BarChart3,
                                    items: sortedChildren.slice(0, Math.ceil(sortedChildren.length / 3)),
                                  },
                                  {
                                    title: "Web & Engineering",
                                    description: "Websites, web apps, and e-commerce built for speed and clarity.",
                                    icon: Code2,
                                    items: sortedChildren.slice(
                                      Math.ceil(sortedChildren.length / 3),
                                      Math.ceil((sortedChildren.length * 2) / 3),
                                    ),
                                  },
                                  {
                                    title: "AI, CRM & Analytics",
                                    description: "Lead routing, CRM setup, and tracking that ties spend to pipeline.",
                                    icon: Cpu,
                                    items: sortedChildren.slice(Math.ceil((sortedChildren.length * 2) / 3)),
                                  },
                                ];

                            return (
                              <div className="flex flex-col lg:flex-row gap-6 whitespace-normal">
                                {/* Left Featured Card */}
                                <div className="w-full lg:w-[236px] shrink-0 rounded-xl bg-primary/[0.06] border border-primary/15 p-5 flex flex-col justify-between relative overflow-hidden">
                                  <svg
                                    aria-hidden="true"
                                    viewBox="0 0 220 110"
                                    className="absolute -bottom-2 -right-2 w-48 h-24 text-primary/15 pointer-events-none"
                                    fill="currentColor"
                                  >
                                    <path d="M0 95 C 45 55, 85 110, 140 60 C 175 30, 200 45, 220 15 L 220 110 L 0 110 Z" />
                                  </svg>

                                  <div className="relative z-10 space-y-3">
                                    <div className="w-10 h-10 rounded-xl bg-white border border-primary/15 shadow-2xs flex items-center justify-center text-primary">
                                      <BarChart3 className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug tracking-tight">
                                      {megaMenuPromoTitle}
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed">
                                      {megaMenuPromoDesc}
                                    </p>
                                  </div>

                                  <div className="relative z-10 pt-5">
                                    {(() => {
                                      const slot = linkSlot++;
                                      return (
                                        <Link
                                          ref={(el) => {
                                            dropdownLinkRefs.current[dropdownKey]![slot] = el;
                                          }}
                                          href={item.url || "/services"}
                                          onClick={() => setActiveDropdown(null)}
                                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-semibold shadow-xs transition-all group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                                        >
                                          <span>{megaMenuCtaText}</span>
                                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                        </Link>
                                      );
                                    })()}
                                  </div>
                                </div>

                                {/* Right Side: 3 Service Columns + Bottom Consultation Strip */}
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                  <div className="grid grid-cols-3 divide-x divide-slate-100">
                                    {columns.map((col) => {
                                      const ColIcon = col.icon;
                                      return (
                                        <div key={col.title} className="px-4 first:pl-0 last:pr-0 flex flex-col">
                                          <div className="flex items-start gap-2.5 pb-3 mb-2 border-b border-slate-100">
                                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary shrink-0 mt-0.5">
                                              <ColIcon className="w-4 h-4" />
                                            </span>
                                            <div className="min-w-0">
                                              <div className="text-[13px] font-bold text-slate-900 leading-tight">
                                                {col.title}
                                              </div>
                                              <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                                                {col.description}
                                              </p>
                                            </div>
                                          </div>
                                          <div className="space-y-0.5">
                                            {col.items.map((child) => {
                                              const slot = linkSlot++;
                                              const ItemIcon = getServiceLinkIcon(child.label);
                                              return (
                                                <Link
                                                  ref={(el) => {
                                                    dropdownLinkRefs.current[dropdownKey]![slot] = el;
                                                  }}
                                                  key={child.id || child.url}
                                                  href={child.url}
                                                  onClick={() => setActiveDropdown(null)}
                                                  className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[13px] font-medium text-slate-700 hover:text-primary hover:bg-primary/[0.06] transition-colors group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                                                >
                                                  <span className="flex items-center gap-2 min-w-0">
                                                    <ItemIcon className="w-3.5 h-3.5 text-primary/75 group-hover:text-primary shrink-0 transition-colors" />
                                                    <span className="leading-snug">{child.label}</span>
                                                  </span>
                                                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                                                </Link>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  {/* Bottom Consultation Strip */}
                                  <div className="mt-4 px-4 py-3 rounded-xl bg-slate-50/90 border border-slate-100 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary shrink-0">
                                        <Rocket className="w-4 h-4" />
                                      </span>
                                      <div className="min-w-0">
                                        <div className="text-xs font-semibold text-slate-900">
                                          {megaMenuFooterTitle}
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                          {megaMenuFooterDesc}
                                        </div>
                                      </div>
                                    </div>
                                    {(() => {
                                      const slot = linkSlot++;
                                      return (
                                        <Link
                                          ref={(el) => {
                                            dropdownLinkRefs.current[dropdownKey]![slot] = el;
                                          }}
                                          href={megaMenuFooterCtaUrl}
                                          onClick={() => setActiveDropdown(null)}
                                          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 hover:border-primary px-4 py-2 text-xs font-semibold text-slate-800 hover:text-primary shadow-2xs transition-all shrink-0 group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                                        >
                                          <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                                          <span>{megaMenuFooterCtaText}</span>
                                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                        </Link>
                                      );
                                    })()}
                                  </div>
                                </div>
                              </div>
                            );
                          })()
                        ) : (
                          <div className={isWide ? "grid grid-cols-2 gap-2" : "space-y-1"}>
                            {sortedChildren.map((child) => {
                              const slot = linkSlot++;
                              return (
                                <Link
                                  ref={(el) => {
                                    dropdownLinkRefs.current[dropdownKey]![slot] = el;
                                  }}
                                  key={child.id || child.url}
                                  href={child.url}
                                  onClick={() => setActiveDropdown(null)}
                                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-transparent text-[13px] font-semibold text-slate-700 hover:text-primary hover:bg-primary/5 hover:border-primary/20 transition-all group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-primary transition-colors shrink-0" />
                                  <span className="leading-snug">{child.label}</span>
                                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-primary transition-all shrink-0" />
                                </Link>
                              );
                            })}
                          </div>
                        )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <div
                  key={dropdownKey}
                  className="relative shrink-0 h-full flex items-center"
                >
                  <Link
                    ref={(el) => {
                      topItemRefs.current[idx] = el;
                    }}
                    href={item.url}
                    onKeyDown={handleTopItemKeyDown}
                    className={`px-3.5 py-2 rounded-lg flex items-center transition-all whitespace-nowrap shrink-0 relative hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${isItemActive ? "text-primary bg-primary/8 font-bold" : "hover:bg-primary/5"
                      }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Right Action Tools: Search + Talk to Our Team + Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            {showSearch && (
              <Link
                href="/search"
                aria-label="Search site"
                title="Search"
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full text-slate-600 hover:text-primary hover:bg-primary/5 hover:border-primary/30 transition-all border border-slate-200/80 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Search className="w-4 h-4 shrink-0" />
              </Link>
            )}

            {showSecondaryCta && (
              <Link
                href={secondaryCtaUrl}
                className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-primary/35 bg-white text-slate-800 hover:border-primary hover:text-primary hover:bg-primary/5 text-xs font-semibold transition-all duration-200 shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{secondaryCtaText}</span>
              </Link>
            )}

            {showCta && (
              <Link
                href={bookingUrl}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-[13px] font-semibold text-primary-foreground shadow-xs hover:shadow-md active:scale-[0.98] transition-all whitespace-nowrap shrink-0 group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}

            {/* Mobile/Tablet Hamburger Drawer Trigger */}
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-700 hover:text-primary hover:bg-slate-100 transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              aria-label="Open Mobile Menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ACCESSIBLE MOBILE & TABLET NAVIGATION DRAWER (100% Admin Driven) */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          ref={mobileDrawerRef}
          className="fixed inset-0 z-[60] lg:hidden animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setMobileMenuOpen(false);
              return;
            }
            if (e.key === "Tab" && mobileDrawerRef.current) {
              const focusables = Array.from(
                mobileDrawerRef.current.querySelectorAll<HTMLElement>(
                  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ),
              );
              if (focusables.length === 0) return;
              const first = focusables[0];
              const last = focusables[focusables.length - 1];
              if (!first || !last) return;
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }
          }}
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl p-5 sm:p-6 flex flex-col justify-between overflow-y-auto border-l border-slate-200 animate-in slide-in-from-right duration-250">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black text-sm shadow-sm">
                    {companyName.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-black text-slate-900 text-sm tracking-tight font-heading">
                    {companyName}
                  </span>
                </div>
                <button
                  ref={mobileCloseBtnRef}
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {showSearch && (
                <Link
                  href="/search"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 w-full py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-primary/5 border border-slate-200 text-sm font-semibold text-slate-700 hover:text-primary transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Search className="w-4 h-4 text-primary shrink-0" />
                  <span>Search site</span>
                </Link>
              )}

              <div className="space-y-1 text-sm font-bold text-slate-800">
                {resolvedMenuItems.map((item) => {
                  const isDropdown = hasDropdown(item);
                  const dropdownKey = getItemDropdownKey(item);

                  if (isDropdown) {
                    const sortedChildren = [...(item.children || [])].sort(
                      (a, b) => a.displayOrder - b.displayOrder,
                    );
                    return (
                      <div key={dropdownKey}>
                        <button
                          type="button"
                          onClick={() =>
                            setMobileAccordion(
                              mobileAccordion === dropdownKey ? null : dropdownKey,
                            )
                          }
                          aria-expanded={mobileAccordion === dropdownKey}
                          className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-50 transition cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${mobileAccordion === dropdownKey
                              ? "rotate-180 text-primary"
                              : "text-slate-400"
                              }`}
                          />
                        </button>

                        {mobileAccordion === dropdownKey && (
                          <div className="pl-3 pr-2 py-2 border-l-2 border-primary/40 ml-3 text-xs space-y-1">
                            {item.url && (
                              <Link
                                href={item.url}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center justify-between py-1.5 px-1 rounded-md font-bold text-primary hover:text-primary-hover transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                              >
                                <span>Explore all {item.label}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            {sortedChildren.map((child) => (
                              <Link
                                key={child.id || child.url}
                                href={child.url}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block py-1.5 px-1 rounded-md text-slate-600 hover:text-primary transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={dropdownKey}
                      href={item.url}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-primary transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {showCta && (
              <div className="pt-6 border-t border-slate-200 space-y-2.5">
                <Link
                  href={bookingUrl}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover py-3 text-xs font-bold text-primary-foreground shadow-sm transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{ctaText}</span>
                </Link>

                {settings?.legalName && (
                  <div className="text-center text-[11px] text-slate-500 pt-1">
                    {settings.legalName}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
