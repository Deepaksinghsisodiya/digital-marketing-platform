import { resolveRegion } from "../../config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "../../lib/cms";
import { BlockRenderer } from "../../components/blocks/BlockRenderer";
import { Header } from "../../components/layout/Header";
import { Footer } from "../../components/layout/Footer";
import { ContactForm } from "../../components/forms/ContactForm";
import { Reveal } from "../../components/motion/Reveal";
import { BreadcrumbJsonLd, LocalBusinessJsonLd } from "../../components/seo/StructuredData";
import type { Metadata } from "next";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Building2,
  Mail,
  Phone,
  Globe2,
} from "lucide-react";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Executive Consultation & Discovery — Nexora",
  description:
    "Schedule an institutional discovery session with our digital marketing architects. Multi-country routing across India and global markets.",
};

export default async function ContactPage() {
  const region = resolveRegion();
  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("contact", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "https://nexora.digital";
  const hasCmsBlocks = Boolean(cmsPage?.blocks && cmsPage.blocks.length > 0);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-900">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: siteBase },
          { name: "Contact", url: `${siteBase}/contact` },
        ]}
      />
      <LocalBusinessJsonLd
        name={siteSettings?.companyName || "Nexora Digital"}
        url={siteBase}
        email={siteSettings?.supportEmail}
        phone={siteSettings?.supportPhone}
      />
      <Header settings={siteSettings} menu={headerMenu} currentRegionCode={region.code} />

      <main className="flex-1 py-16 sm:py-24 px-6">
        {hasCmsBlocks ? (
          <BlockRenderer blocks={cmsPage!.blocks} userRegion={region.code} />
        ) : (
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Genuine Contact Info & Advisory Overview */}
            <Reveal variant="fade-up" distance="lg" duration="slower" as="div" className="lg:col-span-5 space-y-6 w-full">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Consultation &amp; Inquiries</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] font-heading">
                  Let&apos;s Discuss Your Digital Growth Goals.
                </h1>
                <p className="mt-4 text-slate-600 text-base leading-relaxed">
                  Share your objectives and current challenges. Our team will review your inquiry and follow up to schedule a focused discovery conversation.
                </p>
              </div>

              {/* Verified Business Contact Details (Admin CMS Driven) */}
              {(siteSettings?.supportEmail || siteSettings?.supportPhone || siteSettings?.address) && (
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Direct Contact Channels
                  </h2>
                  {siteSettings?.supportEmail && (
                    <a
                      href={`mailto:${siteSettings.supportEmail}`}
                      className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-primary transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <span>{siteSettings.supportEmail}</span>
                    </a>
                  )}
                  {siteSettings?.supportPhone && (
                    <a
                      href={`tel:${siteSettings.supportPhone.replace(/[^+\d]/g, "")}`}
                      className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-primary transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <span>{siteSettings.supportPhone}</span>
                    </a>
                  )}
                  {siteSettings?.address && (
                    <div className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <span>{siteSettings.address}</span>
                    </div>
                  )}
                </div>
              )}

              {/* What to Expect */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  What Happens Next
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>We review your website, goals, and target market prior to our call.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>You receive practical recommendations on SEO, paid media, or web engineering.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>We outline a clear scope, timeline, and engagement model tailored to your needs.</span>
                  </li>
                </ul>
              </div>
            </Reveal>

            {/* Right Column: The Form */}
            <Reveal variant="fade-up" distance="lg" duration="slower" delay={150} as="div" className="lg:col-span-7 w-full">
              <ContactForm initialRegion={region.code} />
            </Reveal>
          </div>
        </div>
        )}
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
