import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("privacy", region.code);
  if (cmsPage) {
    const cleanMetaDesc = cmsPage.metaDescription
      ?.replace(/^Sample policy\s*[—-]\s*legal review required\.?\s*/i, "")
      .trim();
    return {
      title: cmsPage.metaTitle || cmsPage.title || "Privacy Policy — Nexora",
      description:
        cleanMetaDesc ||
        "Nexora's privacy policy governing data collection, processing, and user rights.",
      alternates: { canonical: cmsPage.canonicalUrl || undefined },
      robots: cmsPage.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    };
  }
  return {
    title: "Privacy Policy — Nexora",
    description:
      "Nexora's commitment to data privacy, DPDP Act 2023 compliance, GDPR, and enterprise data governance.",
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

  const rawBlocks = cmsPage?.blocks || [];
  const isSampleOnlySeed =
    rawBlocks.length === 1 &&
    rawBlocks[0]?.type?.toLowerCase() === "hero" &&
    JSON.stringify(rawBlocks[0]?.content || "")
      .toLowerCase()
      .includes("sample policy");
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
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-500">
              Last Updated: December 2026 &bull; {siteSettings?.legalName || siteSettings?.companyName || "Nexora"}
            </p>
          </div>

          <div className="prose prose-slate max-w-none text-sm leading-relaxed space-y-8">
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. Overview & Commitment</h2>
              <p className="text-slate-600">
                Nexora Digital Marketing Platform (&ldquo;Nexora&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates in strict adherence to data privacy standards. This policy governs how we collect, process, store, and safeguard corporate and personal information captured via our public website, consultation forms, and client services.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">2. Data We Collect</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li><strong>Identity & Contact Information:</strong> Full name, corporate email address, international phone number, job role, and company name provided voluntarily during lead inquiries.</li>
                <li><strong>Technical & Telemetry Data:</strong> IP address, browser type, referral URLs, region cookies (<code>nexora_region</code>), and UTM attribution tags.</li>
                <li><strong>Consent Records:</strong> Cryptographic timestamps and purpose identifiers recorded upon form submission.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">3. Purpose of Processing</h2>
              <p className="text-slate-600">
                We process your information solely to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>Evaluate project feasibility and compute lead scoring diagnostics.</li>
                <li>Schedule and conduct executive growth strategy sessions.</li>
                <li>Fulfill contractual SLAs, client account onboarding, and transactional communications.</li>
                <li>Maintain immutable security audit logs to protect against fraudulent activities and unauthorized bot submissions.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">4. Data Subject Rights (DPDP Act 2023 & GDPR)</h2>
              <p className="text-slate-600">
                You possess the statutory right to request access, correction, summary, or permanent erasure of your personal data stored within our systems. To exercise these rights, submit a formal request to our Data Protection Officer at <code>{siteSettings?.supportEmail || "privacy@nexora.local"}</code>.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">5. Data Retention & Security</h2>
              <p className="text-slate-600">
                Personal data is stored in enterprise-grade, encrypted databases with append-only tamper-proof audit trails. Lead records that remain inactive for more than 24 months are routinely pruned in accordance with our data retention schedule.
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
