# Nexora Public Website — Complete Audit Report (Phase B)

> **Scope:** End-to-end audit of `apps/website` (27 App Router routes, layout chrome, reusable blocks, forms, theme tokens, SEO, accessibility) and its live backend CMS integration (`backend/src/Nexora.Infrastructure/Persistence/StartupSeeder.cs` + `GET /api/v1/public/*`).

---

## 1. Executive Summary & Priority Matrix

| Priority | Count | Key Findings |
| :--- | :---: | :--- |
| **Critical** | 5 | 1) `"Sample content — customize in Admin CMS."` seeded on 29 CMS pages & rendered live on `/about`, `/services`, `/case-studies`, `/privacy`, `/terms`; 2) Fabricated testimonials, fake client names, and unverified SLA/compliance claims on `/contact`, `/`, `CaseStudyShowcaseBlock`, `ClientLogoMarquee`; 3) Desktop mega-menu lacks outside-click close, viewport right-edge clamping, and max-height scroll, causing form overlap on `/contact`; 4) Mobile accordion omits parent landing URL and `aria-expanded`; 5) `HeroBlock` forces `calc(100vh-100px)` + 5-col empty right grid when `HeroResultsVisual` returns `null`. |
| **High** | 6 | 1) `about/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`, `services/page.tsx` skip their structured content whenever a single seeded `Hero` block exists in CMS; 2) `CaseStudiesBlock` returns `null` on `/case-studies` when empty (leaving blank gap between Hero and CTA); 3) `HeroBlock` CTA hardcodes `emerald-600` gradient & invalid `bg-primary/50/12` class; 4) `BlockRenderer` renders empty bordered `<Reveal>` wrappers when child blocks return `null`; 5) `ContactForm` hardcodes `region: "global"` ignoring `initialRegion` and uses fake placeholder names (`Sarah Jenkins`); 6) `services/[slug]` has 4 slugs from `/services` (`ai-integration`, `ai-chatbots`, `workflow-automation`, `marketing-automation-crm`) falling back to `getFallbackService()` with fabricated `+280%` metrics. |
| **Medium** | 5 | 1) `about`, `case-studies`, `privacy`, `terms`, `services`, `services/[slug]` omit `menu={footerMenu}` on `<Footer />`, causing redundant client fetch; 2) `StatsBlock`, `FeatureGridBlock`, `PricingBlock`, `ComparisonTableBlock`, `FaqBlock` contain unverified SLA/metric fallbacks; 3) `Header.tsx` lacks keyboard arrow navigation & mobile drawer focus trap; 4) `sitemap.ts` omits static routes (`/about`, `/services`, `/case-studies`, `/pricing`, `/industries`); 5) `next lint` reports `@next/next/no-img-element` warnings in `page.tsx`, `BentoGridBlock.tsx`, `TeamBlock.tsx` and unused eslint-disable in `HeroBlock.tsx` / `HeroResultsVisual.tsx`. |
| **Low** | 3 | 1) Mixed `rounded-2xl` / `rounded-3xl` card radii and heavy `font-black` (900) headings; 2) `HeroResultsVisual.tsx` contains leftover teal/rose glow tokens; 3) Dead `DEFAULT_CASE_STUDIES` array in `CaseStudiesBlock.tsx`. |

---

## 2. Page-Wise Audit Inventory

| Route | Layout & Spacing | Typography & Colors | Content & CMS Integration | Functional / A11y / SEO Issues | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` (`app/page.tsx`) | `HeroBlock` + `StatsBlock` + `FeatureGridBlock` + `CaseStudyShowcaseBlock` + `ProcessTimelineBlock` + `TestimonialsBlock` + `FaqBlock` + `CtaBlock` + `ClientLogoMarquee` + Blog strip | Uses `font-black` headings; `HeroBlock` uses `from-primary to-emerald-600` & `bg-primary/50/12` | `FALLBACK_STATS_BLOCK` (`4.85x ROAS`, `$140M+`), `FALLBACK_TESTIMONIALS_BLOCK` (`Marcus Vance`, `Sarah Jenkins`, `Rohan Patel`), unconditional `<ClientLogoMarquee />` | `<img>` lint warning at line 413; live CMS `home` page seeds `4.85x` ROAS | **Critical** |
| `/about` (`app/about/page.tsx`) | When CMS has 1 `Hero` block, renders ONLY Hero (`min-h-[calc(100vh-100px)]`) with 5 empty columns on right & huge empty space | `font-black` hero & CTA headings | Live DB `/pages/about` returns `"Sample content — customize in Admin CMS."`; fallback `LEADERSHIP` uses generic squads & `"strict SLA compliance"` | Omits `menu={footerMenu}`; skips structured Values & Capabilities when CMS only has a Hero block | **Critical** |
| `/contact` (`app/contact/page.tsx` + `ContactForm.tsx`) | 2-column grid (`lg:col-span-5` + `lg:col-span-7`); Header mega-menu can overlap top of form | `indigo-50`, `purple-50`, `emerald-50` hardcoded instead of theme tokens; `rounded-3xl` quote card | Fake `"4-Hour SLA Response"`, `"Zero-Compromise Compliance"`, `"Bengaluru & San Francisco"`, fake testimonial (`"Ananya Rao • Apex Cloud Solutions • 340%"`); `ContactForm` placeholders (`Sarah Jenkins`, `Global Enterprise Inc.`) | `ContactForm` hardcodes `region: "global"` instead of `initialRegion`; `pages/contact` returns 404 from API | **Critical** |
| `/services` (`app/services/page.tsx`) | `ServicesCatalogView` with search & pillar tabs | `font-black` h1, `rounded-3xl` filter bar | Live DB `/pages/services` has `"Sample content — customize in Admin CMS."` single Hero block, hiding `ServicesCatalogView` | Does not fetch `/api/v1/public/services`; 4 linked slugs missing from `SERVICES_DATA`; omits `menu={footerMenu}` | **High** |
| `/services/[slug]` (`app/services/[slug]/page.tsx`) | Hero + Deliverables + Process + FAQs + CTA | `font-black` headings | Hardcoded `heroMetric` (`+340%`, `4.2x`, `+68%`, `5.4x`, `< 0.8s`, `10x`); `getFallbackService` invents `+280%` | Live DB `services/*` pages have `"Sample content — customize in Admin CMS."`; omits `menu={footerMenu}` | **High** |
| `/case-studies` (`app/case-studies/page.tsx`) | Hero + `CaseStudiesBlock` + CTA | `font-black` headings | Live DB has `"Sample content — customize in Admin CMS."`; `CaseStudiesBlock` returns `null` when empty, leaving blank gap | No clean empty state when 0 published case studies exist; omits `menu={footerMenu}` | **High** |
| `/blog` & `/blog/[slug]` | 3-col article grid + clean empty state | `font-extrabold` h1 | Live API returns seeded post with `"Aarav Sharma, Chief Growth Strategist"` & `"10x ROI"` | Good empty state & `DOMPurify` sanitization; check author/copy in DB seed | **Medium** |
| `/pricing` (`app/pricing/page.tsx`) | Hero + `PricingBlock` + `ROICalculatorBlock` + `ComparisonTableBlock` | Consistent theme tokens | `PricingBlock` & `ComparisonTableBlock` hardcode `"under 2 hours"` SLA & `"DPDP + GDPR"` | Live DB `/pages/pricing` has `"Sample content — customize in Admin CMS."` | **High** |
| `/industries` & `/industries/[slug]` | 8-sector grid + detail page | Consistent cards | `industries/page.tsx` line 75 claims `"DPDP & HIPAA Compliance"`; `[slug]` has `+312%`, `4.2x` stats | Live DB `industries/*` have `"Sample content — customize in Admin CMS."` | **Medium** |
| `/privacy`, `/terms`, `/cookies`, `/accessibility` | Clean `max-w-4xl` prose layout in fallback | `font-black` h1 | Live DB returns `"Sample policy — legal review required."` single Hero block, hiding full legal text | Omits `menu={footerMenu}`; `/accessibility` claims WCAG 2.1 AA without formal audit | **High** |
| `/free-audit`, `/book-a-call`, `/thank-you`, `/search`, `/careers`, `/lp/*`, `/maintenance`, `/preview`, `/unsubscribe`, `/[...slug]` | Functional layouts | Mostly consistent | `lp/google-ads`, `lp/meta-ads`, `free-audit`, `book-a-call` reuse `ContactForm` | Verify no fake SLA claims or broken links | **Medium** |

---

## 3. Shared Component & Chrome Audit

1. **`Header.tsx` & Mega Menu:**
   - **Positioning/Overflow:** `left-0` on `lg:w-[700px] xl:w-[820px]` can overflow right edge on centered nav items; no `max-h-[75vh] overflow-y-auto`.
   - **Interaction:** Missing outside-click (`pointerdown` / `mousedown`) handler to dismiss open dropdown when clicking on page content (e.g., `/contact` form).
   - **Mobile Accordion:** Missing `aria-expanded` on accordion toggle; parent `item.url` is unreachable when `item.children.length > 0`.
   - **Typography:** Logo wordmark uses `font-black` instead of crisp `font-bold`.
2. **`BlockRenderer.tsx`:**
   - Wraps every non-Hero block in `<Reveal as="div" className="w-full ${toneClass}">` even when the inner component returns `null`, producing empty bordered bands.
3. **`HeroBlock.tsx` & `HeroResultsVisual.tsx`:**
   - Forces `lg:min-h-[calc(100vh-100px)]` even on short single-column heroes; leaves 5 empty grid columns when `HeroResultsVisual` is `null`; hardcodes `from-primary to-emerald-600` CTA gradient and invalid `bg-primary/50/12` class.
4. **Global Design Tokens (`globals.css` + `layout.tsx`):**
   - `globals.css` defines `--nexora-navy: #101828`, `--nexora-primary: #2563EB`, `--nexora-background: #FFFFFF`, `--nexora-surface: #F8FAFC`, `--nexora-border: #E4E7EC`, `--nexora-font-heading: Plus Jakarta Sans`, `--nexora-font-sans: Inter`.
   - `layout.tsx` injects `<style id="nexora-dynamic-theme">` from Admin `themeTokensJson`. Some pages (`contact/page.tsx`, `HeroBlock.tsx`) bypass tokens with hardcoded `indigo-*`, `purple-*`, `emerald-*`, `rose-*`.
