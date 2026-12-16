import Link from "next/link";
import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { CookiePreferencesButton } from "@/components/layout/CookiePreferencesButton";
import {
  CheckCircle2,
  Cookie,
  Mail,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("cookies", region.code);

  if (!cmsPage) {
    return {
      title: "Cookie Policy & Transparency — Nexora",
      description:
        "How Nexora uses essential cookies, optional analytics, and consent preferences on our website.",
    };
  }

  return {
    title: cmsPage.metaTitle || cmsPage.title,
    description: cmsPage.metaDescription || undefined,
    alternates: { canonical: cmsPage.canonicalUrl || undefined },
    robots: cmsPage.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export default async function CookiePolicyPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("cookies", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  const companyName = siteSettings?.companyName || "Nexora";
  const legalName = siteSettings?.legalName || companyName;
  const supportEmail =
    siteSettings?.supportEmail && !/@example\.com$/i.test(siteSettings.supportEmail)
      ? siteSettings.supportEmail
      : null;

  const sections = [
    {
      id: "what-are-cookies",
      number: "01",
      title: "What Are Cookies?",
      intro:
        "Cookies are small text files stored on your browser when you visit a website to keep essential features working and remember your preferences.",
      points: [
        "Session cookies expire automatically when you close your browser.",
        "Persistent cookies stay until they expire or you clear them in your browser settings.",
      ],
    },
    {
      id: "essential-cookies",
      number: "02",
      title: "Essential Cookies (Always Active)",
      intro:
        "These cookies are strictly required for security, navigation, and remembering your consent choices.",
      points: [
        "Storing your cookie consent decision so you are not prompted on every page load.",
        "Supporting form anti-spam protection and core session integrity.",
      ],
    },
    {
      id: "analytics-cookies",
      number: "03",
      title: "Analytics & Performance Cookies",
      intro:
        "With your permission, analytics cookies help us understand which pages are most helpful and where visitors encounter issues.",
      points: [
        "Measuring aggregated page views, navigation flows, and form completion rates.",
        "We do not load optional analytics scripts unless you opt in through Cookie Settings.",
      ],
    },
    {
      id: "marketing-cookies",
      number: "04",
      title: "Marketing & Attribution Cookies",
      intro:
        "Optional marketing cookies help evaluate campaign performance when you arrive from an ad or referral link.",
      points: [
        "Tracking campaign attribution parameters (such as UTM source/medium) to understand which channels generate inquiries.",
        "Never enabled without your explicit consent in the Cookie Preferences panel.",
      ],
    },
    {
      id: "manage-consent",
      number: "05",
      title: "Managing Your Preferences",
      intro:
        "You can update or withdraw your cookie consent at any time without affecting your access to our website.",
      points: [
        "Use the \"Manage Cookie Preferences\" button on this page or \"Cookie Settings\" in the footer to change your selections.",
        "You can also block or delete cookies directly through your browser's privacy controls.",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      <main className="flex-1">
        {cmsPage && cmsPage.blocks.length > 1 ? (
          <BlockRenderer blocks={cmsPage.blocks} userRegion={region.code} />
        ) : (
          <>
            {/* Top Hero */}
            <section className="relative py-10 sm:py-14 bg-gradient-to-b from-primary/[0.04] via-white to-white border-b border-slate-200/70 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
              />
              <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                    <Cookie className="w-3.5 h-3.5 text-primary" />
                    <span>Privacy &amp; Transparency</span>
                  </div>
                  <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.14]">
                    Cookie Policy &amp; Transparency
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    Clear details on how {legalName} uses essential cookies,
                    optional analytics, and consent controls across this website.
                  </p>
                </div>
              </div>
            </section>

            {/* 2-Column Content */}
            <section className="py-8 sm:py-12 bg-slate-50/40">
              <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Sticky Navigation + Preferences Box */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                  <div className="rounded-2xl bg-white border border-slate-200/85 p-5 shadow-2xs space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      On This Page
                    </h2>
                    <nav aria-label="Cookie policy sections" className="space-y-1.5">
                      {sections.map((sec) => (
                        <a
                          key={sec.id}
                          href={`#${sec.id}`}
                          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-primary hover:bg-primary/5 transition-colors"
                        >
                          <span className="text-[11px] font-mono text-primary">
                            {sec.number}
                          </span>
                          <span>{sec.title}</span>
                        </a>
                      ))}
                    </nav>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-br from-primary/[0.08] via-white to-primary/[0.03] border border-primary/20 p-5 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-950">
                        Your Consent Controls
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Update your analytics and marketing cookie preferences at
                      any time.
                    </p>
                    <CookiePreferencesButton />
                    {supportEmail && (
                      <div className="pt-1">
                        <a
                          href={`mailto:${supportEmail}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{supportEmail}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </aside>

                {/* Right Cookie Policy Sections */}
                <div className="lg:col-span-8 space-y-5">
                  {sections.map((sec) => (
                    <article
                      key={sec.id}
                      id={sec.id}
                      className="scroll-mt-24 rounded-2xl bg-white border border-slate-200/85 p-6 sm:p-7 shadow-2xs space-y-3.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-bold text-primary">
                          {sec.number}
                        </span>
                        <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-950">
                          {sec.title}
                        </h2>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {sec.intro}
                      </p>

                      <ul className="space-y-2 pt-1">
                        {sec.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-xs sm:text-[13.5px] text-slate-700 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}

                  <div className="rounded-2xl bg-white border border-slate-200/85 p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                    <span>
                      Also see our{" "}
                      <Link href="/privacy" className="font-semibold text-primary hover:underline">
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link href="/terms" className="font-semibold text-primary hover:underline">
                        Terms of Service
                      </Link>
                      .
                    </span>
                    <span className="font-medium text-slate-500">
                      {companyName} &bull; Consent-First Tracking
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
