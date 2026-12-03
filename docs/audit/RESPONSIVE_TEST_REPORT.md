# Nexora Public Website — Responsive & Accessibility Test Report

> **Test Coverage:** Code-level responsive CSS/layout audit + Vitest (`MobileAndA11y.test.tsx`, `NavigationAndRoutes.test.tsx`) across target breakpoints (`320px`, `375px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`, `2560px`).

---

## 1. Breakpoint Architecture & Layout Rules
- **Container Widths:** Unified `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` across `Header`, `HeroBlock`, `StatsBlock`, `FeatureGridBlock`, `CaseStudiesBlock`, `Footer`, `AboutPage`, `ContactPage`, and `ServicesPage`.
- **Wide Monitors (`1920px` / `2560px`):** `max-w-7xl` (`1280px`) prevents ultra-wide line lengths; background gradients and borders span `w-full` cleanly.
- **Mobile (`320px`–`430px`):**
  - `Header.tsx` switches to hamburger trigger (`lg:hidden`) opening a full-height slide-out drawer (`max-w-sm`) with expandable accordions (`aria-expanded` + parent `"Explore all"` link).
  - `MobileStickyBar.tsx` renders `fixed bottom-3` on `< lg` and hides automatically when `INPUT`, `TEXTAREA`, or `SELECT` is focused so forms remain unobstructed.
  - `Footer.tsx` applies `pb-16 sm:pb-0` to clear `MobileStickyBar`.

## 2. Issues Found & Fixed
1. **Desktop Mega-Menu Overflow (`1024px`–`1280px`):**
   - *Before:* `left-0` on `lg:w-[700px] xl:w-[820px]` could overflow the right viewport edge on centered nav items, and lacked `max-h` scrolling.
   - *After:* Centered via `left-1/2 -translate-x-1/2` with `max-w-[calc(100vw-2rem)]` and `max-h-[75vh] overflow-y-auto`.
2. **Dropdown Obstruction on `/contact`:**
   - *Before:* No outside-click listener existed on desktop dropdowns.
   - *After:* Added `document.addEventListener("mousedown", ...)` outside-click handler + `Escape` key handler.
3. **Hero Empty Column Space on `/about` & Text-Only Pages (`1024px+`):**
   - *Before:* `HeroBlock` forced `lg:min-h-[calc(100vh-100px)]` and `lg:col-span-7` leaving 5 blank columns on the right.
   - *After:* When no visual/metrics exist, `HeroBlock` renders `lg:col-span-12 max-w-3xl mx-auto text-center` with compact vertical padding.

## 3. Accessibility (WCAG 2.2 AA Review)
- Semantic landmarks (`<header>`, `<nav aria-label="Main Navigation">`, `<main>`, `<footer>`).
- Keyboard `Escape` closes both desktop dropdowns and mobile drawer.
- `prefers-reduced-motion` respected via `useReducedMotion` hook and Admin `animationMode` (`full` | `reduced` | `off`).
- **Remaining Low-Priority A11y Item:** Mobile drawer (`Header.tsx`) can be further enhanced with a focus-trap loop on `Tab` key press.
