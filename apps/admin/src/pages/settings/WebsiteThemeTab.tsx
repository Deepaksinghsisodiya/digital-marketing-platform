import React, { useState, useEffect } from "react";
import { Palette, RotateCcw, Save, Check } from "lucide-react";
import { useUpdateSettingsMutation } from "../../store/api/adminApi";
import type { SiteSettingsDto } from "../../types";
import { toast } from "../../utils/toast";

export interface WebsiteThemeTokens {
  presetId: string;
  primaryColor: string;
  primaryHoverColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  headingColor: string;
  bodyColor: string;
  borderColor: string;
  footerColor: string;
  headingFont?: string;
  bodyFont?: string;
  radiusScale?: "sharp" | "balanced" | "rounded";
}

export const DEFAULT_THEME_TOKENS: WebsiteThemeTokens = {
  presetId: "nexora-blue",
  primaryColor: "#2563EB",
  primaryHoverColor: "#1D4ED8",
  accentColor: "#3B82F6",
  backgroundColor: "#FFFFFF",
  surfaceColor: "#F8FAFC",
  headingColor: "#101828",
  bodyColor: "#475467",
  borderColor: "#E4E7EC",
  footerColor: "#101828",
  headingFont: "Plus Jakarta Sans",
  bodyFont: "Inter",
  radiusScale: "balanced",
};

export const THEME_PRESETS: Array<{
  id: string;
  name: string;
  subtitle: string;
  tokens: WebsiteThemeTokens;
}> = [
  {
    id: "nexora-blue",
    name: "Nexora Blue (Default)",
    subtitle: "Navy #101828 + Electric Blue #2563EB",
    tokens: DEFAULT_THEME_TOKENS,
  },
  {
    id: "modern-violet",
    name: "Modern Violet",
    subtitle: "Indigo #6366F1 + Electric Violet #8B5CF6",
    tokens: {
      presetId: "modern-violet",
      primaryColor: "#6366F1",
      primaryHoverColor: "#4F46E5",
      accentColor: "#8B5CF6",
      backgroundColor: "#FFFFFF",
      surfaceColor: "#F8FAFC",
      headingColor: "#111827",
      bodyColor: "#4B5563",
      borderColor: "#E5E7EB",
      footerColor: "#0F172A",
    },
  },
  {
    id: "emerald-corporate",
    name: "Emerald Corporate",
    subtitle: "Emerald #059669 + Deep Slate #0F172A",
    tokens: {
      presetId: "emerald-corporate",
      primaryColor: "#059669",
      primaryHoverColor: "#047857",
      accentColor: "#10B981",
      backgroundColor: "#FFFFFF",
      surfaceColor: "#F8FAFC",
      headingColor: "#0F172A",
      bodyColor: "#475569",
      borderColor: "#E2E8F0",
      footerColor: "#0F172A",
    },
  },
  {
    id: "minimal-monochrome",
    name: "Minimal Monochrome",
    subtitle: "Obsidian #18181B + Clean Zinc",
    tokens: {
      presetId: "minimal-monochrome",
      primaryColor: "#18181B",
      primaryHoverColor: "#27272A",
      accentColor: "#3F3F46",
      backgroundColor: "#FFFFFF",
      surfaceColor: "#FAFAFA",
      headingColor: "#09090B",
      bodyColor: "#52525B",
      borderColor: "#E4E4E7",
      footerColor: "#09090B",
    },
  },
];

interface WebsiteThemeTabProps {
  settings: SiteSettingsDto | undefined;
  onSettingsUpdated: (newVersionToken: string) => void;
}

export const WebsiteThemeTab: React.FC<WebsiteThemeTabProps> = ({
  settings,
  onSettingsUpdated,
}) => {
  const [tokens, setTokens] = useState<WebsiteThemeTokens>(
    DEFAULT_THEME_TOKENS,
  );
  const [updateSettings, { isLoading: isSaving }] = useUpdateSettingsMutation();

  useEffect(() => {
    if (!settings?.themeTokensJson) return;
    try {
      const parsed = JSON.parse(settings.themeTokensJson) as Partial<WebsiteThemeTokens>;
      setTokens((prev) => ({
        ...prev,
        presetId: parsed.presetId || prev.presetId,
        primaryColor: parsed.primaryColor || prev.primaryColor,
        primaryHoverColor: parsed.primaryHoverColor || prev.primaryHoverColor,
        accentColor: parsed.accentColor || prev.accentColor,
        backgroundColor: parsed.backgroundColor || prev.backgroundColor,
        surfaceColor: parsed.surfaceColor || prev.surfaceColor,
        headingColor: parsed.headingColor || prev.headingColor,
        bodyColor: parsed.bodyColor || prev.bodyColor,
        borderColor: parsed.borderColor || prev.borderColor,
        footerColor: parsed.footerColor || prev.footerColor,
        headingFont: parsed.headingFont || prev.headingFont,
        bodyFont: parsed.bodyFont || prev.bodyFont,
        radiusScale: parsed.radiusScale || prev.radiusScale,
      }));
    } catch {
      // safe fallback
    }
  }, [settings?.themeTokensJson]);

  const handleSaveTheme = async (targetTokens: WebsiteThemeTokens = tokens) => {
    if (!settings) return;
    try {
      let existingJson: Record<string, unknown> = {};
      if (settings.themeTokensJson) {
        try {
          existingJson = JSON.parse(settings.themeTokensJson);
        } catch {
          existingJson = {};
        }
      }
      const merged = { ...existingJson, ...targetTokens };
      const res = await updateSettings({
        companyName: settings.companyName,
        legalName: settings.legalName,
        supportEmail: settings.supportEmail,
        supportPhone: settings.supportPhone,
        address: settings.address,
        defaultRegion: settings.defaultRegion,
        supportedRegions: settings.supportedRegions,
        timeZoneId: settings.timeZoneId,
        logoMediaId: settings.logoMediaId,
        faviconMediaId: settings.faviconMediaId,
        versionToken: settings.versionToken,
        themeTokensJson: JSON.stringify(merged),
      }).unwrap();
      onSettingsUpdated(res.versionToken);
      toast.success("Website theme published! Changes are live on the public site.");
    } catch {
      toast.error("Failed to publish website theme.");
    }
  };

  const colorFields: Array<{
    key: Exclude<keyof WebsiteThemeTokens, "headingFont" | "bodyFont" | "radiusScale" | "presetId">;
    label: string;
  }> = [
    { key: "primaryColor", label: "Brand Primary (CTAs)" },
    { key: "primaryHoverColor", label: "Primary Hover" },
    { key: "accentColor", label: "Electric Accent" },
    { key: "headingColor", label: "Headings / Navy" },
    { key: "bodyColor", label: "Body Text" },
    { key: "backgroundColor", label: "Main Background" },
    { key: "surfaceColor", label: "Secondary Surface" },
    { key: "borderColor", label: "Border Color" },
    { key: "footerColor", label: "Footer Background" },
  ];

  return (
    <div className="space-y-6">
      {/* Presets */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-primary" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Public Website Theme Presets
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a curated Nexora preset or customize individual CSS design tokens below.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTokens(DEFAULT_THEME_TOKENS)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSaveTheme(tokens)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Publishing..." : "Publish Theme"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_PRESETS.map((preset) => {
            const isSelected = tokens.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setTokens(preset.tokens)}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.tokens.primaryColor }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.tokens.footerColor }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.tokens.accentColor }}
                    />
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-primary" />}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {preset.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {preset.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Token Pickers + Live Mini Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Custom Color Tokens
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {colorFields.map((field) => (
              <div
                key={field.key}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40"
              >
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {field.label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={tokens[field.key]}
                    onChange={(e) =>
                      setTokens((prev) => ({
                        ...prev,
                        presetId: "custom",
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={tokens[field.key] || ""}
                    onChange={(e) =>
                      setTokens((prev) => ({
                        ...prev,
                        presetId: "custom",
                        [field.key]: e.target.value,
                      }))
                    }
                    className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Typography & Border Radius Controls */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                Heading Font
              </label>
              <select
                value={tokens.headingFont || "Plus Jakarta Sans"}
                onChange={(e) =>
                  setTokens((prev) => ({ ...prev, headingFont: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="Manrope">Manrope</option>
                <option value="Sora">Sora</option>
                <option value="Inter">Inter</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                Body Font
              </label>
              <select
                value={tokens.bodyFont || "Inter"}
                onChange={(e) =>
                  setTokens((prev) => ({ ...prev, bodyFont: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="Inter">Inter</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="DM Sans">DM Sans</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                Corner Radius
              </label>
              <select
                value={tokens.radiusScale || "balanced"}
                onChange={(e) =>
                  setTokens((prev) => ({
                    ...prev,
                    radiusScale: e.target.value as WebsiteThemeTokens["radiusScale"],
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="sharp">Sharp (6px / 8px)</option>
                <option value="balanced">Balanced (12px / 16px)</option>
                <option value="rounded">Soft Rounded (16px / 24px)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Live Website Theme Preview
          </h4>
          <div
            className="rounded-xl overflow-hidden border shadow-sm"
            style={{
              backgroundColor: tokens.backgroundColor,
              borderColor: tokens.borderColor,
            }}
          >
            <div className="p-4 space-y-2.5">
              <div
                className="text-sm font-bold leading-snug"
                style={{ color: tokens.headingColor }}
              >
                Transform Your Digital Presence Into Measurable Growth.
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: tokens.bodyColor }}>
                Strategic digital marketing, creative solutions, and technology-driven experiences.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span
                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-white"
                  style={{ backgroundColor: tokens.primaryColor }}
                >
                  Let&apos;s Talk
                </span>
                <span
                  className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border"
                  style={{
                    backgroundColor: tokens.surfaceColor,
                    borderColor: tokens.borderColor,
                    color: tokens.headingColor,
                  }}
                >
                  Explore Services
                </span>
              </div>
            </div>
            <div
              className="px-4 py-2.5 text-[10px] text-slate-300 flex items-center justify-between"
              style={{ backgroundColor: tokens.footerColor }}
            >
              <span>Nexora Footer Preview</span>
              <span style={{ color: tokens.accentColor }}>Active Theme</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
