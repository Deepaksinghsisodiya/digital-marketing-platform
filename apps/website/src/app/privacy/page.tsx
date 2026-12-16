import Link from "next/link";
import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("privacy", region.code);

  if (!cmsPage) {
    return {
      title: "Privacy Policy — Nexora",
      description:
        "How Nexora collects, uses, protects, and respects your personal and business information.",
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

export default async function PrivacyPolicyPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("privacy", region.code),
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
      id: "information-collected",
      number: "01",
      title: "Information We Collect",
      intro:
        "We only collect information that you voluntarily provide or that is necessary to operate a reliable, secure website.",
      points: [
        "Contact and inquiry details such as your full name, work email address, phone number, company name, and project goals submitted through our forms.",
        "Newsletter subscription email addresses when you opt in to receive updates.",
        "Basic technical data (such as browser type, device viewport, and page URLs) required for security, error diagnostics, and performance.",
      ],
    },
    {
      id: "how-we-use",
      number: "02",
      title: "How We Use Your Information",
      intro:
        "Your information is used strictly to respond to your requests and deliver the services you ask for.",
      points: [
        "Responding to consultation requests, audit inquiries, and project proposals.",
        "Communicating next steps, scheduling discovery calls, and sharing requested resources.",
        "Improving website usability, form reliability, and security protections against spam or abuse.",
      ],
    },
    {
      id: "cookies-tracking",
      number: "03",
      title: "Cookies & Consent Preferences",
      intro:
        "We respect your consent choices for cookies and analytics technologies.",
      points: [
        "Essential cookies are used strictly for core site functionality, security tokens, and remembering your consent preferences.",
        "Optional analytics or advertising measurement scripts only run when permitted by your cookie settings.",
        "You can review or update your preferences anytime via our Cookie Policy or Cookie Settings in the footer.",
      ],
    },
    {
      id: "data-sharing",
      number: "04",
      title: "Data Sharing & Third-Party Processors",
      intro:
        `${legalName} never sells, rents, or trades your personal or business contact data.`,
      points: [
        "We may use trusted hosting, email delivery, and CRM infrastructure providers strictly to process your inquiries on our behalf.",
        "All service providers are bound by confidentiality and data protection obligations.",
        "Information may only be disclosed if required by applicable law or valid legal process.",
      ],
    },
    {
      id: "data-security",
      number: "05",
      title: "Data Security & Retention",
      intro:
        "We apply practical technical and organizational safeguards to protect submitted data.",
      points: [
        "All form submissions and website traffic are encrypted in transit using HTTPS/TLS.",
        "Access to inquiry records is restricted to authorized team members who need it to respond to your request.",
        "We retain contact records only for as long as necessary to fulfill your inquiry or comply with legal obligations.",
      ],
    },
    {
      id: "your-rights",
      number: "06",
      title: "Your Privacy Rights",
      intro:
        "You remain in control of the personal information you share with us.",
      points: [
        "Request access to the personal information we hold about you.",
        "Request correction of inaccurate details or deletion of your contact record.",
        "Withdraw consent for marketing communications or optional cookies at any time.",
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
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    <span>Legal &amp; Compliance</span>
                  </div>
                  <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.14]">
                    Privacy Policy
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    This Privacy Policy explains how {legalName} collects, uses,
                    and protects information when you visit our website or
                    submit a business inquiry.
                  </p>
                </div>
              </div>
            </section>

            {/* 2-Column Content */}
            <section className="py-8 sm:py-12 bg-slate-50/40">
              <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Sticky Contents + Contact Box */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                  <div className="rounded-2xl bg-white border border-slate-200/85 p-5 shadow-2xs space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      On This Page
                    </h2>
                    <nav aria-label="Privacy policy sections" className="space-y-1.5">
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
                        <Lock className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-950">
                        Questions About Your Data?
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      You can request data access, updates, or removal at any
                      time by reaching out to our team.
                    </p>
                    {supportEmail && (
                      <a
                        href={`mailto:${supportEmail}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{supportEmail}</span>
                      </a>
                    )}
                    <div>
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-semibold transition-colors group"
                      >
                        <span>Contact Privacy Team</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </aside>

                {/* Right Policy Sections */}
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
                      <Link href="/cookies" className="font-semibold text-primary hover:underline">
                        Cookie Policy
                      </Link>{" "}
                      and{" "}
                      <Link href="/terms" className="font-semibold text-primary hover:underline">
                        Terms of Service
                      </Link>
                      .
                    </span>
                    <span className="font-medium text-slate-500">
                      {companyName} &bull; Client-First Data Ownership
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
