import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("terms", region.code);
  if (cmsPage) {
    const cleanMetaDesc = cmsPage.metaDescription
      ?.replace(/^Sample terms\s*[—-]\s*legal review required\.?\s*/i, "")
      .trim();
    return {
      title: cmsPage.metaTitle || cmsPage.title || "Terms of Service — Nexora",
      description:
        cleanMetaDesc ||
        "Terms and conditions governing the use of Nexora's website and professional services.",
      alternates: { canonical: cmsPage.canonicalUrl || undefined },
      robots: cmsPage.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    };
  }
  return {
    title: "Terms of Service — Nexora",
    description:
      "Terms and conditions governing the use of Nexora's enterprise digital marketing platform and professional services.",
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

  const rawBlocks = cmsPage?.blocks || [];
  const isSampleOnlySeed =
    rawBlocks.length === 1 &&
    rawBlocks[0]?.type?.toLowerCase() === "hero" &&
    JSON.stringify(rawBlocks[0]?.content || "")
      .toLowerCase()
      .includes("sample terms");
  const hasCmsBlocks = rawBlocks.length > 0 && !isSampleOnlySeed;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      {hasCmsBlocks ? (
        <main className="flex-1">
          <BlockRenderer blocks={rawBlocks} userRegion={region.code} />
        </main>
      ) : (
      <main className="flex-1 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Legal & Compliance
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs text-slate-500">
              Last Updated: December 2026 &bull; {siteSettings?.legalName || siteSettings?.companyName || "Nexora"}
            </p>
          </div>

          <div className="prose prose-slate max-w-none text-sm leading-relaxed space-y-8">
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
              <p className="text-slate-600">
                By accessing this portal, booking strategic consultations, or engaging in commercial partnerships with Nexora, you agree to comply with and be bound by these Terms of Service.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">2. Professional Agency Retainers</h2>
              <p className="text-slate-600">
                All client engagements are governed by formal Statement of Work (SOW) documents outlining specific deliverables, milestone SLAs, performance attribution boundaries, and fee schedules. Inbound quotes or proposal simulators do not constitute a legally binding offer until executed by both parties.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">3. Intellectual Property Rights</h2>
              <p className="text-slate-600">
                Upon full payment of applicable service fees, clients retain exclusive intellectual property ownership of custom creative assets, copywriting, and proprietary landing pages developed under contract. Nexora retains proprietary rights to its core platform engines, design token compilers, and pre-built minimal API microservices.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">4. Limitation of Liability</h2>
              <p className="text-slate-600">
                Nexora provides search engine optimization, paid media advertising, and conversion engineering in accordance with prevailing industry best practices. While our methodologies are designed to maximize acquisition probability, external third-party algorithm updates (e.g. Google Search core updates, Meta auction volatility) remain beyond our unilateral control.
              </p>
            </section>
          </div>
        </div>
      </main>
      )}

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
