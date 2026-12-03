# Nexora — Website Design System

## 1. Color Tokens (`apps/website/src/app/globals.css`)
| Token | CSS Variable | Default Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary Navy | `--nexora-navy` / `--nexora-ink` | `#101828` | Headings, dark contrast sections |
| Brand Blue | `--nexora-primary` | `#2563EB` | Primary CTAs, focus rings, active links |
| Brand Hover | `--nexora-primary-hover` | `#1D4ED8` | Primary button hover |
| Electric Blue | `--nexora-accent` | `#3B82F6` | Highlights, accents |
| Light Blue | `--nexora-secondary` | `#EFF6FF` | Subtle tinted badges & surfaces |
| Main Background | `--nexora-background` | `#FFFFFF` | Primary page canvas |
| Secondary Surface | `--nexora-surface` | `#F8FAFC` | Alternating sections, cards |
| Body Text | `--nexora-body` | `#475467` | Paragraph & description copy |
| Muted Text | `--nexora-muted` | `#667085` | Captions, metadata |
| Border | `--nexora-border` | `#E4E7EC` | Hairline 1px borders |
| Footer Background | `--nexora-footer-bg` | `#101828` | Dark navy footer |

## 2. Typography (`apps/website/src/app/layout.tsx`)
- **Headings (`h1`–`h6`):** `Plus Jakarta Sans` (`--font-heading`, weights `500`, `600`, `700`, `800`).
- **Body:** `Inter` (`--font-sans`, weights `400`, `500`, `600`, `700`).

## 3. Shared Layout & Block Primitives
- **Header:** `apps/website/src/components/layout/Header.tsx` (sticky glass navbar, CMS menu, region switcher, mobile drawer).
- **Footer:** `apps/website/src/components/layout/Footer.tsx` (dark navy `#101828`, pre-footer CTA strip, CMS footer menu, dynamic social links, newsletter signup, mobile bottom clearance `pb-16 sm:pb-0`).
- **Block Renderer:** `apps/website/src/components/blocks/BlockRenderer.tsx` (17 schema-driven CMS block types).
