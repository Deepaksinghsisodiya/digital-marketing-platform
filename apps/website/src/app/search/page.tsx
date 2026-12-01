import React, { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getPublicSiteSettings, getPublicMenu } from "@/lib/cms";
import { resolveRegion } from "@/config/region";
import { SearchClient } from "./SearchClient";

export const dynamic = "force-dynamic";

export default async function SearchPage() {
  const region = resolveRegion();
  const [siteSettings, headerMenu, footerMenu] = await Promise.all([
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white text-slate-900">
      <Header
        settings={siteSettings}
        menu={headerMenu}
        currentRegionCode={region.code}
      />

      <Suspense
        fallback={
          <main className="flex-1 py-24 text-center text-sm text-slate-400">
            Loading search...
          </main>
        }
      >
        <SearchClient />
      </Suspense>

      <Footer settings={siteSettings} menu={footerMenu} />
    </div>
  );
}
