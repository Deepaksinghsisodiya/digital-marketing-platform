# Nexora Public Website — Complete Deep UI/UX, Theme, Fonts, Sections & Content Audit

> **Purpose:** Complete single-file reference of the current Nexora Public Website (`apps/website`) architecture, visual language, sections, theme tokens, typography, icons, animations, content sources, and UI/UX improvement opportunities.

---

## 1. Tech Stack & UI Foundation (`apps/website/package.json`)
- **Framework:** Next.js `15.2.1` (App Router) + React `19.0.0` + TypeScript
- **Styling:** Tailwind CSS + CSS Custom Properties (`apps/website/src/app/globals.css`) + `class-variance-authority` + `tailwind-merge`
- **UI Primitives:** Radix UI (`@radix-ui/react-accordion`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@radix-ui/react-slot`)
- **Icons:** `lucide-react` (`1.16.0`) + inline brand SVG icons in `Footer.tsx` (LinkedIn, X/Twitter, Instagram, Facebook)
- **Motion & Interactions:** `framer-motion` (`14.14.0`) + `embla-carousel-react` / `embla-carousel-autoplay` (`8.6.0`)
- **Forms & Validation:** `yup` (`1.7.1`) + `libphonenumber-js` (`1.11.20`) + `sonner` (`2.0.8`)
- **i18n & Sanitization:** `next-intl` (`3.26.3`), `isomorphic-dompurify` (`4.7.0`)

---

## 2. Theme, Color Palette & Dynamic Customization

### Default Active Theme: **Navy + Electric Blue + White** (`apps/website/src/app/globals.css`)
| Role | CSS Variable | Hex / Value | Where Applied |
| :--- | :--- | :--- | :--- |
| **Primary Navy / Headings** | `--nexora-navy`, `--nexora-ink` | `#101828` | Headings, dark sections (`CtaBlock`, `CaseStudyShowcaseBlock`, `InteractiveROICalculator`, `Footer`) |
| **Brand Blue (Primary CTA)** | `--nexora-primary` | `#2563EB` | Primary buttons, active nav links, focus rings, icons, badges |
| **Primary Hover / Active** | `--nexora-primary-hover`, `--nexora-primary-active` | `#1D4ED8` / `#1E40AF` | Hover & pressed button states |
| **Electric Blue (Accent)** | `--nexora-accent` | `#3B82F6` | Accent highlights, gradients, badges |
| **Light Blue Tint** | `--nexora-secondary`, `--nexora-blue-light` | `#EFF6FF` | Soft pill badges, icon containers, hover tints |
| **Main Page Background** | `--nexora-background` | `#FFFFFF` | Primary light canvas |
| **Secondary Surface** | `--nexora-surface` | `#F8FAFC` | Alternating sections, subtle cards |
| **Body Text** | `--nexora-body` | `#475467` | Paragraph and supporting copy |
| **Muted Text** | `--nexora-muted` | `#667085` | Captions, timestamps, breadcrumbs |
| **Border Hairline** | `--nexora-border` | `#E4E7EC` | 1px card & section dividers |
| **Footer Background** | `--nexora-footer-bg` | `#101828` | Dark navy footer + pre-footer strip |
| **Semantic Status** | `--nexora-green`, `--nexora-orange`, `--nexora-pink` | `#10B981`, `#F59E0B`, `#F43F5E` | Verified metrics, maintenance alerts, form errors |

### Admin-Driven Runtime Theme Switching (`layout.tsx` + `WebsiteThemeTab.tsx`)
- Admin can select from **4 built-in presets** (*Nexora Blue*, *Modern Violet*, *Emerald Corporate*, *Minimal Monochrome*) or customize all 9 color tokens.
- Saved into `SiteSettings.ThemeTokensJson` and injected server-side into `<head>` via `<style id="nexora-dynamic-theme">`.

---

## 3. Typography System (`apps/website/src/app/layout.tsx`)
- **Heading Font:** `Plus Jakarta Sans` (`next/font/google`, `--font-heading`, weights `500`, `600`, `700`, `800`) applied to `h1`–`h6`.
- **Body Font:** `Inter` (`next/font/google`, `--font-sans`, weights `400`, `500`, `600`, `700`).
- **Typical Scale Across Sections:**
  - Hero Headline (`h1`): `text-3xl sm:text-4xl lg:text-5xl` (`font-bold` / `font-black`, tight tracking)
  - Section Headings (`h2`): `text-2xl sm:text-4xl lg:text-5xl`
  - Card Titles (`h3`/`h4`): `text-base` to `text-xl`
  - Body Copy: `text-sm` to `text-base` (`leading-relaxed`)
  - Micro-labels / Badges: `text-[10px]`–`text-xs` (`uppercase tracking-wider font-bold`)

---

## 4. Layout Chrome (Global Shell)
1. **Announcement Bar (`components/layout/AnnouncementBar.tsx`):** Dismissible top ticker controlled via Admin `AnnouncementBarPage`.
2. **Header (`components/layout/Header.tsx`):**
   - Sticky white glass navbar (`backdrop-blur-md`).
   - Brand logo/emblem, dynamic CMS navigation (`getPublicMenu("header")`) with multi-column dropdowns, Global Search trigger (`SearchDialog`), Region/Currency switcher (`RegionSwitcher`), and primary CTA button.
   - Responsive mobile slide-out drawer.
3. **Footer (`components/layout/Footer.tsx`):**
   - **Pre-Footer Conversion Strip:** Dark slate band with *"Free Growth Audit"* + *"Book a Strategy Call"* buttons.
   - **4-Column Dark Navy (`#101828`) Grid:** Brand bio + real contact coordinates + dynamic social icons (`socialLinksJson`), dynamic Footer Menu columns (`getPublicMenu("footer")`), Quick Links, and Newsletter email subscription form.
   - **Sub-Footer:** Dynamic copyright (`copyrightText` / `legalName`), legal links (`/privacy`, `/terms`, `/cookies`), Cookie Settings modal trigger, and Scroll-to-Top button.
   - Bottom padding `pb-16 sm:pb-0` to clear `MobileStickyBar` on mobile screens.
4. **Mobile & Utility Overlays:**
   - `MobileStickyBar.tsx` (Call / WhatsApp / Book Call sticky bar on mobile)
   - `FloatingWhatsApp.tsx` (toggleable in Admin)
   - `CookieBanner.tsx` (Admin-editable title & message)
   - `ScrollProgressBar.tsx` (top reading/scroll progress bar)

---

## 5. Complete Page & Route Inventory (`apps/website/src/app/`) — 27 Routes
| Category | Routes | CMS / Data Source |
| :--- | :--- | :--- |
| **Core Marketing** | `/`, `/about`, `/contact`, `/pricing`, `/case-studies` | `getPublicPage(slug)` + fallback JSX |
| **Services & Sectors** | `/services`, `/services/[slug]`, `/industries`, `/industries/[slug]` | `getPublicPage(slug)` + static fallback data |
| **Conversion & Lead Gen** | `/free-audit`, `/book-a-call`, `/lp/google-ads`, `/lp/meta-ads`, `/thank-you` | `getPublicPage(slug)` + `ContactForm` / `PPCLeadForm` |
| **Editorial & Search** | `/blog`, `/blog/[slug]`, `/search` | `/api/v1/public/posts`, `/api/v1/public/search` |
| **Company & Legal** | `/careers`, `/privacy`, `/terms`, `/cookies`, `/accessibility` | `getPublicPage(slug)` + fallback copy |
| **System & Utility** | `/maintenance` (HTTP 503), `/preview`, `/unsubscribe`, `/design-system`, `/[...slug]` | Middleware + CMS dynamic catch-all |

---

## 6. Homepage Section Flow (`apps/website/src/app/page.tsx`)
When no custom block order overrides it, the homepage renders this visual rhythm:
1. **Hero Section (`HeroBlock` + `HeroResultsVisual`):** Split layout — left side headline, subheadline, dual CTAs, quick audit input; right side bento analytics/ROI visual card + slide carousel.
2. **Client Logo Strip (`ClientLogoMarquee` / `LogoStripBlock`):** Horizontal marquee below the hero.
3. **Key Metrics (`StatsBlock`):** 4-column metric strip (`CountUp` / `NumberTicker` animations).
4. **Services / Capabilities Grid (`FeatureGridBlock`):** Service cards with icons, descriptions, and links (hydrated from Admin Services Catalog / CMS).
5. **Case Study Spotlight (`CaseStudyShowcaseBlock`):** **Dark Slate (`#020617` / `#101828`) contrast section** with Before → After metric cards, client quote, and Case Studies CTA.
6. **90-Day Process (`ProcessTimelineBlock` / `ProcessSteps`):** 4-step methodology (*Discover → Strategize → Execute → Optimize*).
7. **Testimonials (`TestimonialsBlock`):** Client quotes managed via Admin `TestimonialsPage`.
8. **FAQ Accordion (`FaqBlock`):** Expandable Radix accordion managed via Admin `FaqsPage`.
9. **Closing CTA (`CtaBlock`):** **Dark Navy/Slate executive card** with value checklist + *"Schedule Executive Diagnostic"* CTA.
10. **Latest Insights (`blog` preview strip on `/`):** Latest 3 published blog posts from `/api/v1/public/posts`.

---

## 7. Motion & Visual Effects Library (`apps/website/src/components/motion/`)
- `Reveal`, `Stagger`, `ParallaxSection`, `PageTransition`, `ScrollProgressBar`, `ReadingProgressBar`
- Interactive card/text effects: `SpotlightCard`, `TiltCard`, `MagneticButton`, `AnimatedButton`, `AnimatedHeading`, `SplitText`, `TypewriterText`, `CountUp`, `NumberTicker`, `GradientText`, `CursorGlow`, `Marquee`, `AnimatedBeam`, `ProgressLine`.
- Controlled globally via Admin `animationMode` (`"full" | "reduced" | "off"`) on `<html data-animation-mode="...">`.

---

## 8. Honest UI/UX Critique & Improvement Opportunities (For Design Review)
1. **Heavy Font Weights (`font-black`) in Several Blocks:**
   - Several headings and badges still use `font-black` (900) and `uppercase tracking-widest` pill badges above every section, which can feel slightly heavy compared to ultra-minimal Stripe/Linear typography (`font-bold` 700 / `font-semibold` 600).
2. **Card Border Radius & Shadow Consistency:**
   - Some cards mix `rounded-2xl`, `rounded-3xl`, and `rounded-4xl` with `shadow-xl`/`shadow-2xl`; tightening to `rounded-xl`/`rounded-2xl` with crisp 1px `#E4E7EC` borders will make the layout feel cleaner.
3. **Hero Visual Simplicity & Content Authenticity:**
   - Default fallback blocks (`CaseStudyShowcaseBlock`, `TestimonialsBlock`, `ClientLogoMarquee`) contain illustrative sample metrics/quotes unless replaced in Admin CMS — for real production launch, replace or hide sample proof blocks via Admin CMS until real client data is published.
4. **Custom Font/Radius Controls in Admin Theme Tab:**
   - Currently `WebsiteThemeTab.tsx` controls the **9 color tokens + 4 presets** live; **Heading/Body Font selector**, **Container Width**, and **Card/Button Radius** controls are not yet exposed as live selectors in `WebsiteThemeTab.tsx`.
5. **Service Detail Pages (`/services/[slug]`):**
   - Currently read from `getPublicPage("services/${slug}")` or fallback static arrays rather than directly fetching `/api/v1/public/services/{slug}`.
6. **Raw `<img>` Tags (`next lint` Warnings):**
   - `app/page.tsx`, `BentoGridBlock.tsx`, and `TeamBlock.tsx` use `<img>` instead of `next/image` (flagged by `@next/next/no-img-element` warnings during `next lint`).
