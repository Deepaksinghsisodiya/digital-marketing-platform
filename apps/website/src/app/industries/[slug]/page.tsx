import { notFound } from "next/navigation";
import { resolveRegion } from "@/config/region";
import {
  getPublicSiteSettings,
  getPublicMenu,
  getPublicPage,
} from "@/lib/cms";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import type { Metadata } from "next";

export const revalidate = 3600;

async function loadPage(slug: string) {
  const region = resolveRegion();
  const page = await getPublicPage(`industries/${slug}`, region.code);
  return page || getPublicPage(slug, region.code);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cmsPage = await loadPage(slug);

  if (!cmsPage) {
    return { title: "Industry not found — Nexora" };
  }

  return {
    title: cmsPage.metaTitle || `${cmsPage.title} — Nexora`,
    description: cmsPage.metaDescription || undefined,
    alternates: {
      canonical: cmsPage.canonicalUrl || undefined,
    },
    robots: cmsPage.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const region = resolveRegion();

  const [siteSettings, headerMenu, footerMenu, cmsPage] = await Promise.all([
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
    loadPage(slug),
  ]);

  if (!cmsPage || cmsPage.blocks.length === 0) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />
      <main className="flex-1">
        <BlockRenderer blocks={cmsPage.blocks} userRegion={region.code} />
      </main>
      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
