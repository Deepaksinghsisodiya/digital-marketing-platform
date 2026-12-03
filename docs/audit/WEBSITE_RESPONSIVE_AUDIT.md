# Nexora — Website Responsive Audit

## Breakpoints & Layout Strategy
- **Mobile (`320px`–`430px`):**
  - Single-column stacked sections, mobile navigation drawer in `Header.tsx`, full-width stacked CTA buttons.
  - `Footer.tsx` includes `pb-16 sm:pb-0` so `MobileStickyBar.tsx` does not overlap legal/copyright links on mobile viewports.
- **Tablet (`600px`–`1024px`):**
  - 2-column responsive grids for service cards, case study metrics, and footer columns (`grid-cols-2 md:grid-cols-2 lg:grid-cols-5`).
- **Desktop (`1280px`–`2560px`):**
  - Content containers capped at `max-w-7xl mx-auto` (`1280px`) with comfortable horizontal padding (`px-4 sm:px-6 lg:px-8`) so line lengths stay readable on 24" and ultrawide monitors.

## Verified Checks
- `pnpm --filter @nexora/website exec tsc --noEmit`: passed.
- `pnpm --filter @nexora/website lint`: passed (`0 errors`).
