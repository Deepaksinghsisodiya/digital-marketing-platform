# Nexora Public Website — Redesign & Remediation Changelog

> **Scope:** All code changes applied to `apps/website` and `backend/src/Nexora.Infrastructure/Persistence/StartupSeeder.cs` during the Website Audit & Premium Redesign pass.

---

## 1. Shared Layout Chrome & Navigation
- **`apps/website/src/components/layout/Header.tsx`**
  - Added `navRef` and `document.addEventListener("mousedown", handleClickOutside)` so clicking anywhere outside the navbar (such as on the Contact page form) immediately closes open mega-menu dropdowns.
  - Centered wide/mega dropdown panels (`left-1/2 -translate-x-1/2`) and added `max-h-[75vh] overflow-y-auto` to prevent horizontal right-edge overflow and vertical clipping on shorter viewports.
  - Added `aria-expanded={mobileAccordion === dropdownKey}` to mobile accordion toggles and rendered an `"Explore all {item.label}"` link inside each expanded mobile accordion so parent landing routes are reachable on mobile.
  - Refined logo wordmark typography (`font-bold font-heading`) for cleaner visual balance.

## 2. Hero & Shared CMS Blocks
- **`apps/website/src/components/blocks/HeroBlock.tsx`**
  - Removed forced `lg:min-h-[calc(100vh-100px)]` on text-only heroes; when no visual/metrics exist, the hero uses compact vertical padding and centers its copy (`lg:col-span-12 max-w-3xl mx-auto text-center`), eliminating the 5-column empty right gap.
  - Removed invalid `bg-primary/50/12`, hardcoded `bg-rose-400/12`, and hardcoded `from-primary to-emerald-600` CTA gradient; replaced with theme-token `bg-primary hover:bg-primary-hover` and `bg-primary/10`.
  - Refined `h1` weight from `font-black` to `font-extrabold font-heading` and removed unused eslint-disable comment.
- **`apps/website/src/components/home/HeroResultsVisual.tsx`**
  - Replaced invalid `bg-primary/50/18` and hardcoded `bg-rose-400/18` glows with `bg-primary/15` and `bg-accent/15`; removed unused eslint-disable comment.
- **`apps/website/src/components/blocks/CaseStudyShowcaseBlock.tsx`**
  - Removed fabricated `defaultCase` (`NexScale Cloud Platforms`, `4.85x`, `+304%`, `920/mo`, `$19`, `-77%`). Component now renders strictly from CMS `block.content` (`company` + `metrics`) and returns `null` when empty.
- **`apps/website/src/components/blocks/CaseStudiesBlock.tsx`**
  - Removed dead `DEFAULT_CASE_STUDIES` array (`Apex Cloud Infrastructure`, `UrbanLux Apparel`, `Synapse Financial Networks`).
- **`apps/website/src/components/home/ClientLogoMarquee.tsx`**
  - Removed hardcoded unverified partner tier claims (`Google Cloud Premier Partner`, `HubSpot Certified Diamond`, etc.). Component now accepts `logos` prop and returns `null` when empty.
- **`apps/website/src/components/blocks/FeatureGridBlock.tsx`, `PricingBlock.tsx`, `ComparisonTableBlock.tsx`, `FaqBlock.tsx`**
  - Removed unverified SLA claims (`< 3m Response SLA`, `under 2 hours`, `Sub-2hr Response`, `within 2 business hours`) and unverified metric/compliance badges (`Top 3 Commercial Rank`, `+48% Form Completion`, `4.5x+ ROAS`, `DPDP / GDPR Compliance`) from fallback defaults.

## 3. Page-Level Fixes & Content Integrity
- **`apps/website/src/app/page.tsx`**
  - Removed `FALLBACK_STATS_BLOCK`, `FALLBACK_TESTIMONIALS_BLOCK`, `FALLBACK_CASE_STUDY_BLOCK`, and unconditional `<ClientLogoMarquee />`.
  - Updated `FALLBACK_HERO_SLIDER_BLOCK` and `FALLBACK_CTA_BLOCK` with clear, non-fabricated messaging and CTAs (`Let's Talk` -> `/contact`, `Explore Our Services` -> `/services`).
- **`apps/website/src/app/about/page.tsx`**
  - Fixed empty-space & sample-text bug by bypassing single-block seeded `"Sample content"` Hero overrides so the full structured About page (Hero, Core Values, Capabilities, CTA) renders cleanly while preserving full multi-block CMS control.
  - Replaced unverified compliance/SLA claims and generic squad placeholders; passed `menu={footerMenu}` to `<Footer />`.
- **`apps/website/src/app/contact/page.tsx` & `apps/website/src/components/forms/ContactForm.tsx`**
  - Removed fabricated `"4-Hour SLA Response"`, `"Zero-Compromise Compliance"`, `"Bengaluru & San Francisco"` claims, and the fake `"Ananya Rao • Apex Cloud Solutions • 340%"` testimonial.
  - Replaced left column with CMS-driven `Direct Contact Channels` (`supportEmail`, `supportPhone`, `address`) and an honest `"What Happens Next"` consultation overview.
  - Fixed `ContactForm.tsx` to send `(initialRegion || "in").toLowerCase()` instead of hardcoded `"global"`, and replaced fake placeholders (`Sarah Jenkins`, `Global Enterprise Inc.`).
- **`apps/website/src/app/case-studies/page.tsx`**
  - Added clean `"Case Studies Coming Soon"` empty state when zero published case studies exist in CMS; passed `menu={footerMenu}` to `<Footer />`.
- **`apps/website/src/app/services/page.tsx` & `apps/website/src/app/services/[slug]/page.tsx`**
  - Removed fabricated `+280%` fallback metric in `getFallbackService`, made `heroMetric` optional, bypassed single-block `"Sample content"` seeded Hero overrides, and passed `menu={footerMenu}` to `<Footer />`.
- **`apps/website/src/app/privacy/page.tsx` & `apps/website/src/app/terms/page.tsx`**
  - Bypassed single-block `"Sample policy/terms — legal review required."` seeded Hero overrides so the full structured legal pages render cleanly; removed unverified compliance subtitle claims; passed `menu={footerMenu}` to `<Footer />`.

## 4. Backend Seed Cleanup
- **`backend/src/Nexora.Infrastructure/Persistence/StartupSeeder.cs`**
  - Removed `"Sample content — customize in Admin CMS."`, `"Sample policy — legal review required."`, and `"Sample terms — legal review required."` prefixes from seeded CMS pages.
