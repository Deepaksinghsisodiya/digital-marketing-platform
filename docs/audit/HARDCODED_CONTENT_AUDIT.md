# Nexora — Hardcoded Content Audit (`apps/website`)

Every hardcoded dependency found in `apps/website/src` is classified below as:
- **A:** Legitimate technical constant
- **B:** Environment-specific configuration
- **C:** Business content that should be CMS/settings-driven
- **D:** Design token that should be theme/CSS-driven
- **E:** Feature behaviour that should be admin-configurable

| File Path | Component / Area | Hardcoded Value / Behaviour | Class | Problem | Recommended Source | Migration Needed? |
|---|---|---|---|---|---|---|
| `apps/website/src/components/layout/Footer.tsx` | `Footer` (`L239`, `L304-L333`) | `siteConfig.company.description`, `siteConfig.services.map(...)`, `siteConfig.industries.map(...)`, `siteConfig.contact.workingHours` | **C** | Admin `MenusPage` (`footer` menu) and `ServicesCatalogPage` changes do not update Footer columns | `getPublicMenu("footer")` + `SiteSettings` (`Description`/`WorkingHours`) | **Yes** |
| `apps/website/src/components/layout/Footer.tsx` | `Footer` (`L233`, `L246`, `L254`, `L262`, `L287`) | `text-teal-600`, `hover:text-teal-700`, `bg-teal-600` | **D** | Bypasses single-file Blue `--nexora-primary` CSS token | `text-primary`, `hover:text-primary-hover`, `bg-primary` | **Yes** |
| `apps/website/src/app/not-found.tsx` | `NotFound` (`L13`, `L35-L40`) | `"NEXORA"` brand header and static copy | **C** | Brand name does not reflect `SiteSettings.CompanyName` | `getPublicSiteSettings()` | **Yes** |
| `apps/website/src/app/lp/google-ads/page.tsx` | `GoogleAdsLandingPage` | Static `WASTE_VECTORS`, `AUDIT_INCLUSIONS`, `PROCESS_STEPS`, metadata | **C** | Marketing team cannot edit PPC copy without a code deploy | `getPublicPage("lp/google-ads", region.code)` with fallback | **Yes** |
| `apps/website/src/app/lp/meta-ads/page.tsx` | `MetaAdsLandingPage` | Static `META_PITFALLS`, `META_PLAYBOOK`, `AUDIT_DELIVERABLES`, metadata | **C** | Marketing team cannot edit Meta Ads LP copy without a code deploy | `getPublicPage("lp/meta-ads", region.code)` with fallback | **Yes** |
| `apps/website/src/app/free-audit/page.tsx` | `FreeAuditPage` | Static `AUDIT_POINTS` & headings | **C** | Audit checklist requires developer edit | `getPublicPage("free-audit", region.code)` with fallback | **Yes** |
| `apps/website/src/app/book-a-call/page.tsx` | `BookACallPage` | Static heading/subheadline around `BookingEmbed` | **C** | Headline/subheadline not editable in CMS | `getPublicPage("book-a-call", region.code)` with fallback | **Yes** |
| `apps/website/src/app/robots.ts` | `robots()` | Static `disallow: ["/preview", "/api/"]` | **E** | Crawl directives cannot be tuned from Admin SEO settings | `SiteSettings.RobotsTxt` or Admin SEO config | **Optional (P2)** |
| `apps/website/src/components/layout/CookieBanner.tsx` | `CookieBanner` | Static cookie categories & consent notice copy | **C** | Legal/privacy teams cannot adjust notice wording from Admin | `SiteSettings` or CMS snippet | **Optional (P3)** |
| `apps/website/src/content/site.config.ts` | `TODO_REAL_VALUE` / `isRealValue` | Fallback agency catalog & sentinel helpers | **A/C** | Safe fallback sentinel when API is offline, but should only be fallback | Backend DB (`SiteSettings` + CMS) | **Keep as offline fallback only** |
| `apps/website/src/app/layout.tsx` | `API_BASE` / `siteUrl` | `process.env.NEXT_PUBLIC_SITE_URL`, `INTERNAL_API_URL` | **B** | Legitimate deployment environment configuration | `.env` / Docker env | **No (Keep as env)** |
