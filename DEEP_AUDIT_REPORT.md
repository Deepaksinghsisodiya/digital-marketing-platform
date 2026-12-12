# Nexora Platform — Deep Audit Report

**Date:** 2026-12-04  
**Repository:** `D:\Nexora-Digital-Marketing-Platform`  
**Scope:** Website (`apps/website`), Admin (`apps/admin`), Backend (`backend`), CMS/data, responsiveness, production readiness  
**Method:** Static code audit + live API/browser checks against the running local stack (`localhost:3000`, `localhost:5173`, `localhost:5201`)  
**Changes made:** None (audit only, no commit/push)

---

## 1. Executive Verdict

**Production readiness: 58 / 100 — NOT production-ready yet.**

The platform is functionally broad and technically structured well, but the live website currently exposes seeded demo/sample content, several CMS pages are not actually admin-driven, nested CMS pages cannot be fetched by the public API, and SEO metadata contains `localhost` canonicals. These are content/SEO blockers, not cosmetic issues.

| Area | Score | Verdict |
|---|---:|---|
| Website UI / responsiveness | 72% | Core layout is stable at laptop widths; minor responsive/content gaps remain |
| Website ↔ CMS dynamism | 45% | Many pages use hardcoded fallback content instead of CMS content |
| Admin configurability | 70% | Broad CMS/settings surface, but several blocks/sections are not editable |
| Backend/API | 68% | Core APIs work, but nested CMS slug routing is broken |
| Content/data readiness | 30% | Fake case studies, testimonials, sample pages, and placeholders are live |
| SEO/production hygiene | 40% | `localhost` canonicals, sample pages indexable, stale docs |
| Automated quality gates | 62% | Typecheck/tests mostly pass; 3 backend email tests fail; docs counts stale |

**Laptop width answer:** On `1280`, `1366`, `1440`, and `1536` px viewports, the 8 core routes tested show **no horizontal page overflow**. So the laptop width is technically “okay”. However, the container is overridden with `92vw` and then jumps abruptly at `1536px`; this is fragile and should be cleaned up.

---

## 2. Verification Performed

| Check | Result |
|---|---|
| `pnpm typecheck` | ✅ Pass (contracts, admin, website) |
| `pnpm -r lint` | ✅ 0 errors, 14 warnings |
| `pnpm --filter @nexora/website test` | ✅ 36 passed / 36 |
| `pnpm --filter @nexora/admin test` | ✅ 6 passed / 6 |
| `dotnet test backend/Nexora.sln` | ⚠️ 109 passed, **3 failed**, 112 total |
| `pnpm check:colors` | ✅ Pass |
| Playwright Tier-4 responsive audit | ❌ Public test timed out; admin test blocked by missing `E2E_ADMIN_PASSWORD` |
| Live browser overflow checks | ✅ No page-level overflow on tested laptop routes |

Backend failures are in `EmailAndOutboxIntegrationTests` (SMTP delivery); local Mailpit was not listening on port 1025. This means the suite is red in the current environment even if the cause is environmental.

**README claims are stale:** README says **209 tests all pass** with backend 142, admin 46, website 21. Actual current counts are backend 112 (109 pass/3 fail), admin 6, website 36.

---

## 3. Laptop & Responsive Audit

### 3.1 Measured container widths

`apps/website/src/app/globals.css:773-789` overrides Tailwind’s `.max-w-7xl`:

```css
@media (min-width: 1280px) { .max-w-7xl { max-width: min(92vw, 88rem); } }
@media (min-width: 1536px) { .max-w-7xl { max-width: 92rem; } }
@media (min-width: 1920px) { .max-w-7xl { max-width: 96rem; } }
```

Measured `.max-w-7xl` width on live pages:

| Viewport | Container width | Page overflow |
|---:|---:|---|
| 1280px | 1178px | None |
| 1366px | 1257px | None |
| 1440px | 1325px | None |
| 1536px | 1472px | None |

Tested routes: `/`, `/services`, `/pricing`, `/about`, `/contact`, `/industries`, `/case-studies`, `/services/seo`.

### 3.2 Responsive findings

1. **No horizontal overflow on tested laptop routes.** This is good, but it is partly protected by `html { overflow-x: clip; }`, which can hide symptoms instead of fixing layouts.
2. **Abrupt container jump at 1536px.** The container goes from a max of `1408px` just below 1536px to `1472px` at exactly 1536px (a 64px jump). The same pattern repeats at 1920px. This can cause visible reflow on larger laptops/external monitors.
3. **At 1280px the container is narrower than default Tailwind `max-w-7xl` (1280px)** because `92vw = 1177.6px`. If the intent was to widen laptop content, this rule does the opposite at 1280px.
4. **`.nexora-container` is defined but unused** (`globals.css:272-293`). The project has at least two competing container systems.
5. **Mobile/tablet overflow inventory:** Several elements intentionally sit inside `overflow-x-auto`/carousels or are decorative blurs (hero quick tabs, testimonials carousel, glow blobs). These do not create page-level scroll, but the audit should not rely only on `scrollWidth` because clipping can mask content loss.
6. **ROI Calculator card gap:** `ROICalculatorBlock.tsx:253` uses `grid grid-cols-2` for **3** metric cards, leaving an empty half-row on smaller/medium widths.
7. **Playwright responsive coverage is weak in practice:** The Tier-4 spec exists with 9 viewports, but the public run timed out at 60s and the admin run cannot start without credentials. CI should treat this suite as required, not optional.

### 3.3 Recommendation

Replace the per-breakpoint `.max-w-7xl` overrides with one intentional container scale, e.g.:

- Standard content: `max-width: 1280px` (or `1320px`) with consistent `px-4 sm:px-6 lg:px-8`.
- Wide sections: a dedicated `nexora-container-wide` class.
- Remove or actually adopt `.nexora-container` everywhere.
- Avoid `92vw` breakpoint switching; use `clamp()` if fluid width is desired.

---

## 4. Dynamic CMS Audit

### 4.1 Critical API bug: nested CMS slugs are unreachable

The public endpoint is defined as:

`backend/src/Nexora.Api/Endpoints/CmsEndpoints.cs:248`
```csharp
publicGroup.MapGet("/pages/{slug}", ...)
```

This route cannot match slugs containing `/`. The seeder publishes dozens of nested pages (`services/seo`, `industries/saas`, etc.), but live requests return 404:

| Request | Status |
|---|---:|
| `/api/v1/public/pages/services%2Fseo` | 404 |
| `/api/v1/public/pages/services/seo` | 404 |
| `/api/v1/public/pages/industries%2Fsaas` | 404 |
| `/api/v1/public/pages/industries/saas` | 404 |

The published sitemap lists these pages (`services/seo`, `industries/saas`, etc.), so the data exists — the route is the problem.

**Impact:** Admin edits to all nested service/industry pages never appear on the website. The website falls back to hardcoded `SERVICES_DATA` / `INDUSTRIES_DATA`. This directly violates “admin 100% configurable”.

**Fix direction:** Change API route to a catch-all (`/pages/{**slug}`), update client encoding, and add a regression test for nested slugs.

### 4.2 Page-by-page CMS reality (live API + code)

| Route | CMS state | What visitors actually see |
|---|---|---|
| `/` | Full 10-block seeded home | Demo case studies + demo testimonials |
| `/about` | Seeded sample hero only | Hardcoded `VALUES`/`CAPABILITIES` fallback |
| `/solutions` | Seeded sample hero only | Catch-all renders **“Sample content — customize in Admin CMS.”** |
| `/pricing` | Seeded sample hero only | Hardcoded fallback Pricing/ROI/Comparison blocks |
| `/case-studies` | Seeded sample hero only | Demo case studies inherited from home block |
| `/services` | Seeded sample hero only | Hardcoded `DEFAULT_PILLARS` (24 services) |
| `/industries` | Seeded sample hero only | Hardcoded 8-industry catalog |
| `/resources` | Seeded sample hero only | Catch-all renders **sample placeholder text** |
| `/book-a-call` | Seeded sample hero only | Catch-all renders **sample placeholder text** |
| `/contact` | No CMS page | Hardcoded contact page |
| `/free-audit` | No CMS page | Hardcoded audit page |
| `/services/[slug]` | Nested CMS page exists but API 404s | Hardcoded `SERVICES_DATA` |
| `/industries/[slug]` | Nested CMS page exists but API 404s | Hardcoded `INDUSTRIES_DATA` |
| `/cookies` | Seeded sample hero | **“Sample content — customize in Admin CMS.”** |
| `/accessibility` | Seeded sample hero | **“Sample content — customize in Admin CMS.”** |
| `/trust` | Seeded sample hero | **“Sample content. Enterprise grade SOC 2…”** |

Verified live phrases on `/solutions`, `/resources`, `/book-a-call`, `/cookies`, `/accessibility`, `/trust`.

### 4.3 Website fallback logic can override admin intent

- `apps/website/src/app/page.tsx:246-286`: if no CMS blocks survive filtering, the homepage silently injects `DEFAULT_PAGE_BLOCKS` (hardcoded content).
- It also re-inserts an Industry block (`FALLBACK_INDUSTRY_BLOCK`) whenever it is missing, unless `showIndustries` is explicitly disabled. Removing the Industry section in CMS does not reliably remove it from the homepage.
- `apps/website/src/app/pricing/page.tsx:69-104`: builds synthetic fallback blocks when CMS has no pricing block.
- `apps/website/src/app/case-studies/page.tsx:42-52`: searches the homepage for case-study blocks if the case-studies page has none.
- `apps/website/src/app/services/page.tsx:44`: large `DEFAULT_PILLARS` hardcoded catalog.
- `apps/website/src/app/services/[slug]/page.tsx:55` and `:491`: large hardcoded service detail catalog + generic fallback.
- `apps/website/src/app/industries/page.tsx:53` and `industries/[slug]/page.tsx:44`: hardcoded industry catalogs.

This fallback strategy prevents blank pages, but it means “CMS is the source of truth” is false for most of the site.

### 4.4 Block renderer / admin mismatch

`apps/website/src/components/blocks/BlockRenderer.tsx:105-115` reads `block.settings.tone` and `block.settings.animation`. The seeder and admin use `settings.theme` in many places (e.g. seeded pages use `"settings": { "theme": "dark" }`). So theme selection is ignored by the wrapper.

Also in `BlockRenderer.tsx:106-113`, `tone === "dark"` maps to **light** classes (`bg-slate-50 text-slate-900`). Dark tone is effectively inverted/broken.

`animation` only supports `"none"` vs “everything else uses the same Reveal”. There is no real per-block animation level (subtle/standard/cinematic) despite settings implying that.

`ProcessTimelineBlock.tsx:7-42` ignores CMS `content.steps` entirely and always renders hardcoded `DEFAULT_STEPS`. Admin edits to that block’s steps do nothing.

### 4.5 Admin Page Editor block gaps

Admin `PageEditorPage.tsx` can add: Hero, Stats, FeatureGrid, CTA, FAQ, Testimonials, Pricing, RichText, ComparisonTable, RoiCalculator, ProcessSteps, BookingEmbed, ChannelsGrowth, TechEcosystem, CaseStudyShowcase, ProcessTimeline, Industry, Team.

Missing from the general Page Editor although the website supports them:

- `LogoStrip`
- `BentoGrid`
- `CaseStudies`

Case studies can be managed via the dedicated Case Studies screen, but LogoStrip/BentoGrid have no complete general editing path.

### 4.6 Hardcoded defaults inside blocks

These blocks fall back to built-in data when CMS content is empty, which can surface fabricated content:

- `CaseStudiesBlock.tsx:37` — default before/after metrics
- `ComparisonTableBlock.tsx:17` — default comparison rows
- `IndustryBlock.tsx:27` — default industries
- `PricingBlock.tsx:24` — default plans
- `ProcessSteps.tsx:38-52` — default outcomes/efforts/labels
- `ProcessTimelineBlock.tsx:7` — completely hardcoded timeline

---

## 5. Dummy / Seed / Placeholder Content (Live)

This is the biggest gap versus the requirement “website pe dummy data nahi, seed data admin me ho”.

### 5.1 Fake case studies are published and visible

Seeder lines: `backend/src/Nexora.Infrastructure/Persistence/StartupSeeder.cs:745` and `:760` (also duplicated around `:1228` and `:1243`).

Live home case-study block contains:

- **Apex Cloud Infrastructure** — “312% qualified inbound pipeline”
- **UrbanLux Apparel** — “4.6x blended ROAS”

These are not labelled as demo, are `enabled: true`, and the home page is seeded as `Published` (`StartupSeeder.cs:473`).

### 5.2 Fake testimonials are published and visible

Live home testimonials:

- Marcus Vance — “CAC dropped by 77%… pipeline tripled…”
- Sarah Jenkins — “rank #1 across our core terms”
- Rohan Patel — “ad waste dropped by 40%…”

These are hardcoded in the database seed and visible on `/`.

### 5.3 Sample-placeholder pages are live and indexable

Seeder `StartupSeeder.cs:1423-1520` creates 34 published pages, many with body text literally starting with **“Sample content — customize in Admin CMS.”** and sample legal text. They are not `NoIndex`. Live evidence:

- `/solutions`
- `/resources`
- `/book-a-call`
- `/cookies` (also “Sample policy — legal review required”)
- `/accessibility` (“Sample statement”)
- `/trust` (“Sample content”)

### 5.4 SEO canonicals point to localhost

Seeder writes:

- `StartupSeeder.cs:477` → `CanonicalUrl = "http://localhost:3000"`
- `StartupSeeder.cs:1481` → `CanonicalUrl = $"http://localhost:3000/{slug}"`

Live pages emit:

```html
<link rel="canonical" href="http://localhost:3000/resources"/>
<link rel="canonical" href="http://localhost:3000"/>
```

This is a **P0 SEO blocker** if the seed runs in production without manual correction.

### 5.5 Hardcoded fabricated claims outside the seed

- `apps/website/src/app/contact/page.tsx:104` — “4.9/5 Verified” with no source.
- `apps/website/src/app/services/[slug]/page.tsx` — hardcoded metrics like “+340% inbound pipeline”, “4.2x ROAS”, “+68% conversion lift”.
- `apps/admin/src/pages/cms/PageEditorPage.tsx:70-363` — new block templates insert fake metrics/authors such as “$45M+”, “320%”, “1,200+”, “Aditi Rao”, “Apex Cloud Enterprise”, “Synapse Financial Networks”.
- `apps/admin/src/pages/cms/ServicesCatalogPage.tsx:194-294` — 9 fallback services with links to non-existent route slugs (e.g. `/services/paid-media`, `/services/ai-solutions`).

### 5.6 Static identity/config still in code

`apps/website/src/content/site.config.ts` still contains **28** `TODO_REAL_VALUE` placeholders and is used as fallback identity/contact/menus in the footer and landing pages. `apps/website/scripts/check-placeholders.mjs` is **0 bytes**, so the `prebuild` placeholder check silently passes.

The footer also falls back to hardcoded service/industry lists (`Footer.tsx:415`, `Footer.tsx:443`) because the seeded footer menu only contains 4 flat legal links, not column parents.

---

## 6. Admin Configurability Audit

### What works well

- Authentication, CSRF bootstrap, RBAC-protected routes.
- Leads, clients, users, roles, audit logs.
- CMS page list/editor, drafts, publish, versions, preview tokens.
- Dedicated managers for hero banners, announcements, services, case studies, testimonials, FAQs.
- Settings: identity, theme, controls, pipelines, regions, SMTP, tracking pixels, webhooks, backups, domain/SSL, API keys, form builder.
- Theme colors/fonts/radius are genuinely admin-driven (`WebsiteThemeTab.tsx`, applied in `layout.tsx`).
- Dashboard uses live API data, not hardcoded metrics.

### Gaps

1. **No `/settings/theme-studio` route.** README advertises it (`README.md:103`), but theme editing lives inside the Settings tab. Documentation is stale.
2. **Admin “supported regions” is not the website’s source of truth.** Admin can store `IN, US, AE, GB, SG`, but `apps/website/src/config/region.ts:19-34` hardcodes only `IN` and `US`. `RegionSwitcher.tsx` is unused; users cannot switch region in the header.
3. **Nested CMS pages appear editable but are not publicly readable** due to the API route bug. This is the largest mismatch between admin UI and website output.
4. **Block editor is incomplete** (missing LogoStrip/BentoGrid/CaseStudies in generic Page Editor).
5. **ProcessTimeline content is not honoured** by the renderer.
6. **Theme/animation contract mismatch** (`tone` vs `theme`).
7. **Dummy seed content is not clearly marked demo-only** and is not blocked in production.
8. **Page Editor templates themselves inject fabricated marketing claims**, which conflicts with the “zero fake data” principle.
9. **Footer navigation is only partially CMS-driven.** Four flat legal links are seeded; the Services/Industries columns remain code fallbacks.
10. **Case studies have no detail pages.** Cards link to `/case-studies` or `/contact`, so there is no deep case-study story/page despite the site promising verified case studies.

---

## 7. Backend / Data Findings

1. **Nested slug route bug** (Section 4.1) — P0.
2. **Production seeder does not protect against demo CMS content.** It validates `Platform:LegalName` / `SupportEmail` in production, but still publishes fake case studies, fake testimonials, and sample pages.
3. **Seeded canonicals are `localhost`**, including the homepage and all sample pages.
4. **Seeder creates 34 published pages with sample hero-only content** and no `NoIndex` flag.
5. **Blog seed publishes a fabricated article/author** (`StartupSeeder.cs:446-462`) with `BlogPostStatus.Published`.
6. **SEO sitemap includes sample pages** (`/pages/published-sitemap` returns 34 pages including `resources`, `solutions`, `services/seo`, etc.), amplifying the sample-content problem.
7. **Email integration tests fail** because SMTP/Mailpit is not available in the test environment; the suite is red rather than conditionally skipped.
8. **Caching/docs mismatch:** pages declare `export const revalidate = 3600`, but `apps/website/src/lib/cms.ts` fetches with `cache: "no-store"` for pages, settings, and menus. Dynamic fetching overrides intended ISR/caching claims.

---

## 8. SEO / Production Blockers

| Severity | Finding |
|---|---|
| P0 | Canonical URLs point to `http://localhost:3000` |
| P0 | Sample-content pages are published, indexable, and in the sitemap |
| P0 | Fake case studies/testimonials are live and unlabelled |
| P0 | Nested CMS pages (services/industries) are not readable via API |
| P1 | Homepage re-injects fallback industry block even when CMS removes it |
| P1 | Placeholder checker is an empty file, so `prebuild` passes silently |
| P1 | Region coverage inconsistent (admin 5, website 2, no switcher) |
| P1 | Dark tone renders light; theme settings ignored |
| P1 | No case study detail routes |
| P2 | README test counts and Theme Studio route are stale |
| P2 | Empty `AUDIT.md` / `CHANGELOG.md` still in repo |
| P2 | Missing placeholder assets referenced in config (`/images/og/default.jpg`, team/testimonial images) |

---

## 9. Dead / Unused / Stale Items

- `apps/website/src/components/RegionSwitcher.tsx` — not imported anywhere.
- `.nexora-container` in `globals.css` — defined, unused.
- `apps/website/scripts/check-placeholders.mjs` — empty file wired into `prebuild`.
- `AUDIT.md` — empty.
- `CHANGELOG.md` — empty.
- `site.config.ts` — 28 `TODO_REAL_VALUE` fields; partly used only as fallback.
- Static redirects in `middleware.ts:18-24` duplicate the admin-managed redirect system.
- README `settings/theme-studio`, test counts, and test distribution are outdated.
- `design-system` page is correctly dev-only (404 in production), so it is not a production leak.
- Next.js lint emits deprecation notice for `next lint`; migrate to ESLint CLI.

---

## 10. What to Keep / Remove / Add

### Keep

- Next.js App Router + .NET API + Vite admin architecture.
- RBAC, CSRF, audit logs, CMS versioning/preview.
- Admin theme tokens (colors/fonts/radius) — solid foundation.
- Existing responsive block system and reveal animations.
- Make.com-style ROI tools, FAQ search, booking embed.
- Multi-region data model in backend.

### Remove or quarantine

- All fabricated case studies/testimonials from production seed; mark as `DEMO` and skip in production.
- Sample-content pages from production seed; ship empty-state pages or real copy.
- `localhost` canonical defaults; derive from `NEXT_PUBLIC_SITE_URL`/settings.
- Hardcoded fallback marketing claims in page components and admin block templates.
- Empty placeholder checker / empty docs files.
- Unused `RegionSwitcher` or wire it up; do not leave dead UI code.

### Add / Fix

- Catch-all CMS API route for nested slugs + regression tests.
- Real case-study detail pages (`/case-studies/[slug]`) and real case-study data model.
- CMS-driven footer columns (parent items with children).
- Region support driven by site settings, with a visible region switcher.
- Admin controls for LogoStrip/BentoGrid/CaseStudies in generic Page Editor.
- Block renderer support for `settings.theme` + proper dark tone + animation levels.
- ProcessTimeline CMS step editor + renderer wiring.
- Real trust/legal copy; legal review for privacy/terms/cookies/accessibility.
- Placeholder enforcement in CI (real script, non-zero on missing values in production builds).
- Production seed guard that refuses demo content when `ASPNETCORE_ENVIRONMENT=Production`.
- CI job that runs the Tier-4 multi-viewport audit with credentials and fails on overflow/timeouts.

---

## 11. Prioritized Roadmap

### P0 — Before any production deploy

1. Fix nested CMS API routing (`/pages/{**slug}`) and verify all 21+ nested pages.
2. Remove/skip demo case studies, testimonials, and sample pages in production seed.
3. Replace `localhost` canonicals with environment-based site URL.
4. Make sample pages `NoIndex` or remove them from sitemap until real content exists.
5. Add production seed gate: fail if demo/sample content would be published.
6. Implement the real placeholder checker (`check-placeholders.mjs`).

### P1 — Before launch/QA sign-off

7. Replace all hardcoded page fallbacks (services, industries, about, contact, audit, careers, legal) with CMS-backed content or intentional empty states.
8. Fix theme/tone contract and ProcessTimeline CMS wiring.
9. Drive regions from settings; add/remove region switcher.
10. CMS-drive footer service/industry columns.
11. Complete admin Page Editor block coverage.
12. Add case-study detail pages and real case-study content.
13. Fix backend email tests (Mailpit service or test skips).

### P2 — Polish

14. Simplify container width rules; remove 1536px jump.
15. Fix ROI 3-card grid gap.
16. Update README, remove empty files, document actual test counts.
17. Migrate `next lint` to ESLint CLI.
18. Replace `<img>` usages in blocks with `next/image` where beneficial.
19. Add real OG images/assets and remove unused placeholder asset references.

---

## 12. Final Assessment

**Can this go live today? No.**

The application is structurally solid and the admin is unusually complete for a CMS-driven marketing platform. However, the live website currently shows fabricated proof, sample placeholder copy, and localhost canonicals, while a large portion of the “editable” CMS is either unreachable (nested pages) or overridden by hardcoded fallbacks.

The fastest path to production is: **fix nested CMS routing → remove demo/sample content from production seeding → fix canonical URLs → make fallback pages real CMS pages → tighten QA/CI.** With those completed, the platform can realistically move into the 80–85% production-ready range.

---

## 13. Key Evidence Index

| Finding | Evidence |
|---|---|
| Container overrides | `apps/website/src/app/globals.css:272-293`, `:773-789` |
| No laptop overflow | Live Playwright measurements at 1280/1366/1440/1536 |
| Homepage fallback injection | `apps/website/src/app/page.tsx:158-286` |
| Block tone/animation bug | `apps/website/src/components/blocks/BlockRenderer.tsx:105-115` |
| ProcessTimeline ignores CMS | `apps/website/src/components/blocks/ProcessTimelineBlock.tsx:7-42` |
| Nested CMS API 404 | `backend/src/Nexora.Api/Endpoints/CmsEndpoints.cs:248` + live requests |
| Fake case studies | `backend/src/Nexora.Infrastructure/Persistence/StartupSeeder.cs:745,760,1228,1243` |
| Sample pages published | `StartupSeeder.cs:1423-1520` + live `/solutions`, `/resources`, `/cookies` |
| Localhost canonicals | `StartupSeeder.cs:477,1481` + live `<link rel="canonical">` |
| Empty placeholder checker | `apps/website/scripts/check-placeholders.mjs` (0 bytes) |
| Hardcoded website content | `services/page.tsx:44`, `services/[slug]/page.tsx:55`, `industries/page.tsx:53`, `about/page.tsx:39,66`, `careers/page.tsx:34`, `free-audit/page.tsx:33` |
| Admin dummy templates | `apps/admin/src/pages/cms/PageEditorPage.tsx:70-363` |
| Admin services fallback | `apps/admin/src/pages/cms/ServicesCatalogPage.tsx:194-294` |
| Region mismatch | `apps/website/src/config/region.ts:19-34`, unused `RegionSwitcher.tsx` |
| Stale README | `README.md:103,220-238` |
| Test results | Typecheck pass, lint 0 errors, website 36, admin 6, backend 109 pass/3 fail |
