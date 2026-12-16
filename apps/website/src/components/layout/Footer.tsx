/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import type { PublicSiteSettings, PublicMenu } from "../../lib/cms";
import { siteConfig, isRealValue } from "../../content/site.config";
import { getStoredUtmParameters } from "../../lib/utm";
import {
  ArrowRight,
  Send,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Loader2,
  ShieldCheck,
  ChevronRight,
  Layers,
  Building2,
  Users,
  Zap,
  Lock,
  Headphones,
} from "lucide-react";

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  linkedin: (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  ),
  twitter: (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  x: (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  instagram: (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  ),
  facebook: (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
  youtube: (
    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
};

export const Footer: React.FC<{
  settings?: PublicSiteSettings | null;
  menu?: PublicMenu | null;
}> = ({ settings, menu }) => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [timeTrapToken, setTimeTrapToken] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [dynamicFooterMenu, setDynamicFooterMenu] = useState<PublicMenu | null>(menu ?? null);

  const companyName = settings?.companyName || siteConfig.company.brandName;
  const legalName =
    settings?.legalName ||
    (isRealValue(siteConfig.company.legalName)
      ? siteConfig.company.legalName
      : `${companyName} Digital Marketing Agency`);

  const rawPhone =
    settings?.supportPhone ||
    (isRealValue(siteConfig.contact.phone) ? siteConfig.contact.phone : null);
  const supportPhone =
    rawPhone && !/placeholder/i.test(rawPhone) ? rawPhone : null;

  const rawEmail =
    settings?.supportEmail ||
    (isRealValue(siteConfig.contact.email) ? siteConfig.contact.email : null);
  const supportEmail =
    rawEmail && !/@example\.com$/i.test(rawEmail.trim()) && !/placeholder/i.test(rawEmail)
      ? rawEmail
      : null;

  const rawAddress =
    settings?.address ||
    (isRealValue(siteConfig.contact.address.city) &&
    isRealValue(siteConfig.contact.address.state)
      ? `${siteConfig.contact.address.city}, ${siteConfig.contact.address.state}, ${siteConfig.contact.address.country}`
      : null);
  const address =
    rawAddress && !/placeholder/i.test(rawAddress) ? rawAddress : null;

  let siteControls: {
    footerDescription?: string;
    businessHours?: string;
    copyrightText?: string;
    brandSubtitle?: string;
    newsletterTitle?: string;
    newsletterSubtitle?: string;
    footerTrustItems?: Array<{ title?: string; subtitle?: string }>;
  } = {};
  if (settings?.sectionVisibilityJson) {
    try {
      siteControls = JSON.parse(settings.sectionVisibilityJson);
    } catch {
      // safe fallback
    }
  }

  const footerDescription =
    siteControls.footerDescription?.trim() || siteConfig.company.description;
  const workingHours = siteControls.businessHours?.trim() || null;
  const copyrightText = siteControls.copyrightText?.trim() || null;
  const brandSubtitle =
    siteControls.brandSubtitle?.trim() || "Digital Growth Partner";
  const newsletterTitle =
    siteControls.newsletterTitle?.trim() || "Weekly Growth Insights";
  const newsletterSubtitle =
    siteControls.newsletterSubtitle?.trim() ||
    "Get practical marketing tips, strategies, and updates.";
  const defaultTrustItems = [
    { title: "100% Client-Owned", subtitle: "Your data, always yours" },
    { title: "Performance Focused", subtitle: "Measurable growth & ROI" },
    { title: "Secure & Compliant", subtitle: "Industry-standard security" },
    { title: "Dedicated Support", subtitle: "Real experts, real help" },
  ];
  const trustItems =
    Array.isArray(siteControls.footerTrustItems) &&
    siteControls.footerTrustItems.length > 0
      ? siteControls.footerTrustItems.slice(0, 4).map((it, idx) => ({
          title: it.title?.trim() || defaultTrustItems[idx]?.title || "",
          subtitle: it.subtitle?.trim() || defaultTrustItems[idx]?.subtitle || "",
        }))
      : defaultTrustItems;
  const bookingUrl = settings?.bookingUrl || "/book-a-call";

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

  useEffect(() => {
    let mounted = true;
    fetch(`${apiBase}/api/v1/public/forms/contact`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.timeTrapToken) {
          setTimeTrapToken(data.timeTrapToken);
        }
      })
      .catch(() => {
        // Silent; submit handler will still attempt fallback
      });
    if (!menu) {
      fetch(`${apiBase}/api/v1/public/menus/footer`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: PublicMenu | null) => {
          if (mounted && data?.items?.length) {
            setDynamicFooterMenu(data);
          }
        })
        .catch(() => {
          // Silent fallback to siteConfig
        });
    }
    return () => {
      mounted = false;
    };
  }, [apiBase, menu]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError("Please enter a valid email address.");
      return;
    }

    setNewsletterError(null);
    setIsSubscribing(true);
    try {
      const utm = getStoredUtmParameters();
      const res = await fetch(`${apiBase}/api/v1/public/forms/contact/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Newsletter Subscriber",
          email: trimmed,
          region: (settings?.defaultRegion || "in").toLowerCase(),
          consentGiven: true,
          consentWordingVersion: "v1.0-newsletter",
          customFields: {
            inquiryType: "newsletter",
            landingPageUrl:
              utm.landingPageUrl ||
              (typeof window !== "undefined" ? window.location.href : undefined),
          },
          utmSource: utm.utmSource || undefined,
          utmMedium: utm.utmMedium || undefined,
          utmCampaign: utm.utmCampaign || undefined,
          utmTerm: utm.utmTerm || undefined,
          utmContent: utm.utmContent || undefined,
          referrerUrl: utm.referrerUrl || undefined,
          timeTrapToken: timeTrapToken || undefined,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as { error?: string } | null;
        setNewsletterError(errData?.error || "Unable to subscribe right now. Please try again.");
        return;
      }

      setSubscribed(true);
      setNewsletterEmail("");
      toast.success(`Subscribed to ${companyName} Growth Insights!`);
    } catch {
      setNewsletterError("Network error while subscribing. Please try again.");
    } finally {
      setIsSubscribing(false);
    }
  };

  // Merge dynamic socialLinksJson from Admin Settings with siteConfig.social fallback
  let parsedSocials: Record<string, string> = {};
  if (settings?.socialLinksJson) {
    try {
      const parsed = JSON.parse(settings.socialLinksJson);
      if (parsed && typeof parsed === "object") parsedSocials = parsed;
    } catch {
      // safe fallback
    }
  }
  const mergedSocials = { ...siteConfig.social, ...parsedSocials };
  const activeSocials = Object.entries(mergedSocials).filter(([, url]) =>
    isRealValue(url),
  );

  const activeFooterMenu = menu ?? dynamicFooterMenu;
  const sortedMenuItems = activeFooterMenu?.items
    ? [...activeFooterMenu.items]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((item) => ({
          ...item,
          children: [...(item.children || [])].sort(
            (a, b) => a.displayOrder - b.displayOrder,
          ),
        }))
    : [];
  const columnItems = sortedMenuItems.filter((i) => i.children.length > 0);
  const flatItems = sortedMenuItems.filter((i) => i.children.length === 0);

  return (
    <footer className="border-t border-white/15 bg-[var(--nexora-footer-bg)] text-slate-300 text-xs relative overflow-hidden pb-16 sm:pb-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/20"
      />
      {/* Subtle Theme-Tinted Ambient Waves & Glows */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        className="pointer-events-none absolute top-0 left-0 w-72 sm:w-96 h-36 opacity-20"
        fill="none"
      >
        <path
          d="M0 0 L340 0 C250 75 140 120 0 150 Z"
          fill="var(--nexora-primary, #2563EB)"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 420 180"
        className="pointer-events-none absolute bottom-10 right-0 w-72 sm:w-96 h-36 opacity-20"
        fill="none"
      >
        <path
          d="M420 180 L40 180 C160 125 270 50 420 0 Z"
          fill="var(--nexora-primary, #2563EB)"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[220px] bg-primary/15 blur-[120px] rounded-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-24 w-[420px] h-[220px] bg-primary/15 blur-[120px] rounded-full"
      />

      <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Brand + Socials + Newsletter Card (Span 4) */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 group rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`${companyName} Home`}
            >
              {logoUrl && !logoError ? (
                <img
                  src={logoUrl}
                  alt={companyName}
                  onError={() => setLogoError(true)}
                  className="w-9 h-9 object-contain rounded-xl bg-white border border-white/20 p-1 shadow-xs"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-base shadow-sm">
                  {companyName.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <span className="font-heading font-bold text-white text-lg tracking-tight group-hover:text-primary transition-colors block leading-none">
                  {companyName}
                </span>
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-slate-300/85 block mt-1">
                  {brandSubtitle}
                </span>
              </div>
            </Link>

            <p className="text-slate-300/90 text-xs leading-relaxed max-w-sm">
              {footerDescription}
            </p>

            {/* Compact Contact Row (Only real ones shown) */}
            {(supportPhone || supportEmail || address || workingHours) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                {supportPhone && (
                  <a
                    href={`tel:${supportPhone}`}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{supportPhone}</span>
                  </a>
                )}
                {supportEmail && (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{supportEmail}</span>
                  </a>
                )}
                {address && (
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{address}</span>
                  </span>
                )}
                {workingHours && (
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{workingHours}</span>
                  </span>
                )}
              </div>
            )}

            {activeSocials.length > 0 && (
              <div className="flex items-center gap-2">
                {activeSocials.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-primary text-slate-300 hover:text-primary-foreground flex items-center justify-center border border-white/10 hover:border-primary transition-all text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label={platform}
                  >
                    {SOCIAL_ICONS[platform.toLowerCase()] || platform.charAt(0).toUpperCase()}
                  </a>
                ))}
              </div>
            )}

            {/* Glassmorphic Newsletter Card */}
            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 max-w-sm space-y-3 shadow-lg shadow-black/20">
              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </span>
                <div>
                  <label
                    htmlFor="footer-newsletter-email"
                    className="text-xs font-bold text-white block leading-snug"
                  >
                    {newsletterTitle}
                  </label>
                  <p className="text-[11px] text-slate-300/85 mt-0.5 leading-snug">
                    {newsletterSubtitle}
                  </p>
                </div>
              </div>

              {subscribed ? (
                <div className="text-[11px] text-white font-semibold flex items-center gap-1.5 bg-primary/20 border border-primary/35 rounded-lg px-2.5 py-2">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-primary" /> Subscribed successfully!
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-1.5">
                  <div className="flex items-center gap-1.5 bg-black/25 border border-white/10 rounded-xl p-1 focus-within:border-primary/60 transition-colors">
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError(null);
                      }}
                      aria-invalid={Boolean(newsletterError)}
                      aria-describedby={newsletterError ? "footer-newsletter-error" : undefined}
                      placeholder="Enter your email address"
                      className="w-full bg-transparent px-2.5 py-1.5 text-xs text-white placeholder-slate-300/70 border-0 focus:outline-none focus:ring-0"
                    />
                    <button
                      type="submit"
                      disabled={isSubscribing}
                      aria-label="Subscribe"
                      className="bg-primary hover:bg-primary-hover text-primary-foreground border border-white/20 font-bold p-2 rounded-lg transition shrink-0 cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {isSubscribing ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  {newsletterError && (
                    <p id="footer-newsletter-error" role="alert" className="text-[11px] font-medium text-rose-300">
                      {newsletterError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Right Side: 3 Link Columns + Bottom Trust Highlights (Span 8) */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
              {/* Column 1 & 2: Dynamic or Fallback Services + Industries */}
              {columnItems.length > 0 ? (
                columnItems.slice(0, 2).map((col, colIdx) => {
                  const ColIcon = colIdx === 0 ? Layers : Building2;
                  return (
                    <div key={col.id} className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center shrink-0">
                          <ColIcon className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <span className="font-heading font-bold text-white text-sm block leading-none">
                            {col.label}
                          </span>
                          <span className="block h-0.5 w-7 bg-gradient-to-r from-white/70 to-transparent rounded-full mt-1.5" />
                        </div>
                      </div>
                      <ul className="space-y-2 text-slate-300">
                        {col.children.slice(0, 6).map((link) => (
                          <li key={link.id}>
                            <Link
                              href={link.url || "/"}
                              className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                              <span className="truncate">{link.label}</span>
                              <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                            </Link>
                          </li>
                        ))}
                        {col.label.toLowerCase().includes("service") && (
                          <li>
                            <Link
                              href="/services"
                              className="inline-flex items-center gap-1 text-white hover:underline font-semibold rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                              <span>All Services</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </li>
                        )}
                      </ul>
                    </div>
                  );
                })
              ) : (
                <>
                  {/* Fallback Services */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/25 text-primary flex items-center justify-center shrink-0">
                        <Layers className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <span className="font-heading font-bold text-white text-sm block leading-none">
                          Services
                        </span>
                        <span className="block h-0.5 w-7 bg-gradient-to-r from-primary to-transparent rounded-full mt-1.5" />
                      </div>
                    </div>
                    <ul className="space-y-2 text-slate-300">
                      {siteConfig.services.slice(0, 6).map((srv) => (
                        <li key={srv.slug}>
                          <Link
                            href={`/services/${srv.slug}`}
                            className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          >
                            <span className="truncate">{srv.title}</span>
                            <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link
                          href="/services"
                          className="inline-flex items-center gap-1 text-primary hover:underline font-semibold rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>All Services</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Fallback Industries */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/25 text-primary flex items-center justify-center shrink-0">
                        <Building2 className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <span className="font-heading font-bold text-white text-sm block leading-none">
                          Industries
                        </span>
                        <span className="block h-0.5 w-7 bg-gradient-to-r from-primary to-transparent rounded-full mt-1.5" />
                      </div>
                    </div>
                    <ul className="space-y-2 text-slate-300">
                      {siteConfig.industries.slice(0, 6).map((ind) => (
                        <li key={ind.slug}>
                          <Link
                            href={`/industries/${ind.slug}`}
                            className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          >
                            <span className="truncate">{ind.name}</span>
                            <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {/* Column 3: Company */}
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center shrink-0">
                    <Users className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <span className="font-heading font-bold text-white text-sm block leading-none">
                      Company
                    </span>
                    <span className="block h-0.5 w-7 bg-gradient-to-r from-white/70 to-transparent rounded-full mt-1.5" />
                  </div>
                </div>
                <ul className="space-y-2 text-slate-300">
                  {flatItems.length > 0 ? (
                    flatItems.slice(0, 6).map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.url || "/"}
                          className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span className="truncate">{item.label}</span>
                          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      </li>
                    ))
                  ) : (
                    <>
                      <li>
                        <Link
                          href="/about"
                          className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>About {companyName}</span>
                          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/industries"
                          className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>Industries</span>
                          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/free-audit"
                          className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>Free Growth Audit</span>
                          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={bookingUrl}
                          className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>Book a Strategy Call</span>
                          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/contact"
                          className="group flex items-center justify-between gap-2 hover:text-white transition-colors font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span>Contact Us</span>
                          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            {/* 4-Item Trust Highlights Bar */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-4">
              {trustItems.map((item, idx) => {
                const TrustIcon = [ShieldCheck, Zap, Lock, Headphones][idx % 4] ?? ShieldCheck;
                return (
                  <div key={idx} className="flex items-start gap-2.5">
                    <TrustIcon className="w-4.5 h-4.5 text-white/90 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[11.5px] font-bold text-white leading-snug">
                        {item.title}
                      </div>
                      <div className="text-[10.5px] text-slate-300/85">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Single-Line Legal & Trust Bar */}
      <div className="border-t border-white/10 bg-black/25 py-4 relative z-10">
        <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-300 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="font-medium text-slate-200">
              {copyrightText || `© ${new Date().getFullYear()} ${legalName}. All rights reserved.`}
            </span>
            <span aria-hidden="true">&bull;</span>
            <Link
              href="/privacy"
              className="hover:text-white transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">&bull;</span>
            <Link
              href="/terms"
              className="hover:text-white transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Terms of Service
            </Link>
            <span aria-hidden="true">&bull;</span>
            <Link
              href="/cookies"
              className="hover:text-white transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Cookie Policy
            </Link>
            <span aria-hidden="true">&bull;</span>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new Event("nexora_open_cookie_preferences"));
                }
              }}
              className="hover:text-white transition-colors cursor-pointer text-[11px] underline underline-offset-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Cookie Settings
            </button>
          </div>

          <div className="inline-flex items-center gap-3 text-[11px] font-medium text-slate-300 shrink-0">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-primary" />
              100% Client-Owned
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
