# Nexora — Missing Admin Controls & Ownership Classification

## 1. Website Changes Currently Requiring Developer Intervention

| Capability | Current Requirement | Legitimate Infra/Code Op or Should Be Admin-Controlled? |
|---|---|---|
| **Footer Service/Industry Links & Description** | Edit `apps/website/src/content/site.config.ts` & `Footer.tsx` | **Should be Admin-Controlled** (`MenusPage` `footer` menu + `SiteSettings`) |
| **Maintenance Mode HTTP 503 & Scheduled Window** | Code change in `middleware.ts` / `layout.tsx` | **Should be Admin-Controlled** (`SiteSettings` + Admin `SettingsPage`) |
| **Admin Preview During Maintenance Mode** | Temporarily disable maintenance mode for all users | **Should be Admin-Controlled** (Signed preview/admin bypass cookie) |
| **PPC Landing Pages (`lp/google-ads`, `lp/meta-ads`), `free-audit`, `book-a-call`** | Edit `.tsx` files & redeploy | **Should be Admin-Controlled** (`PageEditorPage` via `getPublicPage`) |
| **Legal Address & Legal Entity Name on Public Website** | `PublicSiteSettingsDto` omits `LegalName` and `Address` | **Should be Admin-Controlled** (Expose existing DB columns in `PublicSiteSettingsDto`) |
| **Robots.txt Rules & Global Default OG Image** | Edit `apps/website/src/app/robots.ts` & `layout.tsx` | **Should be Admin-Controlled** (Admin SEO settings) |
| **Copyright Text, Tagline & Business Hours** | Edit `site.config.ts` | **Should be Admin-Controlled** (`SiteSettings`) |
| **Database Connection String, CORS Origins, Signing Keys, SMTP/Resend Secrets** | Edit `.env` / `appsettings.Production.json` | **Legitimate Infra/Env Operation** (Must remain server-side; never in CMS) |

---

## 2. Configuration Ownership Summary

1. **Platform-Level (Env / `appsettings.json`):** `ConnectionStrings:DefaultConnection`, `Cors:AllowedOrigins`, `AuthCookie:Secure`, `RateLimiting`, `Resend:ApiKey`.
2. **Website-Level (`SiteSettings` Singleton):** `CompanyName`, `LegalName`, `SupportEmail`, `SupportPhone`, `Address`, `LogoMediaId`, `FaviconMediaId`, `BookingUrl`, `SocialLinksJson`, `TrackingCodesJson`, `AnnouncementBarJson`, `RedirectRulesJson`, `SectionVisibilityJson` (includes Maintenance Mode & Widget toggles).
3. **Page-Level (`Pages` + `PageVersions`):** `Title`, `Slug`, `Locale`, `MetaTitle`, `MetaDescription`, `CanonicalUrl`, `NoIndex`, `BlocksJson`, `ScheduledPublishAtUtc`.
4. **Navigation-Level (`NavigationMenus` + `NavigationMenuItems`):** `header` and `footer` menus.
5. **User-Level (`localStorage`):** Admin light/dark mode preference (`nexora_admin_theme`).
