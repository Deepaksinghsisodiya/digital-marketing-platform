import React from "react";
import Link from "next/link";
import { ArrowRight, SearchCode, Compass, Mail } from "lucide-react";
import { getPublicMenu, getPublicSiteSettings } from "@/lib/cms";
import { resolveRegion } from "@/config/region";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default async function NotFound() {
  const region = resolveRegion();
  const [settings, headerMenu, footerMenu] = await Promise.all([
    getPublicSiteSettings(),
    getPublicMenu("header", region.code),
    getPublicMenu("footer", region.code),
  ]);

  let notFoundTitle = "Page Not Found";
  let notFoundMessage =
    "The requested marketing resource or page has either moved or is not yet published in our CMS.";

  if (settings?.sectionVisibilityJson) {
    try {
      const parsed = JSON.parse(settings.sectionVisibilityJson);
      if (parsed.notFoundTitle) notFoundTitle = parsed.notFoundTitle;
      if (parsed.notFoundMessage) notFoundMessage = parsed.notFoundMessage;
    } catch {
      // safe fallback
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground">
      <Header
        settings={settings}
        currentRegionCode={region.code}
        menu={headerMenu}
      />

      {/* 404 Main Area */}
      <main
        id="main-content"
        className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center max-w-xl mx-auto space-y-6 w-full"
      >
        <div className="w-20 h-20 rounded-3xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-black text-3xl shadow-xl shadow-primary/10">
          404
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
            Resource Unavailable
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-heading">
            {notFoundTitle}
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed max-w-md mx-auto">
            {notFoundMessage}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-xs font-bold hover:bg-primary-hover transition shadow-md shadow-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span>Return to Homepage</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 transition border border-slate-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Browse All Services
          </Link>
        </div>

        {/* Helpful Shortcut Cards */}
        <div className="w-full pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <Link
            href="/services"
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-primary/40 transition group shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <SearchCode className="w-4 h-4 text-primary mb-1.5" />
            <span className="text-xs font-bold text-slate-900 block group-hover:text-primary">
              Services
            </span>
            <span className="text-[10px] text-slate-500">All capabilities</span>
          </Link>

          <Link
            href="/about"
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-primary/40 transition group shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Compass className="w-4 h-4 text-primary mb-1.5" />
            <span className="text-xs font-bold text-slate-900 block group-hover:text-primary">
              About Us
            </span>
            <span className="text-[10px] text-slate-500">How we work</span>
          </Link>

          <Link
            href="/contact"
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-primary/40 transition group shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Mail className="w-4 h-4 text-primary mb-1.5" />
            <span className="text-xs font-bold text-slate-900 block group-hover:text-primary">
              Contact
            </span>
            <span className="text-[10px] text-slate-500">Direct assistance</span>
          </Link>
        </div>
      </main>

      <Footer settings={settings} menu={footerMenu} />
    </div>
  );
}
