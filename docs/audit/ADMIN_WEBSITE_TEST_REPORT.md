# Nexora — Admin-to-Website End-to-End Audit Test Report

**Execution Date:** 2026-11-29  
**Environment:** Local SQL Server, `Nexora.Api` (`:5201`), `@nexora/website` (`:3000`), `@nexora/admin` (`:5173`)

| Test ID | Scenario | Expected Result | Actual Result & Evidence | Status | Related Gap |
|---|---|---|---|---|---|
| `AUD-T01` | **Maintenance Mode Toggle & HTTP Status** | Enabling Maintenance Mode shows maintenance screen on `:3000` with HTTP `503`, persists in DB, and Admin remains accessible | Admin UI + `SectionVisibilityJson` + `MaintenanceScreen.tsx` wired & compiled; `layout.tsx` returns HTTP `200` (not `503`) and lacks scheduled window/bypass | **PARTIAL** | `GAP-AUD-01` |
| `AUD-T02` | **Public SiteSettings API & Key Coverage** | `GET /api/v1/public/site-settings` returns all public business settings | `200 OK`; returned 17 keys (`companyName`, `supportEmail`, `supportPhone`, `sectionVisibilityJson`, `redirectRulesJson`, etc.). Omitted `legalName` & `address` | **PARTIAL** | `GAP-AUD-03` |
| `AUD-T03` | **Homepage CMS Blocks** | `GET /api/v1/public/pages/home?locale=IN` returns published CMS blocks | `200 OK`; `HOME_BLOCKS=9` returned from DB | **PASS** | — |
| `AUD-T04` | **Navigation Header & Footer Menus** | Both `header` and `footer` menus exist in API and render dynamically on Website | `GET /api/v1/public/menus/header` -> `5` items (rendered); `GET /api/v1/public/menus/footer` -> `4` items (NOT consumed by `Footer.tsx`) | **PARTIAL** | `GAP-AUD-02` |
| `AUD-T05` | **SEO Routes (`robots.txt`, `sitemap.xml`, `/` canonical)** | Valid `robots.txt`, dynamic `sitemap.xml`, canonical tag on `/` | `ROBOTS=200`, `SITEMAP=200`, `HAS_TITLE=True`, **`HAS_CANONICAL=False`** on `/` | **PARTIAL** | `GAP-AUD-04`, `GAP-AUD-05` |
| `AUD-T06` | **Unpublished / Missing Route (`404`)** | Draft/missing slug returns `404` on API and Website | API `GET /api/v1/public/pages/non-existent-draft-check` -> **`404`**; Website `/definitely-missing-page-404` -> **`200`** (streaming SSR) | **PARTIAL** | `GAP-AUD-07` |
| `AUD-T07` | **Public Form & Opt-Out Flow** | Public form token issued, lead persisted, `/unsubscribe` withdraws consent | `GET /api/v1/public/forms/contact` -> `FORM_TOKEN=True`; `LeadIntegrationTests` **112 / 112 passed** | **PASS** | — |
| `AUD-T08` | **Admin Endpoint Authorization** | Unauthenticated `GET /api/v1/admin/settings` rejected with `401` | `ADMIN_ANON=401` observed live; RBAC matrix verified in `IdentityAndRbacTests` | **PASS** | — |
| `AUD-T09` | **Frontend Typecheck, Unit Tests & Build** | Zero TypeScript errors, all unit tests pass, production build succeeds | Website: `tsc` 0, **23/23** Vitest passed; Admin: `tsc` 0, **6/6** Vitest passed, `vite build` clean | **PASS** | — |
| `AUD-T10` | **Single-File Blue Theme Control** | Both Website and Admin use single-file `:root` Blue (`#2563EB`) CSS without `localStorage` overrides | `apps/admin/index.html` script removed; `:root` in `index.css` & `globals.css` set to `#2563EB`; `Footer.tsx` still has `teal-600` | **PARTIAL** | `GAP-AUD-12` |
