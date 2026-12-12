import { resolveRegion } from "../../config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "../../lib/cms";
import { getSiteUrl } from "../../lib/site-url";
import { BlockRenderer } from "../../components/blocks/BlockRenderer";
import { Header } from "../../components/layout/Header";
import { Footer } from "../../components/layout/Footer";
import { ContactForm } from "../../components/forms/ContactForm";
import { BreadcrumbJsonLd, LocalBusinessJsonLd } from "../../components/seo/StructuredData";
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
          <section className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
            <ContactForm heading="Contact us" initialRegion={region.code} />
          </section>
        )}
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
