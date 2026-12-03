/**
 * Nexora Platform - Central Semantic Design Tokens Engine
 * Single Source of Truth for Dynamic Multi-Theming
 */

export * from "./types.js";
export * from "./schema.js";
export * from "./presets.js";
export * from "./compiler.js";
export * from "./validator.js";
export * from "./contrast.js";
export * from "./resolver.js";
export * from "./tailwind-preset.js";

import { SYSTEM_THEME_PRESETS } from "./presets.js";
import type { ThemeConfig } from "./types.js";

// Backwards compatibility for existing ThemePreset interface
export interface LegacyThemePreset {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  primaryColor: string;
  accentColor: string;
  navyColor: string;
  gradient: string;
  glowColor: string;
}

export type { LegacyThemePreset as ThemePreset };

export const THEME_PRESETS: LegacyThemePreset[] = SYSTEM_THEME_PRESETS.map((p: ThemeConfig) => ({
  id: p.id,
  name: p.name,
  tagline: p.tagline,
  badge: p.badge || "Nexora",
  primaryColor: p.colors.light.primary,
  accentColor: p.colors.light.accent,
  navyColor: p.colors.light.navy,
  gradient: p.gradients.gradientBrand,
  glowColor: p.shadows.glow,
}));

export const defaultCssVariables = {
  "--nexora-navy": "#0F172A",
  "--nexora-ink": "#101828",
  "--nexora-muted": "#667085",
  "--nexora-paper": "#ffffff",
  "--nexora-white": "#ffffff",
  "--nexora-primary": "#2563EB",
  "--nexora-primary-rgb": "37 99 235",
  "--nexora-accent": "#0284C7",
  "--nexora-accent-rgb": "2 132 199",
  "--nexora-background": "#ffffff",
  "--nexora-background-rgb": "255 255 255",
  "--nexora-foreground": "#0f172a",
  "--nexora-foreground-rgb": "15 23 42",
  "--nexora-surface": "#f8fafc",
  "--nexora-surface-rgb": "248 250 252",
  "--nexora-footer-bg": "#0F172A",
  "--nexora-purple": "#2563EB",
  "--nexora-purple-light": "#eff6ff",
  "--nexora-purple-dark": "#1D4ED8",
  "--nexora-blue": "#2563EB",
  "--nexora-blue-light": "#eff6ff",
  "--nexora-blue-dark": "#1D4ED8",
  "--nexora-cyan": "#0284C7",
  "--nexora-cyan-light": "#f0f9ff",
  "--nexora-pink": "#F43F5E",
  "--nexora-pink-light": "#fff1f2",
  "--nexora-orange": "#f59e0b",
  "--nexora-orange-light": "#fffbeb",
  "--nexora-green": "#10b981",
  "--nexora-green-light": "#ecfdf5",
  "--nexora-green-dark": "#047857",
  "--nexora-border": "#e2e8f0",
  "--nexora-font-sans":
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  "--nexora-font-mono":
    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  "--nexora-radius-sm": "0.375rem",
  "--nexora-radius-md": "0.5rem",
  "--nexora-radius-lg": "0.75rem",
  "--nexora-radius-xl": "1rem",
} as const;

export const tokens = {
  colors: {
    navy: "var(--nexora-navy, #0F172A)",
    ink: "var(--nexora-ink, #101828)",
    muted: "var(--nexora-muted, #667085)",
    paper: "var(--nexora-paper, #ffffff)",
    white: "var(--nexora-white, #ffffff)",
    primary: "var(--nexora-primary, #2563EB)",
    accent: "var(--nexora-accent, #0284C7)",
    purple: {
      light: "var(--nexora-purple-light, #eff6ff)",
      DEFAULT: "var(--nexora-purple, #2563EB)",
      dark: "var(--nexora-purple-dark, #1D4ED8)",
    },
    blue: {
      light: "var(--nexora-blue-light, #eff6ff)",
      DEFAULT: "var(--nexora-blue, #2563EB)",
      dark: "var(--nexora-blue-dark, #1D4ED8)",
    },
    cyan: {
      light: "var(--nexora-cyan-light, #f0f9ff)",
      DEFAULT: "var(--nexora-cyan, #0284C7)",
    },
    pink: {
      light: "var(--nexora-pink-light, #fff1f2)",
      DEFAULT: "var(--nexora-pink, #F43F5E)",
    },
    orange: {
      light: "var(--nexora-orange-light, #fffbeb)",
      DEFAULT: "var(--nexora-orange, #f59e0b)",
    },
    green: {
      light: "var(--nexora-green-light, #ecfdf5)",
      DEFAULT: "var(--nexora-green, #10b981)",
      dark: "var(--nexora-green-dark, #047857)",
    },
    border: "var(--nexora-border, #e2e8f0)",
  },
  fonts: {
    sans: "var(--nexora-font-sans, Inter, ui-sans-serif, system-ui, sans-serif)",
    mono: "var(--nexora-font-mono, ui-monospace, monospace)",
  },
  radii: {
    sm: "var(--nexora-radius-sm, 0.375rem)",
    md: "var(--nexora-radius-md, 0.5rem)",
    lg: "var(--nexora-radius-lg, 0.75rem)",
    xl: "var(--nexora-radius-xl, 1rem)",
    full: "9999px",
  },
} as const;

export type DesignTokens = typeof tokens;
