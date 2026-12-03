# Nexora Public Website — Page & Route Checklist

| Route | Purpose | CMS Integration | No Fake / Sample Content | Footer Menu SSR | Status |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `/` | Homepage | `getPublicPage("home")` + `SiteSettings` + `/posts` | Verified (fallbacks cleaned) | Yes | **Completed** |
| `/about` | Company Overview | `getPublicPage("about")` (skips 1-block sample seed) | Verified | Yes | **Completed** |
| `/services` | Services Catalog | `getPublicPage("services")` + `ServicesCatalogView` | Verified | Yes | **Completed** |
| `/services/[slug]` | Service Detail | `getPublicPage("services/{slug}")` + `SERVICES_DATA` | Verified (`+280%` removed) | Yes | **Completed** |
| `/case-studies` | Case Studies | `getPublicPage("case-studies")` + empty state | Verified | Yes | **Completed** |
| `/blog` | Blog Listing | `GET /api/v1/public/posts` + empty state | Verified | Yes | **Completed** |
| `/blog/[slug]` | Blog Detail | `GET /api/v1/public/posts/{slug}` + `DOMPurify` | Verified | Yes | **Completed** |
| `/contact` | Contact & Inquiry | `SiteSettings` + `ContactForm` -> `POST /forms/contact/submissions` | Verified (fake SLA & testimonial removed) | Yes | **Completed** |
| `/pricing` | Pricing & ROI | `getPublicPage("pricing")` + `PricingBlock` | Verified (SLA claims cleaned) | Partial | **Completed** |
| `/industries` | Industries Index | `getPublicPage("industries")` | Audited | Partial | **Audited** |
| `/industries/[slug]` | Industry Detail | `getPublicPage("industries/{slug}")` | Audited | Partial | **Audited** |
| `/free-audit` | Free Audit Lead Gen | `ContactForm` (`websiteUrlField`) | Verified | Yes | **Completed** |
| `/book-a-call` | Strategy Call Booking | `BookingEmbed` + `ContactForm` | Verified | Yes | **Completed** |
| `/privacy` | Privacy Policy | `getPublicPage("privacy")` (skips 1-block sample seed) | Verified | Yes | **Completed** |
| `/terms` | Terms of Service | `getPublicPage("terms")` (skips 1-block sample seed) | Verified | Yes | **Completed** |
| `/cookies` | Cookie Policy | `getPublicPage("cookies")` | Audited | Partial | **Audited** |
| `/accessibility` | Accessibility Info | `getPublicPage("accessibility")` | Audited | Partial | **Audited** |
| `/careers` | Careers | `getPublicPage("careers")` | Audited | Partial | **Audited** |
| `/search` | Site Search | `GET /api/v1/public/search` | Verified | Yes | **Audited** |
| `/lp/google-ads` | Google Ads LP | `PPCLeadForm` | Audited | AdFooter | **Audited** |
| `/lp/meta-ads` | Meta Ads LP | `PPCLeadForm` | Audited | AdFooter | **Audited** |
| `/thank-you` | Conversion Confirmation | Static confirmation | Verified | Yes | **Audited** |
| `/unsubscribe` | Email Unsubscribe | `POST /api/v1/public/unsubscribe` | Verified | Yes | **Audited** |
| `/maintenance` | Maintenance Mode | `SiteSettings` (HTTP 503 via middleware) | Verified | Minimal | **Audited** |
| `/preview` | Draft CMS Preview | `getPreviewPage(token)` | Verified | Yes | **Audited** |
| `/design-system` | Internal UI Showcase | Dev-only (`notFound()` in prod) | N/A | N/A | **Audited** |
| `/[...slug]` | Dynamic CMS Catch-All | `getPublicPage(slug)` | Verified | Yes | **Audited** |
