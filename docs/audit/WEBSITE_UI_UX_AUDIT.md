# Nexora — Website UI/UX Audit

## 1. Executive Summary
- **Platform:** Next.js App Router (`apps/website`) backed by `.NET 10` Minimal APIs (`Nexora.Api`).
- **Design Direction:** **Navy (`#101828`) + Brand Blue (`#2563EB`) + Electric Blue (`#3B82F6`) + White (`#FFFFFF`)**.
- **Typography:** `Plus Jakarta Sans` (headings, `--font-heading`) paired with `Inter` (body, `--font-sans`) via `next/font/google`.

## 2. Key Issues Identified & Resolved
1. **Contrast Bug (`bg-navy text-white`):**
   - `--nexora-navy` in `apps/website/src/app/globals.css` was previously `#f8fafc`, causing `CtaBlock.tsx` and `InteractiveROICalculator.tsx` to render white text on an off-white background.
   - **Fixed:** Updated `--nexora-navy` to `#101828` and converted `CtaBlock.tsx`, `CaseStudyShowcaseBlock.tsx`, `InteractiveROICalculator.tsx`, and `Footer.tsx` to crisp Deep Slate / Navy (`#101828` / `bg-slate-950`) contrast surfaces.
2. **Legacy Teal Color Drift:**
   - Replaced remaining `teal-*` classes across `Header.tsx`, `Footer.tsx`, `HeroBlock.tsx`, `FeatureGridBlock.tsx`, `TestimonialsBlock.tsx`, `ProcessSteps.tsx`, `StatsBlock.tsx`, `HeroResultsVisual.tsx`, `AdLandingHeader.tsx`, `AnnouncementBar.tsx`, `lp/google-ads/page.tsx`, and `unsubscribe/page.tsx` with `primary` / `primary-hover` theme tokens.
3. **White-on-White Heading in Search:**
   - Fixed `text-white` heading on `bg-white` canvas in `apps/website/src/app/search/SearchClient.tsx` and passed server-fetched `settings` and `menu` props via `apps/website/src/app/search/page.tsx`.
4. **Hardcoded Legal Name Typo in 404:**
   - Replaced hardcoded `"Nexora Technoligics Pvt. Ltd."` in `apps/website/src/app/not-found.tsx` with `settings?.legalName || companyName`.

## 3. Remaining Honest Gaps
- `services/[slug]/page.tsx` and `industries/[slug]/page.tsx` fall back to static arrays when no matching CMS page is published in `PageEditorPage`.
- `contact/page.tsx` now checks `getPublicPage("contact", region.code)` first and falls back to its built-in split layout when no CMS blocks are published.
