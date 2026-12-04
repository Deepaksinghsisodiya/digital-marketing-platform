import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Manrope, Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getLocale } from "next-intl/server";
import { CookieBanner } from "../components/layout/CookieBanner";
import { TrackingScripts } from "../components/layout/TrackingScripts";
import { MobileStickyBar } from "../components/layout/MobileStickyBar";
import { FloatingWhatsApp } from "../components/layout/FloatingWhatsApp";
import { BackToTop } from "../components/layout/BackToTop";
import { ExitIntentOffer } from "../components/layout/ExitIntentOffer";
import { ToastProvider } from "../components/ui/ToastProvider";
import { ScrollProgressBar } from "../components/motion/ScrollProgressBar";
import { getPublicSiteSettings } from "../lib/cms";
import {
  sanitizeGscToken,
  sanitizeGtmId,
  type TrackingCodesConfig,
} from "../components/layout/trackingValidation";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const company = settings?.companyName || "Nexora";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let defaultOgImageUrl: string | undefined;
  if (settings?.sectionVisibilityJson) {
    try {
      const parsed = JSON.parse(settings.sectionVisibilityJson);
      if (typeof parsed.defaultOgImageUrl === "string" && parsed.defaultOgImageUrl.trim()) {
        defaultOgImageUrl = parsed.defaultOgImageUrl.trim();
      }
    } catch {
      // safe fallback
    }
  }
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${company} | Enterprise Digital Marketing & Growth Platform`,
      template: `%s | ${company}`,
    },
    description:
      "A unified enterprise digital marketing and growth execution platform.",
    icons: settings?.faviconUrl ? { icon: settings.faviconUrl } : undefined,
    openGraph: {
      title: `${company} | Enterprise Digital Marketing & Growth Platform`,
      description:
        "A unified enterprise digital marketing and growth execution platform.",
      type: "website",
      siteName: company,
      url: siteUrl,
      images: defaultOgImageUrl ? [{ url: defaultOgImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${company} | Enterprise Digital Marketing & Growth Platform`,
      description:
        "A unified enterprise digital marketing and growth execution platform.",
      images: defaultOgImageUrl ? [defaultOgImageUrl] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();
  const settings = await getPublicSiteSettings();

  let trackingCodes: TrackingCodesConfig = {};

  let animationMode: "full" | "reduced" | "off" = "full";
  const ALLOWED_ANIMATION_MODES = new Set<"full" | "reduced" | "off">([
    "full",
    "reduced",
    "off",
  ]);
  let siteControls: {
    showWhatsAppWidget?: boolean;
    showMobileStickyBar?: boolean;
    showExitIntentOffer?: boolean;
    showCookieBanner?: boolean;
    cookieBannerTitle?: string;
    cookieBannerMessage?: string;
  } = {};

  if (settings?.sectionVisibilityJson) {
    try {
      siteControls = JSON.parse(settings.sectionVisibilityJson);
    } catch {
      // safe fallback
    }
  }

  if (settings?.trackingCodesJson) {
    try {
      trackingCodes = JSON.parse(settings.trackingCodesJson);
    } catch {
      // safe fallback
    }
  }

  const validGscToken = sanitizeGscToken(trackingCodes.searchConsoleVerification);
  const validGtmId = sanitizeGtmId(trackingCodes.gtmContainerId);

  const hexToRgbChannels = (hex: string): string | null => {
    const clean = hex.trim().replace(/^#/, "");
    if (clean.length === 3 || clean.length === 4) {
      const r = parseInt(clean.charAt(0) + clean.charAt(0), 16);
      const g = parseInt(clean.charAt(1) + clean.charAt(1), 16);
      const b = parseInt(clean.charAt(2) + clean.charAt(2), 16);
      if ([r, g, b].every((n) => !Number.isNaN(n))) return `${r} ${g} ${b}`;
    } else if (clean.length === 6 || clean.length === 8) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      if ([r, g, b].every((n) => !Number.isNaN(n))) return `${r} ${g} ${b}`;
    }
    return null;
  };

  let dynamicThemeCss = "";
  if (settings?.themeTokensJson) {
    try {
      const parsedTheme = JSON.parse(settings.themeTokensJson) as Record<string, unknown>;
      if (
        typeof parsedTheme?.animationMode === "string" &&
        ALLOWED_ANIMATION_MODES.has(
          parsedTheme.animationMode as "full" | "reduced" | "off",
        )
      ) {
        animationMode = parsedTheme.animationMode as "full" | "reduced" | "off";
      }
      const hexOk = (v: unknown) =>
        typeof v === "string" && /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v.trim());
      const vars: string[] = [];
      let resolvedPrimary: string | null = null;
      let resolvedAccent: string | null = null;

      if (hexOk(parsedTheme.primaryColor)) {
        const p = (parsedTheme.primaryColor as string).trim();
        resolvedPrimary = p;
        vars.push(`--nexora-primary:${p};--nexora-ring:${p};--nexora-selection:${p};--nexora-blue:${p};--nexora-purple:${p};--nexora-emerald:${p};`);
        const rgb = hexToRgbChannels(p);
        if (rgb) {
          vars.push(`--nexora-primary-rgb:${rgb};--nexora-glow:rgba(${rgb.replace(/ /g, ",")},0.25);`);
        }
      }
      if (hexOk(parsedTheme.primaryHoverColor)) {
        const ph = (parsedTheme.primaryHoverColor as string).trim();
        vars.push(`--nexora-primary-hover:${ph};--nexora-primary-active:${ph};`);
      } else if (resolvedPrimary) {
        vars.push(`--nexora-primary-hover:color-mix(in srgb, ${resolvedPrimary} 88%, black);--nexora-primary-active:color-mix(in srgb, ${resolvedPrimary} 78%, black);`);
      }
      if (hexOk(parsedTheme.accentColor)) {
        const a = (parsedTheme.accentColor as string).trim();
        resolvedAccent = a;
        vars.push(`--nexora-accent:${a};--nexora-cyan:${a};--nexora-teal:${a};`);
        const rgb = hexToRgbChannels(a);
        if (rgb) {
          vars.push(`--nexora-accent-rgb:${rgb};`);
        }
      } else if (resolvedPrimary) {
        resolvedAccent = resolvedPrimary;
        vars.push(`--nexora-accent:${resolvedPrimary};--nexora-cyan:${resolvedPrimary};--nexora-teal:${resolvedPrimary};`);
        const rgb = hexToRgbChannels(resolvedPrimary);
        if (rgb) {
          vars.push(`--nexora-accent-rgb:${rgb};`);
        }
      }
      if (resolvedPrimary || resolvedAccent) {
        const gStart = resolvedPrimary || "#2563EB";
        const gEnd = resolvedAccent || resolvedPrimary || "#3B82F6";
        vars.push(`--nexora-gradient-brand:linear-gradient(135deg, ${gStart} 0%, ${gEnd} 100%);`);
      }
      if (hexOk(parsedTheme.backgroundColor)) {
        const bg = (parsedTheme.backgroundColor as string).trim();
        vars.push(`--nexora-background:${bg};--nexora-card:${bg};`);
        const rgb = hexToRgbChannels(bg);
        if (rgb) {
          vars.push(`--nexora-background-rgb:${rgb};--nexora-card-rgb:${rgb};`);
        }
      }
      if (hexOk(parsedTheme.surfaceColor)) {
        const sf = (parsedTheme.surfaceColor as string).trim();
        vars.push(`--nexora-surface:${sf};`);
        const rgb = hexToRgbChannels(sf);
        if (rgb) {
          vars.push(`--nexora-surface-rgb:${rgb};`);
        }
      }
      if (hexOk(parsedTheme.headingColor)) {
        const h = (parsedTheme.headingColor as string).trim();
        vars.push(`--nexora-ink:${h};--nexora-foreground:${h};`);
        const rgb = hexToRgbChannels(h);
        if (rgb) {
          vars.push(`--nexora-foreground-rgb:${rgb};`);
        }
      }
      if (hexOk(parsedTheme.bodyColor)) {
        vars.push(`--nexora-body:${(parsedTheme.bodyColor as string).trim()};`);
      }
      if (hexOk(parsedTheme.borderColor)) {
        vars.push(`--nexora-border:${(parsedTheme.borderColor as string).trim()};`);
      }
      if (hexOk(parsedTheme.footerColor)) {
        vars.push(`--nexora-footer-bg:${(parsedTheme.footerColor as string).trim()};`);
      }
      const headingFontMap: Record<string, string> = {
        "Plus Jakarta Sans": "var(--font-heading), sans-serif",
        Manrope: "var(--font-manrope), sans-serif",
        Sora: "var(--font-sora), sans-serif",
        Inter: "var(--font-sans), sans-serif",
      };
      const bodyFontMap: Record<string, string> = {
        Inter: "var(--font-sans), sans-serif",
        "Plus Jakarta Sans": "var(--font-heading), sans-serif",
        "DM Sans": "var(--font-dm-sans), sans-serif",
      };
      if (typeof parsedTheme.headingFont === "string" && headingFontMap[parsedTheme.headingFont]) {
        vars.push(`--nexora-font-heading:${headingFontMap[parsedTheme.headingFont]};`);
      }
      if (typeof parsedTheme.bodyFont === "string" && bodyFontMap[parsedTheme.bodyFont]) {
        vars.push(`--nexora-font-sans:${bodyFontMap[parsedTheme.bodyFont]};`);
      }
      if (parsedTheme.radiusScale === "sharp") {
        vars.push(`--nexora-radius-md:0.375rem;--nexora-radius-lg:0.5rem;--nexora-radius-xl:0.5rem;`);
      } else if (parsedTheme.radiusScale === "rounded") {
        vars.push(`--nexora-radius-md:0.75rem;--nexora-radius-lg:1rem;--nexora-radius-xl:1.5rem;`);
      }
      if (vars.length > 0) {
        dynamicThemeCss = `:root{${vars.join("")}}`;
        if (typeof parsedTheme.headingFont === "string" && headingFontMap[parsedTheme.headingFont]) {
          dynamicThemeCss += `h1,h2,h3,h4,h5,h6,.font-heading{font-family:var(--nexora-font-heading);}`;
        }
        if (typeof parsedTheme.bodyFont === "string" && bodyFontMap[parsedTheme.bodyFont]) {
          dynamicThemeCss += `body{font-family:var(--nexora-font-sans);}`;
        }
      }
    } catch {
      // safe fallback
    }
  }

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "MarketingAgency",
    name: settings?.companyName || "Nexora",
    legalName: settings?.legalName || undefined,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    logo: settings?.logoUrl || undefined,
    contactPoint: settings?.supportPhone
      ? {
        "@type": "ContactPoint",
        telephone: settings.supportPhone,
        contactType: "customer service",
        email: settings.supportEmail,
      }
      : undefined,
  };

  return (
    <html
      lang={locale}
      data-animation-mode={animationMode}
      suppressHydrationWarning
    >
      <head>
        {/* Organization Structured Data (JSON-LD) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />

        {/* Google Search Console Verification Meta */}
        {validGscToken && (
          <meta
            name="google-site-verification"
            content={validGscToken}
          />
        )}

        {/* Consent-Gated Tracking Scripts (GTM, GA4, Meta Pixel, Clarity, LinkedIn) */}
        <TrackingScripts codes={trackingCodes} />
        {dynamicThemeCss && (
          <style id="nexora-dynamic-theme" dangerouslySetInnerHTML={{ __html: dynamicThemeCss }} />
        )}
      </head>
      <body
        className={`min-h-screen antialiased bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground ${plusJakarta.variable} ${inter.variable} ${manrope.variable} ${sora.variable} ${dmSans.variable}`}
        suppressHydrationWarning
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-semibold focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>
        {validGtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(validGtmId)}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ToastProvider />
          <ScrollProgressBar />
          <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
            {children}
          </div>
          {siteControls.showCookieBanner !== false && (
            <CookieBanner
              title={siteControls.cookieBannerTitle}
              message={siteControls.cookieBannerMessage}
            />
          )}
          {siteControls.showWhatsAppWidget !== false && (
            <FloatingWhatsApp
              phone={settings?.supportPhone}
              companyName={settings?.companyName}
            />
          )}
          <BackToTop />
          {siteControls.showExitIntentOffer !== false && (
            <ExitIntentOffer
              supportPhone={settings?.supportPhone}
              companyName={settings?.companyName}
            />
          )}
          {siteControls.showMobileStickyBar !== false && (
            <MobileStickyBar
              supportPhone={settings?.supportPhone}
              bookingUrl={settings?.bookingUrl || "/book-a-call"}
              companyName={settings?.companyName}
            />
          )}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
