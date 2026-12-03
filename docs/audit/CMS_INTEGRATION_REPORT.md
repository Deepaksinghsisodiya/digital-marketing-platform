# Nexora Public Website — CMS Integration Report

> **Verified Against:** Live .NET API (`http://localhost:5201/api/v1/public/*`) and `apps/website/src/lib/cms.ts`.

---

## 1. End-to-End Public API Endpoints Verified
| Endpoint | Live HTTP Status | Consumed By | Notes |
| :--- | :---: | :--- | :--- |
| `GET /api/v1/public/site-settings` | `200 OK` | `layout.tsx`, `Header.tsx`, `Footer.tsx`, `contact/page.tsx`, `about/page.tsx` | Controls `companyName`, `legalName`, `supportEmail`, `supportPhone`, `address`, `logoUrl`, `themeTokensJson`, `announcementBarJson`, `sectionVisibilityJson`, `socialLinksJson`, `trackingCodesJson`, `bookingUrl`. |
| `GET /api/v1/public/menus/header?region=in` | `200 OK` | `Header.tsx` | Renders Admin-configured top-level links and nested mega-menu / mobile accordion items. |
| `GET /api/v1/public/menus/footer?region=in` | `200 OK` | `Footer.tsx` | Now SSR-fetched and passed on `/`, `/about`, `/contact`, `/case-studies`, `/services`, `/services/[slug]`, `/blog`, `/privacy`, `/terms`. |
| `GET /api/v1/public/pages/{slug}` | `200 OK` (`home`, `about`, `services`, `case-studies`, `privacy`, `terms`) / `404` (`contact`) | `BlockRenderer.tsx` & page routes | Seeded 1-block `"Sample content"` Heroes on `about`, `privacy`, `terms`, and `services/[slug]` are safely bypassed until real CMS blocks are published in Admin. |
| `GET /api/v1/public/posts?pageSize=12` | `200 OK` | `app/page.tsx`, `app/blog/page.tsx`, `sitemap.ts` | Returns published blog posts; `/blog` renders a clean empty state when 0 posts exist. |
| `GET /api/v1/public/forms/contact` & `POST /api/v1/public/forms/contact/submissions` | Verified in code | `ContactForm.tsx`, `Footer.tsx` (newsletter) | Uses `timeTrapToken`, `honeypot`, `X-Idempotency-Key`, UTM tracking, and now sends `initialRegion` instead of hardcoded `"global"`. |

## 2. Theme Customization Integration
- `apps/website/src/app/layout.tsx` parses `settings.themeTokensJson` server-side and injects `<style id="nexora-dynamic-theme">` overriding `--nexora-primary`, `--nexora-primary-hover`, `--nexora-accent`, `--nexora-background`, `--nexora-surface`, `--nexora-ink`, `--nexora-body`, `--nexora-border`, and `--nexora-footer-bg`.
- Removed hardcoded `emerald-600`, `rose-400`, `indigo-*`, and `purple-*` overrides from `HeroBlock.tsx`, `HeroResultsVisual.tsx`, and `contact/page.tsx` so theme switching updates the site consistently.
