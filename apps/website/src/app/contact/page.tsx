import { resolveRegion } from "../../config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "../../lib/cms";
import { getSiteUrl } from "../../lib/site-url";
import { BlockRenderer } from "../../components/blocks/BlockRenderer";
import { Header } from "../../components/layout/Header";
import { Footer } from "../../components/layout/Footer";
import { ContactForm } from "../../components/forms/ContactForm";
import { BreadcrumbJsonLd, LocalBusinessJsonLd } from "../../components/seo/StructuredData";
import { MessageSquare, ShieldCheck, Target, Zap } from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact — Nexora",
};

export default async function ContactPage() {
  const region = resolveRegion();
  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("contact", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);
  const siteBase = getSiteUrl();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-900">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: siteBase },
          { name: "Contact", url: `${siteBase}/contact` },
        ]}
      />
      <LocalBusinessJsonLd
        name={siteSettings?.companyName || "Nexora"}
        url={siteBase}
        email={siteSettings?.supportEmail}
        phone={siteSettings?.supportPhone}
      />
      <Header
        settings={siteSettings}
        menu={headerMenu}
        currentRegionCode={region.code}
      />

      <main className="flex-1">
        {cmsPage && cmsPage.blocks.length > 0 ? (
          <BlockRenderer blocks={cmsPage.blocks} userRegion={region.code} />
        ) : (
          <section className="relative py-10 sm:py-14 lg:py-16 bg-gradient-to-b from-primary/[0.03] via-white to-primary/[0.04] overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 w-[360px] h-[360px] rounded-full bg-primary/10 blur-3xl"
            />
            <div className="relative z-10 max-w-[1270px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column: Growth Goals Copy & 3 Pillars */}
              <div className="lg:col-span-5 space-y-6 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                  <MessageSquare className="w-3.5 h-3.5 text-primary" />
                  <span>Get in Touch</span>
                </div>

                <div className="space-y-3">
                  <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-[-0.025em] leading-[1.12]">
                    Let&apos;s Talk About{" "}
                    <br className="hidden sm:block" />
                    Your{" "}
                    <span className="relative inline-block text-primary">
                      Growth Goals
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 220 12"
                        fill="none"
                        className="absolute -bottom-1.5 left-0 w-full h-2.5 text-primary/55 pointer-events-none"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M2 8.5C58 2.5 148 2 218 8"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>

                  <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-md">
                    Tell us about your business, and our team will get back with a clear next step, tailored to your goals.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                      <Zap className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-950">Quick Response</h2>
                      <p className="text-xs text-slate-600 mt-0.5">Typical reply within 2 hours</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                      <Target className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-950">Tailored to Your Business</h2>
                      <p className="text-xs text-slate-600 mt-0.5">Practical, growth-focused recommendations</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-950">100% Confidential</h2>
                      <p className="text-xs text-slate-600 mt-0.5">Your information is always safe with us</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Contact Form Card */}
              <div className="lg:col-span-7">
                <ContactForm
                  heading="Contact Us"
                  subheading="Share a few details about your project and we'll come back with a clear plan and next steps."
                  initialRegion={region.code}
                />
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
