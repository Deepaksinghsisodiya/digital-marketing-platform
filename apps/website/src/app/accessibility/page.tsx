import { resolveRegion } from "@/config/region";
import { getPublicSiteSettings, getPublicMenu, getPublicPage } from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const region = resolveRegion();
  const cmsPage = await getPublicPage("accessibility", region.code);

  if (!cmsPage) {
    return { title: "Accessibility Statement — Nexora" };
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

export default async function AccessibilityPage() {
  const region = resolveRegion();

  const [cmsPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicPage("accessibility", region.code),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      <main className="flex-1">
        {cmsPage && cmsPage.blocks.length > 0 ? (
          <BlockRenderer blocks={cmsPage.blocks} userRegion={region.code} />
        ) : (
          <section className="mx-auto flex min-h-[40vh] max-w-3xl items-center px-4 py-20 text-center">
            <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-8">
              <h1 className="font-heading text-2xl font-bold text-slate-900">
                Accessibility statement is being prepared
              </h1>
              <p className="mt-3 text-sm text-slate-600">
                Publish the Accessibility Statement page in the Admin CMS.
              </p>
            </div>
          </section>
        )}
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
