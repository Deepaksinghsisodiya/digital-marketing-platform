import React from "react";
import {
  getPreviewPage,
  getPublicMenu,
  getPublicSiteSettings,
} from "../../lib/cms";
import { resolveRegion } from "../../config/region";
import { Header } from "../../components/layout/Header";
import { Footer } from "../../components/layout/Footer";
import { BlockRenderer } from "../../components/blocks/BlockRenderer";
import { Eye } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CMS Draft Preview — Nexora",
  robots: { index: false, follow: false },
};

interface PreviewPageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main id="main-content" className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-8">
          <h2 className="text-lg font-bold text-red-900">
            Missing Preview Token
          </h2>
          <p className="mt-2 text-xs text-red-700">
            A valid short-lived preview token is required to preview draft
            pages. Please generate a new preview link from the Admin CMS.
          </p>
        </div>
      </main>
    );
  }

  const region = resolveRegion();
  const [previewPage, siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPreviewPage(token),
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  if (!previewPage) {
    return (
      <main id="main-content" className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-8">
          <h2 className="text-lg font-bold text-amber-900">
            Preview Expired or Invalid
          </h2>
          <p className="mt-2 text-xs text-amber-700">
            This draft preview token has either expired (tokens expire after 4
            hours) or the page was deleted. Please generate a fresh preview link
            in the Admin CMS.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      {/* Draft Preview Bar */}
      <div className="relative z-50 bg-amber-500 text-slate-950 px-4 py-2 text-center text-xs font-bold tracking-wide flex items-center justify-center gap-2 shadow-sm">
        <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>DRAFT PREVIEW MODE</span>
        <span className="opacity-70 font-normal">
          — Viewing unpublished version for /{previewPage.slug} (NoIndex)
        </span>
      </div>

      <Header
        settings={siteSettings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      <main id="main-content" className="flex-1">
        <BlockRenderer
          blocks={previewPage.blocks}
          userRegion={previewPage.locale}
        />
      </main>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
