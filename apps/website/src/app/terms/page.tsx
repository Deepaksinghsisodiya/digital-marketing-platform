import Link from "next/link";
import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Mail,
  Scale,
} from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("terms", region.code);

  if (!cmsPage) {
    return {
      title: "Terms of Service — Nexora",
      description:
        "Terms and conditions governing use of the Nexora website and digital marketing & engineering services.",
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

export default async function TermsPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("terms", region.code),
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
      id: "acceptance",
      number: "01",
      title: "Acceptance of Terms",
      intro:
        `By accessing or using this website operated by ${legalName}, you agree to comply with these Terms of Service and all applicable laws.`,
      points: [
        "If you are entering into these terms on behalf of a business or organization, you represent that you have authority to bind that entity.",
        "Specific client engagements, retainers, and deliverables are governed by a separate written Statement of Work (SOW) or Master Services Agreement.",
      ],
    },
    {
      id: "services-scope",
      number: "02",
      title: "Services & Engagement Scope",
      intro:
        "Information on this website provides an overview of our digital marketing, web engineering, and automation capabilities.",
      points: [
        "Audits, strategy proposals, and timelines shared during discovery calls are estimates until confirmed in a signed agreement.",
        "Third-party platform policies (such as Google Ads, Meta, LinkedIn, or hosting providers) apply to campaigns run on those platforms.",
      ],
    },
    {
      id: "client-ownership",
      number: "03",
      title: "Intellectual Property & Client Ownership",
      intro:
        "We believe clients should own their brand assets, ad accounts, and business data.",
      points: [
        "Upon full payment as agreed in an SOW, clients retain full ownership of custom deliverables, ad accounts, and analytics properties created for them.",
        `All trademarks, logos, copy, and source materials on this website remain the intellectual property of ${legalName} unless otherwise stated.`,
      ],
    },
    {
      id: "acceptable-use",
      number: "04",
      title: "Acceptable Website Use",
      intro:
        "You agree to use our website and inquiry forms responsibly and lawfully.",
      points: [
        "Do not submit false, misleading, or unauthorized third-party contact details through our forms.",
        "Do not attempt to disrupt, scrape, reverse-engineer, or bypass security controls on this website or its APIs.",
      ],
    },
    {
      id: "limitation-liability",
      number: "05",
      title: "Disclaimers & Limitation of Liability",
      intro:
        "Digital marketing outcomes depend on market demand, budgets, product-market fit, and external platform algorithms.",
      points: [
        "This website and its informational content are provided on an \"as is\" basis without implied warranties of specific revenue outcomes.",
        `To the fullest extent permitted by law, ${legalName} is not liable for indirect, incidental, or consequential damages arising from website use.`,
      ],
    },
    {
      id: "updates-contact",
      number: "06",
      title: "Updates & Contact Information",
      intro:
        "We may update these Terms of Service periodically to reflect operational or legal changes.",
      points: [
        "Continued use of the website after updates are posted constitutes acceptance of the revised terms.",
        "Questions regarding these terms or client agreements can be directed to our team via the Contact page.",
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
                    <Scale className="w-3.5 h-3.5 text-primary" />
                    <span>Legal &amp; Agreements</span>
                  </div>
                  <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.14]">
                    Terms of Service
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    These Terms of Service govern your use of the {legalName}{" "}
                    website, inquiry forms, and informational resources.
                  </p>
                </div>
              </div>
            </section>

            {/* 2-Column Content */}
            <section className="py-8 sm:py-12 bg-slate-50/40">
              <div className="max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Sticky Navigation + Contact Box */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                  <div className="rounded-2xl bg-white border border-slate-200/85 p-5 shadow-2xs space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      On This Page
                    </h2>
                    <nav aria-label="Terms of service sections" className="space-y-1.5">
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
                        <FileText className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-950">
                        Need Agreement Details?
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      NDA and custom Statement of Work terms are available for
                      all client engagements.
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
                        <span>Contact Our Team</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </aside>

                {/* Right Terms Sections */}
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
                      <Link href="/cookies" className="font-semibold text-primary hover:underline">
                        Cookie Policy
                      </Link>
                      .
                    </span>
                    <span className="font-medium text-slate-500">
                      {companyName} &bull; Clear Engagement Terms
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
