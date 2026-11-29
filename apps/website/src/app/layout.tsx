import type { Metadata } from "next";
import { Sora, Inter } from "next/font/google";
import "./globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getLocale } from "next-intl/server";
import { CookieBanner } from "../components/layout/CookieBanner";
import { TrackingScripts } from "../components/layout/TrackingScripts";
import { MobileStickyBar } from "../components/layout/MobileStickyBar";
import { FloatingWhatsApp } from "../components/layout/FloatingWhatsApp";
import { ToastProvider } from "../components/ui/ToastProvider";
import { ScrollProgressBar } from "../components/motion/ScrollProgressBar";
import { getPublicSiteSettings } from "../lib/cms";

const sora = Sora({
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

  let trackingCodes: {
    gtmContainerId?: string;
    gaMeasurementId?: string;
    metaPixelId?: string;
    searchConsoleVerification?: string;
  } = {};

  let animationMode = "full";
  let siteControls: {
    showWhatsAppWidget?: boolean;
    showMobileStickyBar?: boolean;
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

  if (settings?.themeTokensJson) {
    try {
      const parsedTheme = JSON.parse(settings.themeTokensJson);
      if (parsedTheme?.animationMode) {
        animationMode = parsedTheme.animationMode;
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
        {trackingCodes.searchConsoleVerification && (
          <meta
            name="google-site-verification"
            content={trackingCodes.searchConsoleVerification}
          />
        )}

        {/* Consent-Gated Tracking Scripts (GTM, GA4, Meta Pixel, Clarity, LinkedIn) */}
        <TrackingScripts codes={trackingCodes} />
      </head>
      <body
        className={`min-h-screen antialiased bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground ${sora.variable} ${inter.variable}`}
        suppressHydrationWarning
      >
        {trackingCodes.gtmContainerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${trackingCodes.gtmContainerId}`}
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
