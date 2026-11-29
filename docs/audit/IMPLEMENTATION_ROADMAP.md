# Nexora — Admin-to-Website Control Implementation Roadmap

## P0 — Critical

### 1. `GAP-AUD-01`: Production-Grade Maintenance Mode (HTTP 503, Schedule, Admin Bypass)
- **Proposed Solution:**
  - Add `maintenanceStartAtUtc` & `maintenanceEndAtUtc` to `SiteSettings` / `SectionVisibilityJson` + Admin `SettingsPage`.
  - Check maintenance state in `apps/website/src/middleware.ts`: rewrite public visitors to `/maintenance` (returning **HTTP `503 Service Unavailable`** with `Retry-After` header), while allowing `_next`, `/api`, and authenticated Admin preview cookies (`nexora_maintenance_bypass`) to view the live site.
- **Dependencies:** `SettingsPage.tsx`, `middleware.ts`, `apps/website/src/app/maintenance/page.tsx`.
- **Tests:** Integration test verifying `503` status when active, automatic restoration after `maintenanceEndAtUtc`, and bypass with valid admin token.
- **Complexity:** Medium.

---

## P1 — High

### 2. `GAP-AUD-02`: Wire `Footer.tsx` to `getPublicMenu("footer")` + `GAP-AUD-12` Blue Tokens
- **Proposed Solution:** Fetch `getPublicMenu("footer", region.code)` in `layout.tsx` / pages or pass `footerMenu` into `<Footer settings={siteSettings} menu={footerMenu} />`; replace `siteConfig.services` / `siteConfig.industries` static lists with dynamic menu columns and replace `teal-600/700` with `primary`/`primary-hover`.
- **Complexity:** Small.

### 3. `GAP-AUD-03`: Expose `LegalName` & `Address` in `PublicSiteSettingsDto`
- **Proposed Solution:** Add `string LegalName` and `string Address` to `PublicSiteSettingsDto` in `SiteSettingsDtos.cs` and `SiteSettingsService.cs`.
- **Complexity:** Small.

### 4. `GAP-AUD-05` & `GAP-AUD-07`: Canonical URL on `/` & True HTTP 404 Handling
- **Proposed Solution:** Add `alternates: { canonical: siteUrl }` to `app/page.tsx` `generateMetadata()`; update `not-found.tsx` to read `companyName` from `getPublicSiteSettings()` and ensure missing `[...slug]` routes return HTTP `404`.
- **Complexity:** Small.

### 5. `GAP-AUD-08` & `GAP-AUD-09`: Connect Remaining Pages to CMS Page Builder
- **Proposed Solution:** Wire `lp/google-ads/page.tsx`, `lp/meta-ads/page.tsx`, `free-audit/page.tsx`, `book-a-call/page.tsx`, and `industries/[slug]/page.tsx` to `getPublicPage(slug, region.code)` with their current JSX as fallback.
- **Complexity:** Medium.

---

## P2 — Medium

### 6. `GAP-AUD-04` & `GAP-AUD-06`: Admin-Managed `robots.txt` & Full Dynamic Sitemap
- **Proposed Solution:** Add `RobotsTxtContent` + `DefaultOgImageMediaId` to `SiteSettings` & Admin `SettingsPage`; update `robots.ts` and `sitemap.ts` (include `/services/[slug]` from `/api/v1/public/services`).
- **Complexity:** Medium.

### 7. `GAP-AUD-10` & `GAP-AUD-13`: Footer Description / Copyright / Hours & Scheduled Unpublish
- **Proposed Solution:** Add `Tagline`, `BusinessHours`, `CopyrightText` to `SiteSettings`; add `ScheduledUnpublishAtUtc` to `Page` entity and background scheduler.
- **Complexity:** Medium.

---

## P3 — Low

### 8. `GAP-AUD-11`: Admin-Editable Cookie Notice & Error Page Copy
- **Proposed Solution:** Allow customizing `CookieBanner` title/description and default fallback messages from `SettingsPage`.
- **Complexity:** Small.
