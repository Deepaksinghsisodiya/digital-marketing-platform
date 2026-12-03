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
  MessageSquare,
  Calendar,
  ArrowRight,
  Star,
} from "lucide-react";
import Link from "next/link";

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

  const supportEmail =
    siteSettings?.supportEmail &&
    !/@example\.com$/i.test(siteSettings.supportEmail.trim()) &&
    !/placeholder/i.test(siteSettings.supportEmail)
      ? siteSettings.supportEmail
      : null;

  const supportPhone =
    siteSettings?.supportPhone && !/placeholder/i.test(siteSettings.supportPhone)
      ? siteSettings.supportPhone
      : null;

  const address =
    siteSettings?.address && !/placeholder/i.test(siteSettings.address)
      ? siteSettings.address
      : null;

  const phoneDigits = (supportPhone || "").replace(/[^0-9]/g, "");
  const hasWhatsapp = phoneDigits.length >= 8;
  const bookingUrl = siteSettings?.bookingUrl || "/book-a-call";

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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Genuine Contact Info & Advisory Overview */}
            <Reveal variant="fade-up" distance="lg" duration="slower" as="div" className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 w-full">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Consultation &amp; Inquiries</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-950 tracking-tight leading-[1.15] font-heading">
                  Let&apos;s Discuss Your Digital Growth Goals.
                </h1>
                <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                  Share your objectives and current challenges. Our team will review your inquiry and follow up to schedule a focused discovery conversation.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <Star className="w-3.5 h-3.5 text-primary fill-current" />
                    4.9/5 Verified
                  </span>
                  <span className="text-slate-300">&bull;</span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    NDA Available
                  </span>
                  <span className="text-slate-300">&bull;</span>
                  <span>Global Delivery</span>
                </div>
              </div>

              {/* Verified Business Contact Details + Quick Actions */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Direct Contact Channels
                </h2>

                {(supportEmail || supportPhone || address) && (
                  <div className="space-y-3">
                    {supportEmail && (
                      <a
                        href={`mailto:${supportEmail}`}
                        className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-primary transition-colors"
                      >
                        <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <span>{supportEmail}</span>
                      </a>
                    )}
                    {supportPhone && (
                      <a
                        href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`}
                        className="flex items-center gap-3 text-sm font-medium text-slate-700 hover:text-primary transition-colors"
                      >
                        <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                          <Phone className="w-4 h-4" />
                        </div>
                        <span>{supportPhone}</span>
                      </a>
                    )}
                    {address && (
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <span>{address}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-1 flex flex-wrap gap-2.5">
                  {hasWhatsapp && (
                    <a
                      href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                        "Hi Nexora team, I'd like to discuss digital marketing growth for my business."
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/20 px-3.5 py-2 text-xs font-semibold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Chat</span>
                    </a>
                  )}
                  <Link
                    href={bookingUrl}
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 px-3.5 py-2 text-xs font-semibold transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    <span>Book 15-Min Call</span>
                    <ArrowRight className="w-3 h-3 text-primary" />
                  </Link>
                </div>
              </div>

              {/* What to Expect */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3">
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
