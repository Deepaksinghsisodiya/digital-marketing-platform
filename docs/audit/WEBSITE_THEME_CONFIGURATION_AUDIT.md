# Nexora — Website Theme Configuration Audit

## 1. End-to-End Theme Pipeline
`Admin Settings (Website Theme Tab)` → `PUT/PATCH /api/v1/admin/settings` (`SiteSettings.ThemeTokensJson`) → `GET /api/v1/public/site-settings` → `apps/website/src/app/layout.tsx` (`<style id="nexora-dynamic-theme">`).

## 2. Admin Controls Implemented (`apps/admin/src/pages/settings/WebsiteThemeTab.tsx`)
- **4 Curated Theme Presets:**
  1. **Nexora Blue (Default):** Navy `#101828` + Brand Blue `#2563EB` + Electric Blue `#3B82F6`
  2. **Modern Violet:** Indigo `#6366F1` + Electric Violet `#8B5CF6`
  3. **Emerald Corporate:** Emerald `#059669` + Deep Slate `#0F172A`
  4. **Minimal Monochrome:** Obsidian `#18181B` + Zinc
- **9 Customizable Color Tokens:** Primary, Primary Hover, Electric Accent, Headings/Navy, Body Text, Main Background, Secondary Surface, Border Color, and Footer Background.
- **Live Mini Preview & Reset to Default:** Real-time preview card inside Admin before publishing to `SiteSettings.ThemeTokensJson`.

## 3. Runtime Injection (`apps/website/src/app/layout.tsx`)
- Validates hex color strings (`^#[0-9a-fA-F]{3,8}$`) server-side and injects `:root { ... }` overrides into `<head>`, updating `--nexora-primary`, `--nexora-primary-hover`, `--nexora-accent`, `--nexora-background`, `--nexora-surface`, `--nexora-ink`, `--nexora-body`, `--nexora-border`, and `--nexora-footer-bg` across all pages and components.
