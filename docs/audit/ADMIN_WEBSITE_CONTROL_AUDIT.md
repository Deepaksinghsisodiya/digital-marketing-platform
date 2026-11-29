# Nexora — Admin-to-Website Control & Configuration Audit

**Audit Date:** 2026-11-29  
**Scope:** End-to-end inspection of `apps/admin` (React + Vite), `backend/src` (.NET 10 Minimal API + EF Core + SQL Server), and `apps/website` (Next.js 15 App Router).

---

## 1. Architecture Overview & Data Flow

```text
Admin Panel (apps/admin :5173)
   │  RTK Query (apps/admin/src/store/api/adminApi.ts) + Cookie Auth + X-XSRF-TOKEN
   ▼
Backend API (Nexora.Api :5201)
   │  Minimal APIs + Permissions (RequireAuthorization(Permissions.*)) + IOutputCacheStore eviction
   ▼
Application & Domain (Nexora.Application / Nexora.Domain / Nexora.Infrastructure)
   │  SiteSettingsService, CmsService, LeadService, BlogService, MenuEndpoints, MediaService
   ▼
SQL Server Database (NexoraDb)
   │  SiteSettings (SingletonId=1, RowVersion), Pages, PageVersions, NavigationMenus,
   │  NavigationMenuItems, Services, CaseStudies, Testimonials, Faqs, BlogPosts,
   │  MediaAssets, FormDefinitions, Leads, LeadActivities
   ▼
Public Website (apps/website :3000)
   │  Server Components + middleware.ts -> GET /api/v1/public/*
   └── Renders: layout.tsx, page.tsx, Header, Footer, BlockRenderer, [...slug], /blog, /services, /contact
```

---

## 2. Verified Working Controls (End-to-End)

| Domain | Admin Screen | Backend Endpoint / Entity | Website Consumer | Evidence |
|---|---|---|---|---|
| **Company Identity & Contact** | `SettingsPage.tsx` (General) | `GET/PATCH /api/v1/admin/settings`, `GET /api/v1/public/site-settings` (`SiteSettings`) | `layout.tsx`, `Header.tsx`, `Footer.tsx`, `MobileStickyBar.tsx`, `FloatingWhatsApp.tsx` | Verified in code & live `GET /api/v1/public/site-settings` |
| **Maintenance Mode (Basic)** | `SettingsPage.tsx` (Site Controls & Maintenance) | `SiteSettings.SectionVisibilityJson` (`maintenanceMode`, `maintenanceTitle`, `maintenanceMessage`, `maintenanceEta`) | `layout.tsx` -> `MaintenanceScreen.tsx` | Implemented & compiled cleanly (`tsc --noEmit`, `vite build`) |
| **Homepage Section Visibility & Global Widgets** | `SettingsPage.tsx` (Site Controls & Maintenance) | `SiteSettings.SectionVisibilityJson` (`showHero`, `showMetricsBar`, `showCapabilitiesGrid`, `showBlogInsights`, `showCtaBanner`, `showFaq`, `showWhatsAppWidget`, `showMobileStickyBar`, `showCookieBanner`) | `page.tsx`, `layout.tsx` | Verified in `page.tsx#L272-L351` & `layout.tsx` |
| **Header Navigation & Mega-Menu** | `MenusPage.tsx`, `NavbarStudioPanel.tsx` | `MenuEndpoints.cs` (`NavigationMenus`, `NavigationMenuItems`) | `Header.tsx` via `getPublicMenu("header", region.code)` | Live `GET /api/v1/public/menus/header` returned 5 items |
| **Announcement Bar** | `AnnouncementBarPage.tsx` | `SiteSettings.AnnouncementBarJson` | `Header.tsx` -> `AnnouncementBar.tsx` | Verified in `Header.tsx#L150` & unit test |
| **Dynamic Redirects** | `RedirectsPage.tsx` | `SiteSettings.RedirectRulesJson` | `apps/website/src/middleware.ts` | Fetches `redirectRulesJson` with 15s cache & executes 301/302 |
| **CMS Pages & Page Builder** | `PagesListPage.tsx`, `PageEditorPage.tsx` | `CmsEndpoints.cs`, `CmsService.cs` (`Pages`, `PageVersions`, `PreviewTokens`) | `page.tsx`, `[...slug]/page.tsx`, `about`, `careers`, `industries`, `pricing`, `privacy`, `terms`, `cookies`, `accessibility`, `preview/page.tsx` | Live `GET /api/v1/public/pages/home?locale=IN` returned 9 blocks |
| **Services, Case Studies, Testimonials, FAQs, Blog** | `ServicesCatalogPage.tsx`, `CaseStudiesPage.tsx`, `TestimonialsPage.tsx`, `FaqsPage.tsx`, `PostsPage.tsx` | `CmsEndpoints.cs`, `BlogEndpoints.cs` | `/services`, `/services/[slug]`, `/case-studies`, `/blog`, `/blog/[slug]`, `feed.xml` | Verified in backend integration tests (`112/112`) |
| **Forms, Leads & Opt-Out** | `FormBuilderTab` (`SettingsExtensionsTabs.tsx`), `LeadsPage.tsx` | `LeadEndpoints.cs`, `LeadService.cs` (`FormDefinitions`, `Leads`, `LeadActivities`) | `ContactForm.tsx`, `Footer.tsx`, `BookingEmbed.tsx`, `/unsubscribe` | Verified live (`POST /api/v1/public/forms/unsubscribe` 200 OK; `LeadIntegrationTests`) |
| **Media Library** | `MediaLibraryPage.tsx` | `MediaEndpoints.cs` (`MediaAssets`) | `Header.tsx`, `Footer.tsx`, `BlockRenderer` | Verified in `MediaAndMenuIntegrationTests.cs` |
| **Tracking Pixels & Analytics** | `SettingsPage.tsx` (Marketing Pixels) | `SiteSettings.TrackingCodesJson` | `TrackingScripts.tsx` (consent-gated via `CookieBanner.tsx`) | Verified in `layout.tsx` |

---

## 3. Partially Working, Disconnected, & Missing Controls

1. **Maintenance Mode — HTTP 503, Scheduling & Admin Bypass (`PARTIALLY WORKING`):**
   - `layout.tsx` renders `MaintenanceScreen`, which returns **HTTP 200** instead of **HTTP 503 Service Unavailable** (critical for SEO).
   - No `maintenanceStartAtUtc` / `maintenanceEndAtUtc` automatic schedule window.
   - No administrator preview bypass cookie/token to view the live site while maintenance mode is active.
2. **Footer Menu & Description (`PARTIALLY WORKING` / `NOT CONNECTED TO WEBSITE`):**
   - `GET /api/v1/public/menus/footer` exists and returns 4 items in live runtime, **but `Footer.tsx` does NOT fetch it**. Instead, `Footer.tsx` renders `siteConfig.company.description`, `siteConfig.services.map(...)`, and `siteConfig.industries.map(...)`, and still contains hardcoded `text-teal-600` / `bg-teal-600` classes instead of `text-primary` / `bg-primary`.
3. **LegalName & Address in `PublicSiteSettingsDto` (`PARTIALLY WORKING`):**
   - `SiteSettings` entity and Admin `SiteSettingsDto` store `LegalName` and `Address`, **but `PublicSiteSettingsDto` omits both**, forcing `Footer.tsx` to fall back to `siteConfig`.
4. **Landing Pages & Sub-Pages Not CMS-Connected (`NOT CONNECTED TO WEBSITE`):**
   - `lp/google-ads/page.tsx`, `lp/meta-ads/page.tsx`, `free-audit/page.tsx`, `book-a-call/page.tsx`, and `industries/[slug]/page.tsx` are static Next.js pages that do not query `getPublicPage(...)`.
5. **Global SEO, Robots.txt & Canonical URLs (`PARTIALLY WORKING`):**
   - `robots.ts` is hardcoded (`disallow: ["/preview", "/api/"]`) with no Admin UI.
   - Live `http://localhost:3000/` HTML check showed `HAS_CANONICAL=False` (homepage does not emit `<link rel="canonical">`).
   - `sitemap.ts` includes CMS pages and blog posts, but does not include dynamic `/services/[slug]` or `/industries/[slug]` from the database if not created as CMS pages.
6. **404 Page (`not-found.tsx`) & HTTP Status (`PARTIALLY WORKING`):**
   - `not-found.tsx` hardcodes `"NEXORA"` instead of `siteSettings?.companyName`.
   - Live request to `/definitely-missing-page-404` returned `HTTP 200` in Next.js dev streaming mode.
7. **Theme Studio Removed by Design (`NOT APPLICABLE`):**
   - Per explicit product decision, dynamic multi-theme switching (`ThemeSwitcher`, `ThemeStudioPage`, `MapThemeEndpoints`) was removed and replaced by single-file CSS `:root` Blue theme (`#2563EB`) in `apps/admin/src/index.css` and `apps/website/src/app/globals.css`.
