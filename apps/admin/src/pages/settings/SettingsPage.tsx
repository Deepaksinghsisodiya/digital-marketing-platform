import React, { useState, useEffect } from "react";
import { toast } from "../../utils/toast";
import { Portal } from "../../components/ui/Portal";
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useTestSmtpConnectionMutation,
  useGetAdminPipelineStagesQuery,
  useCreatePipelineStageMutation,
  useUpdatePipelineStageMutation,
  useGetAdminCountryRegionsQuery,
  useCreateCountryRegionMutation,
  useUpdateCountryRegionMutation,
  useGetSystemTimezonesQuery,
  useGetCurrenciesQuery,
} from "../../store/api/adminApi";
import type { PipelineStage, CountryRegion } from "../../types";
import * as yup from "yup";
import { MediaPickerModal, resolveMediaUrl } from "../media/MediaLibraryPage";
import {
  WebhooksTab,
  BackupsTab,
  DomainSslTab,
  ApiKeysTab,
  FormBuilderTab,
} from "./SettingsExtensionsTabs";
import {
  CheckCircle2,
  AlertCircle,
  Save,
  RefreshCw,
  Layers,
  Globe,
  Plus,
  Edit2,
  X,
  Building2,
  Mail,
  Server,
  Eye,
  EyeOff,
  Send,
  BarChart3,
  Sparkles,
  AlertTriangle,
  Search,
  Webhook,
  Database,
  Key,
  Shield,
  FileCode2,
  SlidersHorizontal,
  Palette,
} from "lucide-react";
import { DEFAULT_GLOBAL_COUNTRIES } from "../../constants/countries";
import { WebsiteThemeTab } from "./WebsiteThemeTab";

export const phoneValidationSchema = yup.object().shape({
  phoneCountryCode: yup
    .string()
    .required("Country dial code is required")
    .matches(/^\+\d{1,4}$/, "Dial code must start with + and have 1-4 digits"),
  phoneNationalNumber: yup
    .string()
    .required("Phone number is required")
    .test(
      "is-valid-digits",
      "Enter a valid national phone number (7 to 15 digits, numbers only)",
      (val) => {
        if (!val) return false;
        const digits = val.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15;
      },
    ),
});

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "identity" | "theme" | "controls" | "pipelines" | "regions" | "smtp" | "tracking" | "webhooks" | "backups" | "domain" | "apikeys" | "forms"
  >("identity");
  const [settingsSearch, setSettingsSearch] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  // Site Settings Query & Mutation
  const { data: settings, isLoading, refetch } = useGetSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateSettingsMutation();
  const [testSmtpConnection, { isLoading: isTestingSmtp }] =
    useTestSmtpConnectionMutation();

  // Lookups Queries & Mutations
  const { data: pipelineStages, refetch: refetchStages } =
    useGetAdminPipelineStagesQuery();
  const [createStage, { isLoading: creatingStage }] =
    useCreatePipelineStageMutation();
  const [updateStage, { isLoading: updatingStage }] =
    useUpdatePipelineStageMutation();

  const { data: countryRegions, refetch: refetchRegions } =
    useGetAdminCountryRegionsQuery();
  const [createRegion, { isLoading: creatingRegion }] =
    useCreateCountryRegionMutation();
  const [updateRegion, { isLoading: updatingRegion }] =
    useUpdateCountryRegionMutation();

  // Dynamic Lookups (Backend .NET Timezones & Currencies)
  const { data: systemTimezones, isLoading: loadingTimezones } =
    useGetSystemTimezonesQuery();
  const { data: globalCurrencies } = useGetCurrenciesQuery();

  // Tab 1: Identity Form State
  const [companyName, setCompanyName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [phoneNationalNumber, setPhoneNationalNumber] = useState("");
  const [phoneValidationError, setPhoneValidationError] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [defaultRegion, setDefaultRegion] = useState("IN");
  const [timeZoneId, setTimeZoneId] = useState("Asia/Kolkata");
  const [activeRegionCodes, setActiveRegionCodes] = useState<string[]>([
    "IN",
    "US",
    "AE",
    "GB",
    "SG",
  ]);
  const [supportedRegions, setSupportedRegions] =
    useState("IN, US, AE, GB, SG");
  const [versionToken, setVersionToken] = useState("");
  const [logoMediaId, setLogoMediaId] = useState<string | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [faviconMediaId, setFaviconMediaId] = useState<string | null>(null);
  const [faviconPreviewUrl, setFaviconPreviewUrl] = useState<string | null>(null);
  const [isFaviconModalOpen, setIsFaviconModalOpen] = useState(false);
  const [isOgImageModalOpen, setIsOgImageModalOpen] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "conflict";
    message: string;
  } | null>(null);

  const [animationMode, setAnimationMode] = useState<"full" | "reduced" | "off">("full");

  // Tab 2: Pipeline Stages State
  const [selectedCategory, setSelectedCategory] = useState<string>("Lead");
  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null);
  const [stageKey, setStageKey] = useState("");
  const [stageDisplayName, setStageDisplayName] = useState("");
  const [stageColorHex, setStageColorHex] = useState("#3b82f6");
  const [stageOrderIndex, setStageOrderIndex] = useState(0);

  // Tab 3: Regions State
  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [editingRegion, setEditingRegion] = useState<CountryRegion | null>(
    null,
  );
  const [regCode, setRegCode] = useState("");
  const [regName, setRegName] = useState("");
  const [regCurrencyCode, setRegCurrencyCode] = useState("");
  const [regCurrencySymbol, setRegCurrencySymbol] = useState("");
  const [regFlagEmoji, setRegFlagEmoji] = useState("");
  const [regPhonePrefix, setRegPhonePrefix] = useState("");
  const [regTaxLabel, setRegTaxLabel] = useState("");
  const [regIsDefault, setRegIsDefault] = useState(false);

  // Tab 4: SMTP Gateway State
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState<number>(1025);
  const [smtpUseSsl, setSmtpUseSsl] = useState(false);
  const [smtpUserName, setSmtpUserName] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [smtpFromEmail, setSmtpFromEmail] = useState("");
  const [smtpFromName, setSmtpFromName] = useState("");
  const [smtpShowPassword, setSmtpShowPassword] = useState(false);
  const [testRecipientEmail, setTestRecipientEmail] = useState("");
  const [socialLinks, setSocialLinks] = useState<{
    linkedin: string;
    twitter: string;
    instagram: string;
    facebook: string;
    youtube: string;
  }>({ linkedin: "", twitter: "", instagram: "", facebook: "", youtube: "" });
  const [testEmailResult, setTestEmailResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Tab 5: Marketing Pixels & Analytics State
  const [gtmContainerId, setGtmContainerId] = useState("");
  const [gaMeasurementId, setGaMeasurementId] = useState("");
  const [metaPixelId, setMetaPixelId] = useState("");
  const [searchConsoleVerification, setSearchConsoleVerification] = useState("");
  const [bookingUrl, setBookingUrl] = useState("");

  // Tab 5: Website Section Visibility, Maintenance Mode & Widget Controls State
  const [sectionVisibility, setSectionVisibility] = useState<
    Record<string, boolean | string | Array<{ title?: string; subtitle?: string }>>
  >({
    maintenanceMode: false,
    maintenanceTitle: "We're Performing Scheduled Maintenance",
    maintenanceMessage:
      "Our platform is currently undergoing a quick upgrade to serve you better. We'll be back online shortly.",
    maintenanceEta: "",
    maintenanceStartAtUtc: "",
    maintenanceEndAtUtc: "",
    showHero: true,
    showMetricsBar: true,
    showCapabilitiesGrid: true,
    showBlogInsights: true,
    showCtaBanner: true,
    showFaq: true,
    showWhatsAppWidget: true,
    showMobileStickyBar: true,
    showCookieBanner: true,
    footerDescription: "",
    brandSubtitle: "Digital Growth Partner",
    newsletterTitle: "Weekly Growth Insights",
    newsletterSubtitle: "Get practical marketing tips, strategies, and updates.",
    footerTrustItems: [
      { title: "100% Client-Owned", subtitle: "Your data, always yours" },
      { title: "Performance Focused", subtitle: "Measurable growth & ROI" },
      { title: "Secure & Compliant", subtitle: "Industry-standard security" },
      { title: "Dedicated Support", subtitle: "Real experts, real help" },
    ],
    businessHours: "",
    copyrightText: "",
    defaultOgImageUrl: "",
    robotsDisallowPaths: "/preview, /api/",
    cookieBannerTitle: "We Value Your Privacy",
    cookieBannerMessage:
      "We use essential cookies to ensure site security and optional cookies to analyze website traffic and optimize our marketing campaigns. You can adjust your preferences anytime.",
    notFoundTitle: "Page Not Found",
    notFoundMessage:
      "The requested marketing resource or page has either moved or is not yet published in our CMS.",
  });

  useEffect(() => {
    if (settings) {
      setCompanyName(settings.companyName || "");
      setLegalName(settings.legalName || "");
      setSupportEmail(settings.supportEmail || "");
      if (settings.supportPhone) {
        const raw = settings.supportPhone.trim();
        const match = raw.match(/^(\+\d{1,4})\s*(.*)$/);
        if (match && match[1] && match[2] !== undefined) {
          setPhoneCountryCode(match[1]);
          setPhoneNationalNumber(match[2].trim());
          setSupportPhone(raw);
        } else {
          setPhoneCountryCode("+91");
          setPhoneNationalNumber(raw);
          setSupportPhone(`+91 ${raw}`);
        }
      } else {
        setPhoneCountryCode("+91");
        setPhoneNationalNumber("");
        setSupportPhone("");
      }
      setPhoneValidationError(null);

      setAddress(settings.address || "");
      setDefaultRegion(settings.defaultRegion || "IN");
      setTimeZoneId(settings.timeZoneId || "Asia/Kolkata");
      const loadedRegions =
        settings.supportedRegions && settings.supportedRegions.length > 0
          ? settings.supportedRegions
          : ["IN", "US", "AE", "GB", "SG"];
      setActiveRegionCodes(loadedRegions);
      setSupportedRegions(loadedRegions.join(", "));
      setVersionToken(settings.versionToken || "");
      setLogoMediaId(settings.logoMediaId || null);
      if (settings.logoUrl) {
        setLogoPreviewUrl(settings.logoUrl);
      } else if (settings.logoMediaId) {
        setLogoPreviewUrl(
          `/api/v1/public/media/${settings.logoMediaId}/download`,
        );
      } else {
        setLogoPreviewUrl(null);
      }
      setFaviconMediaId(settings.faviconMediaId || null);
      if (settings.faviconUrl) {
        setFaviconPreviewUrl(settings.faviconUrl);
      } else if (settings.faviconMediaId) {
        setFaviconPreviewUrl(
          `/api/v1/public/media/${settings.faviconMediaId}/download`,
        );
      } else {
        setFaviconPreviewUrl(null);
      }

      setSmtpHost(settings.smtpHost || "localhost");
      setSmtpPort(settings.smtpPort || 1025);
      setSmtpUseSsl(Boolean(settings.smtpUseSsl));
      setSmtpUserName(settings.smtpUserName || "");
      setSmtpPassword("");
      setSmtpFromEmail(settings.smtpFromEmail || "noreply@nexora.local");
      setSmtpFromName(settings.smtpFromName || "Nexora Growth Platform");

      if (settings.socialLinksJson) {
        try {
          const parsedSocials = JSON.parse(settings.socialLinksJson);
          setSocialLinks({
            linkedin: parsedSocials.linkedin || "",
            twitter: parsedSocials.twitter || parsedSocials.x || "",
            instagram: parsedSocials.instagram || "",
            facebook: parsedSocials.facebook || "",
            youtube: parsedSocials.youtube || "",
          });
        } catch {
          // ignore malformed social JSON
        }
      }

      if (settings.themeTokensJson) {
        try {
          const parsed = JSON.parse(settings.themeTokensJson);
          if (parsed.animationMode) {
            setAnimationMode(parsed.animationMode);
          } else if (parsed.animation?.enabled === false) {
            setAnimationMode("off");
          }
        } catch {
          // fallback
        }
      }

      if (settings.sectionVisibilityJson) {
        try {
          const parsed = JSON.parse(settings.sectionVisibilityJson);
          setSectionVisibility((prev) => ({ ...prev, ...parsed }));
        } catch {
          // fallback defaults
        }
      }

      if (settings.trackingCodesJson) {
        try {
          const parsed = JSON.parse(settings.trackingCodesJson);
          if (parsed.gtmContainerId) setGtmContainerId(parsed.gtmContainerId);
          if (parsed.gaMeasurementId) setGaMeasurementId(parsed.gaMeasurementId);
          if (parsed.metaPixelId) setMetaPixelId(parsed.metaPixelId);
          if (parsed.searchConsoleVerification) setSearchConsoleVerification(parsed.searchConsoleVerification);
        } catch {
          // fallback
        }
      }

      if (settings.bookingUrl) {
        setBookingUrl(settings.bookingUrl);
      }
    }
  }, [settings]);

  const handlePhoneChange = async (newCode: string, newNumber: string) => {
    setPhoneCountryCode(newCode);
    setPhoneNationalNumber(newNumber);
    const combined = newNumber.trim() ? `${newCode} ${newNumber.trim()}` : "";
    setSupportPhone(combined);

    if (newNumber.trim().length > 0) {
      try {
        await phoneValidationSchema.validate({
          phoneCountryCode: newCode,
          phoneNationalNumber: newNumber,
        });
        setPhoneValidationError(null);
      } catch (err: unknown) {
        if (err instanceof yup.ValidationError) {
          setPhoneValidationError(err.message);
        }
      }
    } else {
      setPhoneValidationError(null);
    }
  };

  const handleAddRegion = (codeToAdd: string) => {
    const upper = codeToAdd.trim().toUpperCase();
    if (!upper || activeRegionCodes.includes(upper)) return;
    const updated = [...activeRegionCodes, upper];
    setActiveRegionCodes(updated);
    setSupportedRegions(updated.join(", "));
  };

  const handleRemoveRegion = (codeToRemove: string) => {
    if (codeToRemove.toUpperCase() === defaultRegion.toUpperCase()) {
      toast.error(
        `Cannot remove ${codeToRemove} because it is the current Default Platform Home Region. Switch the default region first.`,
      );
      return;
    }
    const updated = activeRegionCodes.filter(
      (c) => c.toUpperCase() !== codeToRemove.toUpperCase(),
    );
    setActiveRegionCodes(updated);
    setSupportedRegions(updated.join(", "));
  };

  const getRegionMeta = (
    code: string,
  ): { flag: string; name: string; currency: string } => {
    const fromApi = (countryRegions || []).find(
      (r) => r.code.toUpperCase() === code.toUpperCase(),
    );
    if (fromApi) {
      return {
        flag: fromApi.flagEmoji || "🌐",
        name: fromApi.name,
        currency: `${fromApi.currencyCode} (${fromApi.currencySymbol})`,
      };
    }
    const fromGlobal = DEFAULT_GLOBAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase(),
    );
    if (fromGlobal) {
      return {
        flag: fromGlobal.flag,
        name: fromGlobal.name,
        currency: `${fromGlobal.currencyCode} (${fromGlobal.currencySymbol})`,
      };
    }
    return {
      flag: "🌐",
      name: code,
      currency: "Standard",
    };
  };

  const buildBaseSettingsPayload = (regionsOverride?: string[], phoneOverride?: string) => ({
    companyName,
    legalName: legalName || null,
    supportEmail,
    supportPhone: phoneOverride ?? supportPhone,
    address: address || null,
    defaultRegion,
    supportedRegions: regionsOverride ?? activeRegionCodes,
    timeZoneId,
    logoMediaId,
    faviconMediaId,
    versionToken,
    smtpHost: smtpHost ? smtpHost.trim() : null,
    smtpPort: smtpPort ? Number(smtpPort) : null,
    smtpUseSsl,
    smtpUserName: smtpUserName ? smtpUserName.trim() : null,
    smtpPassword: smtpPassword ? smtpPassword.trim() : null,
    smtpFromEmail: smtpFromEmail ? smtpFromEmail.trim() : null,
    smtpFromName: smtpFromName ? smtpFromName.trim() : null,
    sectionVisibilityJson: JSON.stringify(sectionVisibility),
    socialLinksJson: JSON.stringify(socialLinks),
    themeTokensJson: JSON.stringify({
      ...(settings?.themeTokensJson ? JSON.parse(settings.themeTokensJson) : {}),
      animationMode,
      animation: {
        enabled: animationMode !== "off",
        speed: animationMode === "reduced" ? "slow" : "normal",
      },
    }),
    announcementBarJson: settings?.announcementBarJson || undefined,
  });

  const handleIdentitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    // Validate international phone with Yup
    if (phoneNationalNumber.trim()) {
      try {
        await phoneValidationSchema.validate({
          phoneCountryCode,
          phoneNationalNumber,
        });
        setPhoneValidationError(null);
      } catch (err: unknown) {
        if (err instanceof yup.ValidationError) {
          setPhoneValidationError(err.message);
          setFeedback({
            type: "error",
            message: `Validation Error (Phone): ${err.message}`,
          });
          return;
        }
      }
    }

    const fullPhone = phoneNationalNumber.trim()
      ? `${phoneCountryCode} ${phoneNationalNumber.trim()}`
      : "";

    try {
      const res = await updateSettings(
        buildBaseSettingsPayload(activeRegionCodes, fullPhone),
      ).unwrap();

      setVersionToken(res.versionToken);
      setIsDirty(false);
      setFeedback({
        type: "success",
        message: "Platform settings updated successfully!",
      });
    } catch (err: unknown) {
      const apiErr = err as { status?: number; data?: { error?: string } };
      if (apiErr?.status === 409) {
        setFeedback({
          type: "conflict",
          message:
            "Concurrency conflict (409): Another administrator has modified the settings in the meantime. Please reload.",
        });
      } else {
        setFeedback({
          type: "error",
          message: apiErr?.data?.error || "Failed to update platform settings.",
        });
      }
    }
  };

  const handleTrackingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trackingPayload = JSON.stringify({
      gtmContainerId: gtmContainerId.trim(),
      gaMeasurementId: gaMeasurementId.trim(),
      metaPixelId: metaPixelId.trim(),
      searchConsoleVerification: searchConsoleVerification.trim(),
    });

    try {
      const res = await updateSettings({
        companyName,
        legalName: legalName || null,
        supportEmail,
        supportPhone: phoneNationalNumber.trim() ? `${phoneCountryCode} ${phoneNationalNumber.trim()}` : supportPhone,
        address: address || null,
        defaultRegion,
        supportedRegions: activeRegionCodes,
        timeZoneId,
        logoMediaId,
        versionToken,
        trackingCodesJson: trackingPayload,
        bookingUrl: bookingUrl.trim() || undefined,
      }).unwrap();

      setVersionToken(res.versionToken);
      setIsDirty(false);
      setFeedback({
        type: "success",
        message: "Marketing analytics, pixels, and tracking tags saved and deployed to live website!",
      });
      toast.success("Marketing tracking pixels saved successfully!");
      refetch();
    } catch (err: unknown) {
      const apiErr = err as { status?: number; data?: { error?: string } };
      if (apiErr?.status === 409) {
        setFeedback({
          type: "conflict",
          message: "Concurrency conflict (409): Settings modified by another user. Please reload.",
        });
      } else {
        setFeedback({
          type: "error",
          message: apiErr?.data?.error || "Failed to update tracking configuration.",
        });
        toast.error("Failed to save tracking tags.");
      }
    }
  };

  const applySmtpPreset = (
    preset: "mailpit" | "sendgrid" | "ses" | "gmail",
  ) => {
    if (preset === "mailpit") {
      setSmtpHost("localhost");
      setSmtpPort(1025);
      setSmtpUseSsl(false);
      setSmtpUserName("");
      setSmtpPassword("");
      setSmtpFromEmail("noreply@nexora.local");
      setSmtpFromName("Nexora Local Mailpit");
    } else if (preset === "sendgrid") {
      setSmtpHost("smtp.sendgrid.net");
      setSmtpPort(587);
      setSmtpUseSsl(true);
      setSmtpUserName("apikey");
    } else if (preset === "ses") {
      setSmtpHost("email-smtp.us-east-1.amazonaws.com");
      setSmtpPort(587);
      setSmtpUseSsl(true);
    } else if (preset === "gmail") {
      setSmtpHost("smtp.gmail.com");
      setSmtpPort(587);
      setSmtpUseSsl(true);
    }
  };

  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const regionsList = supportedRegions
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

      const res = await updateSettings({
        ...buildBaseSettingsPayload(regionsList),
        smtpHost: smtpHost.trim(),
        smtpPort: Number(smtpPort),
        smtpFromEmail:
          smtpFromEmail.trim() || supportEmail || "noreply@nexora.local",
        smtpFromName: smtpFromName.trim() || companyName || "Nexora Platform",
      }).unwrap();

      setVersionToken(res.versionToken);
      setIsDirty(false);
      setFeedback({
        type: "success",
        message:
          "SMTP Mail Gateway configuration saved and activated successfully!",
      });
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: string } };
      setFeedback({
        type: "error",
        message: apiErr?.data?.error || "Failed to save SMTP settings.",
      });
    }
  };

  const handleTestSmtp = async () => {
    if (!testRecipientEmail) {
      toast.error(
        "Please enter a recipient email address to test the SMTP connection.",
      );
      return;
    }
    setTestEmailResult(null);
    try {
      const res = await testSmtpConnection({
        host: smtpHost.trim(),
        port: Number(smtpPort),
        useSsl: smtpUseSsl,
        userName: smtpUserName.trim() || undefined,
        password: smtpPassword.trim() || undefined,
        fromEmail:
          smtpFromEmail.trim() || supportEmail || "noreply@nexora.local",
        fromName: smtpFromName.trim() || companyName || "Nexora Platform",
        recipientEmail: testRecipientEmail.trim(),
      }).unwrap();

      setTestEmailResult({
        success: true,
        message:
          res.message ||
          "Test email delivered successfully! SMTP connection verified.",
      });
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: string } };
      setTestEmailResult({
        success: false,
        message:
          apiErr?.data?.error ||
          "SMTP test failed. Check host, port, credentials, or TLS settings.",
      });
    }
  };

  const handleSaveSectionVisibility = async () => {
    setFeedback(null);
    try {
      const regionsList = supportedRegions
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

      const res = await updateSettings(
        buildBaseSettingsPayload(regionsList),
      ).unwrap();

      setVersionToken(res.versionToken);
      setIsDirty(false);
      setFeedback({
        type: "success",
        message:
          "Website section visibility saved! The live website will reflect these toggles immediately.",
      });
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: string } };
      setFeedback({
        type: "error",
        message: apiErr?.data?.error || "Failed to update section visibility.",
      });
    }
  };

  // Pipeline Stage Handlers
  const openCreateStage = () => {
    setEditingStage(null);
    setStageKey("");
    setStageDisplayName("");
    setStageColorHex("#3b82f6");
    setStageOrderIndex(
      pipelineStages?.filter((s) => s.category === selectedCategory).length ??
        0,
    );
    setStageModalOpen(true);
  };

  const openEditStage = (stage: PipelineStage) => {
    setEditingStage(stage);
    setStageKey(stage.stageKey);
    setStageDisplayName(stage.displayName);
    setStageColorHex(stage.colorHex);
    setStageOrderIndex(stage.orderIndex);
    setStageModalOpen(true);
  };

  const handleSaveStage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStage) {
        await updateStage({
          id: editingStage.id,
          body: {
            displayName: stageDisplayName,
            colorHex: stageColorHex,
            orderIndex: stageOrderIndex,
            isActive: editingStage.isActive,
          },
        }).unwrap();
      } else {
        await createStage({
          category: selectedCategory,
          stageKey,
          displayName: stageDisplayName,
          colorHex: stageColorHex,
          orderIndex: stageOrderIndex,
        }).unwrap();
      }
      setStageModalOpen(false);
      refetchStages();
      toast.success(editingStage ? "Pipeline stage updated!" : "Pipeline stage created!");
    } catch (err: unknown) {
      const errorObj = err as { data?: { error?: string } };
      toast.error(errorObj?.data?.error || "Failed to save pipeline stage.");
    }
  };

  const handleToggleStageActive = async (stage: PipelineStage) => {
    try {
      await updateStage({
        id: stage.id,
        body: {
          displayName: stage.displayName,
          colorHex: stage.colorHex,
          orderIndex: stage.orderIndex,
          isActive: !stage.isActive,
        },
      }).unwrap();
      refetchStages();
      toast.success(`Stage ${stage.isActive ? "disabled" : "enabled"}.`);
    } catch {
      toast.error("Failed to toggle stage state.");
    }
  };

  // Region Handlers
  const openCreateRegion = () => {
    setEditingRegion(null);
    setRegCode("");
    setRegName("");
    setRegCurrencyCode("");
    setRegCurrencySymbol("");
    setRegFlagEmoji("🌐");
    setRegPhonePrefix("+");
    setRegTaxLabel("Tax / Compliance");
    setRegIsDefault(false);
    setRegionModalOpen(true);
  };

  const openEditRegion = (region: CountryRegion) => {
    setEditingRegion(region);
    setRegCode(region.code);
    setRegName(region.name);
    setRegCurrencyCode(region.currencyCode);
    setRegCurrencySymbol(region.currencySymbol);
    setRegFlagEmoji(region.flagEmoji);
    setRegPhonePrefix(region.phonePrefix);
    setRegTaxLabel(region.taxLabel);
    setRegIsDefault(region.isDefault);
    setRegionModalOpen(true);
  };

  const handleSaveRegion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRegion) {
        await updateRegion({
          id: editingRegion.id,
          body: {
            name: regName,
            currencyCode: regCurrencyCode,
            currencySymbol: regCurrencySymbol,
            flagEmoji: regFlagEmoji,
            phonePrefix: regPhonePrefix,
            taxLabel: regTaxLabel,
            isDefault: regIsDefault,
            isEnabled: editingRegion.isEnabled,
            orderIndex: editingRegion.orderIndex,
          },
        }).unwrap();
      } else {
        await createRegion({
          code: regCode,
          name: regName,
          currencyCode: regCurrencyCode,
          currencySymbol: regCurrencySymbol,
          flagEmoji: regFlagEmoji,
          phonePrefix: regPhonePrefix,
          taxLabel: regTaxLabel,
          isDefault: regIsDefault,
          orderIndex: countryRegions?.length ?? 0,
        }).unwrap();
      }
      setRegionModalOpen(false);
      refetchRegions();
      toast.success(editingRegion ? "Country region updated!" : "Country region created!");
    } catch (err: unknown) {
      const errorObj = err as { data?: { error?: string } };
      toast.error(errorObj?.data?.error || "Failed to save country region.");
    }
  };

  const handleToggleRegionEnabled = async (region: CountryRegion) => {
    try {
      await updateRegion({
        id: region.id,
        body: {
          name: region.name,
          currencyCode: region.currencyCode,
          currencySymbol: region.currencySymbol,
          flagEmoji: region.flagEmoji,
          phonePrefix: region.phonePrefix,
          taxLabel: region.taxLabel,
          isDefault: region.isDefault,
          isEnabled: !region.isEnabled,
          orderIndex: region.orderIndex,
        },
      }).unwrap();
      refetchRegions();
      toast.success(`Region ${region.isEnabled ? "disabled" : "enabled"}.`);
    } catch {
      toast.error("Failed to toggle region state.");
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading global platform configuration...</span>
      </div>
    );
  }

  const filteredStages = (pipelineStages || []).filter(
    (s) => s.category.toLowerCase() === selectedCategory.toLowerCase(),
  );

  return (
    <div className="space-y-6 w-full max-w-7xl 2xl:max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Platform Master Configuration
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Dynamically configure enterprise branding, lead & CRM lifecycle
            stages, global multi-region presets, custom SMTP server, and live
            website visibility toggles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            refetch();
            refetchStages();
            refetchRegions();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload All</span>
        </button>
      </div>

      {/* Mobile / Tablet Quick Tab Selector */}
      <div className="lg:hidden space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={settingsSearch}
              onChange={(e) => setSettingsSearch(e.target.value)}
              placeholder="Filter settings..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Select settings section"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as typeof activeTab)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
          >
            <option value="identity">Platform Identity</option>
            <option value="theme">Website Theme</option>
            <option value="controls">Site Controls & Maintenance</option>
            <option value="pipelines">Pipeline Stages ({pipelineStages?.length ?? 0})</option>
            <option value="regions">Global Regions ({countryRegions?.length ?? 0})</option>
            <option value="smtp">Email & SMTP Gateway</option>
            <option value="tracking">Marketing Pixels & Analytics</option>
            <option value="webhooks">Webhooks</option>
            <option value="domain">Domain & SSL</option>
            <option value="apikeys">API Keys</option>
            <option value="forms">Form Builder</option>
            <option value="backups">Backups</option>
          </select>
        </div>
      </div>

      {/* 2-Column Enterprise Settings Layout (Left Grouped Sidebar + Right Content) */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        <aside className="hidden lg:block sticky top-4 bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-3.5 space-y-4 shadow-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={settingsSearch}
              onChange={(e) => setSettingsSearch(e.target.value)}
              placeholder="Filter settings..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>

          <nav className="space-y-4" aria-label="Settings navigation">
            {[
              {
                group: "Brand & Website",
                items: [
                  {
                    id: "identity" as const,
                    label: "Platform Identity",
                    icon: Building2,
                    badge: null,
                  },
                  {
                    id: "theme" as const,
                    label: "Website Theme",
                    icon: Palette,
                    badge: null,
                  },
                  {
                    id: "controls" as const,
                    label: "Site Controls & Maintenance",
                    icon: SlidersHorizontal,
                    badge: sectionVisibility.maintenanceMode ? (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        Maint ON
                      </span>
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Site Live" />
                    ),
                  },
                ],
              },
              {
                group: "CRM & Localization",
                items: [
                  {
                    id: "pipelines" as const,
                    label: "Pipeline Stages",
                    icon: Layers,
                    badge: (
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {pipelineStages?.length ?? 0}
                      </span>
                    ),
                  },
                  {
                    id: "regions" as const,
                    label: "Global Regions",
                    icon: Globe,
                    badge: (
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {countryRegions?.length ?? 0}
                      </span>
                    ),
                  },
                ],
              },
              {
                group: "Email & Tracking",
                items: [
                  {
                    id: "smtp" as const,
                    label: "Email & SMTP Gateway",
                    icon: Mail,
                    badge: (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          settings?.smtpIsConfigured ? "bg-emerald-500" : "bg-amber-400"
                        }`}
                        title={settings?.smtpIsConfigured ? "SMTP Configured" : "SMTP Not Configured"}
                      />
                    ),
                  },
                  {
                    id: "tracking" as const,
                    label: "Marketing Pixels",
                    icon: BarChart3,
                    badge: null,
                  },
                  {
                    id: "webhooks" as const,
                    label: "Outbound Webhooks",
                    icon: Webhook,
                    badge: settings?.webhookUrl ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    ) : null,
                  },
                ],
              },
              {
                group: "Developer & Ops",
                items: [
                  {
                    id: "domain" as const,
                    label: "Domain & SSL",
                    icon: Shield,
                    badge: null,
                  },
                  {
                    id: "apikeys" as const,
                    label: "API Keys",
                    icon: Key,
                    badge: null,
                  },
                  {
                    id: "forms" as const,
                    label: "Form Builder",
                    icon: FileCode2,
                    badge: null,
                  },
                  {
                    id: "backups" as const,
                    label: "Database Backups",
                    icon: Database,
                    badge: null,
                  },
                ],
              },
            ].map((section) => {
              const filteredItems = section.items.filter((item) =>
                item.label.toLowerCase().includes(settingsSearch.trim().toLowerCase()),
              );
              if (filteredItems.length === 0) return null;
              return (
                <div key={section.group} className="space-y-1">
                  <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {section.group}
                  </p>
                  <div className="space-y-0.5">
                    {filteredItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isActive
                              ? "bg-primary/10 text-primary dark:bg-primary/20 dark:text-white border border-primary/20 shadow-2xs"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white border border-transparent"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : "text-slate-400"}`} />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">

      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              : feedback.type === "conflict"
                ? "bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                : "bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>

          {feedback.type === "conflict" && (
            <button
              onClick={() => {
                setFeedback(null);
                refetch();
              }}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reload Latest
            </button>
          )}
        </div>
      )}

      {/* Tab 1: Platform Identity & Defaults */}
      {activeTab === "identity" && (
        <form
          id="settings-identity-form"
          onSubmit={handleIdentitySubmit}
          onChangeCapture={() => setIsDirty(true)}
          className="space-y-6"
        >
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Enterprise Identity & Contacts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Brand Company Name
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Legal Registered Entity Name
                </label>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Nexora Digital Solutions Pvt Ltd"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  required
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>Support Phone / Hotline</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    International Multi-Country Format
                  </span>
                </label>
                <div className="flex gap-2">
                  {/* Country Dial Code Selector */}
                  <select
                    value={phoneCountryCode}
                    onChange={(e) =>
                      handlePhoneChange(e.target.value, phoneNationalNumber)
                    }
                    className="w-32 px-2.5 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
                  >
                    {DEFAULT_GLOBAL_COUNTRIES.map((c) => (
                      <option
                        key={`${c.code}-${c.dialCode}`}
                        value={c.dialCode}
                      >
                        {c.flag} {c.code} ({c.dialCode})
                      </option>
                    ))}
                  </select>

                  {/* National Phone Number Input */}
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      required
                      value={phoneNationalNumber}
                      onChange={(e) =>
                        handlePhoneChange(phoneCountryCode, e.target.value)
                      }
                      placeholder="e.g. 8889647593 or 555-0199"
                      className={`w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 transition ${
                        phoneValidationError
                          ? "border-rose-400 dark:border-rose-600 focus:ring-rose-500"
                          : "border-slate-200 dark:border-slate-800 focus:ring-indigo-500"
                      }`}
                    />
                  </div>
                </div>

                {/* Live Yup Validation Indicator */}
                {phoneValidationError ? (
                  <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{phoneValidationError}</span>
                  </p>
                ) : phoneNationalNumber.trim().length >= 7 ? (
                  <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Valid number: {phoneCountryCode} {phoneNationalNumber}
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Select country code and enter 7-15 digit telephone or mobile number.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Headquarters Registered Address
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Street, City, State, Country, Postal Code"
                />
              </div>

              {/* Brand Logo & Icon */}
              <div className="sm:col-span-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Platform Brand Logo & Emblem
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden p-1.5 shadow-inner">
                    {logoPreviewUrl ? (
                      <img
                        src={resolveMediaUrl(logoPreviewUrl)}
                        alt={companyName || "Logo"}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                        {companyName
                          ? companyName.charAt(0).toUpperCase()
                          : "N"}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsLogoModalOpen(true)}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition"
                      >
                        {logoPreviewUrl
                          ? "Change Logo"
                          : "Choose / Upload Logo"}
                      </button>

                      {logoPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogoMediaId(null);
                            setLogoPreviewUrl(null);
                          }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition"
                        >
                          Remove Logo
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Recommended: Transparent PNG, SVG, or WebP. Displayed in
                      Admin navbar and Public website.
                    </p>
                  </div>
                </div>
              </div>

              {/* Website Favicon */}
              <div className="sm:col-span-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Browser Favicon (16x16 / 32x32 / SVG / ICO)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden p-1.5 shadow-inner">
                    {faviconPreviewUrl ? (
                      <img
                        src={resolveMediaUrl(faviconPreviewUrl)}
                        alt="Favicon"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Globe className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsFaviconModalOpen(true)}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl shadow-sm transition cursor-pointer"
                      >
                        {faviconPreviewUrl ? "Change Favicon" : "Choose / Upload Favicon"}
                      </button>
                      {faviconPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setFaviconMediaId(null);
                            setFaviconPreviewUrl(null);
                            setIsDirty(true);
                          }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition cursor-pointer"
                        >
                          Remove Favicon
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Displayed in browser tabs and bookmarks on the live website.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Regional Defaults, Platform Timezone & Multi-Country Markets
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Configure global multi-country support, dynamic server timezones, and active country target markets.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Platform Home Region
                </label>
                <select
                  value={defaultRegion}
                  onChange={(e) => {
                    const newDef = e.target.value;
                    setDefaultRegion(newDef);
                    if (!activeRegionCodes.includes(newDef)) {
                      const updated = [...activeRegionCodes, newDef];
                      setActiveRegionCodes(updated);
                      setSupportedRegions(updated.join(", "));
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                >
                  {(countryRegions || []).map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.flagEmoji} {r.name} ({r.currencyCode} - {r.currencySymbol})
                    </option>
                  ))}
                  {(countryRegions || []).length === 0 && (
                    <>
                      <option value="IN">🇮🇳 India (INR - ₹)</option>
                      <option value="US">🇺🇸 United States (USD - $)</option>
                    </>
                  )}
                </select>
                <p className="mt-1 text-[11px] text-slate-400">
                  Primary home market used for default pricing display and lead assignment.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>Platform Time Zone</span>
                  {loadingTimezones ? (
                    <span className="text-[10px] text-slate-400 animate-pulse">Loading .NET timezones...</span>
                  ) : (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      ✓ {systemTimezones?.length || 0} Dynamic Timezones
                    </span>
                  )}
                </label>
                <select
                  value={timeZoneId}
                  onChange={(e) => setTimeZoneId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  <optgroup label="Popular Global Time Zones">
                    <option value="Asia/Kolkata">India Standard Time - Asia/Kolkata (UTC+05:30)</option>
                    <option value="UTC">Coordinated Universal Time - UTC (UTC+00:00)</option>
                    <option value="America/New_York">Eastern Time (US) - America/New_York (UTC-05:00)</option>
                    <option value="America/Los_Angeles">Pacific Time (US) - America/Los_Angeles (UTC-08:00)</option>
                    <option value="Europe/London">London / GMT - Europe/London (UTC+00:00)</option>
                    <option value="Asia/Dubai">Gulf Standard Time - Asia/Dubai (UTC+04:00)</option>
                    <option value="Asia/Singapore">Singapore Time - Asia/Singapore (UTC+08:00)</option>
                    <option value="Europe/Berlin">Central European Time - Europe/Berlin (UTC+01:00)</option>
                    <option value="Asia/Tokyo">Japan Standard Time - Asia/Tokyo (UTC+09:00)</option>
                    <option value="Australia/Sydney">Australian Eastern Time - Australia/Sydney (UTC+10:00)</option>
                  </optgroup>
                  {systemTimezones && systemTimezones.length > 0 && (
                    <optgroup label="All Server System Timezones (.NET TimeZoneInfo)">
                      {systemTimezones.map((tz) => (
                        <option key={tz.id} value={tz.id}>
                          {tz.displayName} ({tz.id})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <p className="mt-1 text-[11px] text-slate-400">
                  System clock for background cron jobs, task schedules, audit logs, and lead timestamps.
                </p>
              </div>
            </div>

            {/* Active Multi-Region Badges Selector */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Active Multi-Region Codes & Target Markets
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Interactive region pills. Add or remove supported country markets for multi-country routing and currencies.
                  </p>
                </div>

                {/* Add Region Dropdown */}
                <div className="flex items-center gap-2">
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddRegion(e.target.value);
                        e.target.value = "";
                      }
                    }}
                    className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/60 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="" disabled>
                      + Add Target Market...
                    </option>
                    {DEFAULT_GLOBAL_COUNTRIES.filter(
                      (c) => !activeRegionCodes.includes(c.code.toUpperCase()),
                    ).map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name} ({c.code} - {c.currencyCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Region Pills Container */}
              <div className="flex flex-wrap gap-2.5 p-3.5 bg-slate-50/70 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800/80 min-h-[58px] items-center">
                {activeRegionCodes.map((code) => {
                  const meta = getRegionMeta(code);
                  const isHome =
                    code.toUpperCase() === defaultRegion.toUpperCase();
                  return (
                    <div
                      key={code}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border shadow-sm transition ${
                        isHome
                          ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700/60 text-indigo-900 dark:text-indigo-200"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      <span className="text-base leading-none">{meta.flag}</span>
                      <span className="font-mono font-bold">{code}</span>
                      <span className="text-slate-500 dark:text-slate-400 font-normal">
                        {meta.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                        {meta.currency}
                      </span>
                      {isHome ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-600 text-white font-bold tracking-wider uppercase">
                          HOME
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRemoveRegion(code)}
                          title={`Remove ${code} from active regions`}
                          className="ml-1 p-0.5 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-slate-400 hover:text-rose-600 rounded-md transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Animation & Motion Control (Hard Rule 9) */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Website Motion &amp; Animation Engine
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Control public website animations globally from database without rebuild.
                  </p>
                </div>
                <Sparkles className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: "full",
                    label: "Full Motion",
                    desc: "GPU reveals, count-up & micro-interactions",
                  },
                  {
                    id: "reduced",
                    label: "Reduced Motion",
                    desc: "Instant transitions, no movement (accessible)",
                  },
                  {
                    id: "off",
                    label: "Off",
                    desc: "Completely disable all animations",
                  },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      setAnimationMode(mode.id as "full" | "reduced" | "off")
                    }
                    className={`p-3 rounded-xl border text-left transition ${
                      animationMode === mode.id
                        ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-500"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-xs font-bold">{mode.label}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {mode.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Social Profiles & Brand Links */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-4 shadow-sm">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Social Profiles &amp; Brand Links
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Verified social URLs are automatically displayed in the public website footer. Leave blank to hide a network.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: "linkedin" as const, label: "LinkedIn URL", placeholder: "https://linkedin.com/company/nexora" },
                { key: "twitter" as const, label: "X (Twitter) URL", placeholder: "https://x.com/nexora" },
                { key: "instagram" as const, label: "Instagram URL", placeholder: "https://instagram.com/nexora" },
                { key: "facebook" as const, label: "Facebook URL", placeholder: "https://facebook.com/nexora" },
                { key: "youtube" as const, label: "YouTube URL", placeholder: "https://youtube.com/@nexora" },
              ].map((net) => (
                <div key={net.key}>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {net.label}
                  </label>
                  <input
                    type="url"
                    value={socialLinks[net.key]}
                    onChange={(e) =>
                      setSocialLinks((prev) => ({
                        ...prev,
                        [net.key]: e.target.value,
                      }))
                    }
                    placeholder={net.placeholder}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Save Identity Settings"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Dynamic Pipeline Stages */}
      {activeTab === "pipelines" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-2">
              {["Lead", "Client"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {cat} Pipeline Stages
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openCreateStage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom {selectedCategory} Stage</span>
            </button>
          </div>

          {/* Stages Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
                <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200/80 dark:border-slate-800/80 shadow-2xs">
                  <tr>
                    <th className="px-5 py-3.5 text-left">
                      Order & Visual Badge
                    </th>
                    <th className="px-4 py-3.5 text-left">Display Name</th>
                    <th className="px-4 py-3.5 text-left">Stage Key</th>
                    <th className="px-4 py-3.5 text-left">Numeric Value</th>
                    <th className="px-4 py-3.5 text-left">Type</th>
                    <th className="px-4 py-3.5 text-left">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                  {filteredStages.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-slate-400 font-bold w-4">
                            #{s.orderIndex}
                          </span>
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                            style={{
                              borderColor: `${s.colorHex}40`,
                              backgroundColor: `${s.colorHex}15`,
                              color: s.colorHex,
                            }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: s.colorHex }}
                            />
                            {s.displayName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {s.displayName}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500">
                        {s.stageKey}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-400">
                        {s.value}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.isSystem
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                              : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40"
                          }`}
                        >
                          {s.isSystem ? "System Native" : "Custom"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStageActive(s)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase transition ${
                            s.isActive
                              ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                          }`}
                        >
                          {s.isActive ? "Active" : "Disabled"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEditStage(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredStages.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-10 text-center text-slate-400"
                      >
                        No stages configured for this pipeline category.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Global Regions & Currencies */}
      {activeTab === "regions" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure country compliance, localized currency formatting, phone
              prefixes, and tax structures dynamically.
            </p>

            <button
              type="button"
              onClick={openCreateRegion}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Global Country</span>
            </button>
          </div>

          {/* Regions Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
                <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200/80 dark:border-slate-800/80 shadow-2xs">
                  <tr>
                    <th className="px-5 py-3.5 text-left">Country & Code</th>
                    <th className="px-4 py-3.5 text-left">Currency</th>
                    <th className="px-4 py-3.5 text-left">Phone Prefix</th>
                    <th className="px-4 py-3.5 text-left">Tax / Compliance</th>
                    <th className="px-4 py-3.5 text-left">Default</th>
                    <th className="px-4 py-3.5 text-left">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                  {(countryRegions || []).map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{r.flagEmoji}</span>
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {r.name}
                            </span>
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] text-slate-600 dark:text-slate-400 font-bold">
                              {r.code}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium">
                        <span className="font-bold text-slate-900 dark:text-white mr-1.5">
                          {r.currencySymbol}
                        </span>
                        <span className="font-mono text-slate-500">
                          {r.currencyCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-400">
                        {r.phonePrefix}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                        {r.taxLabel}
                      </td>
                      <td className="px-4 py-3.5">
                        {r.isDefault ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40">
                            Home Default
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleRegionEnabled(r)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase transition ${
                            r.isEnabled
                              ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                          }`}
                        >
                          {r.isEnabled ? "Enabled" : "Disabled"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEditRegion(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(countryRegions || []).length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-10 text-center text-slate-400"
                      >
                        No global regions configured. Click &quot;Add Global
                        Country&quot; to start.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: SMTP Email Gateway */}
      {activeTab === "smtp" && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Outbound SMTP Email Gateway
                  </h3>
                  {settings?.smtpIsConfigured ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Active (Custom SMTP)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                      Active (Mailpit Localhost:1025)
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Configure live outbound mail server for lead inquiry
                  acknowledgments, CRM notifications, password resets, and audit
                  alerts.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">
                  Presets:
                </span>
                <button
                  type="button"
                  onClick={() => applySmtpPreset("mailpit")}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
                >
                  Mailpit (Dev)
                </button>
                <button
                  type="button"
                  onClick={() => applySmtpPreset("sendgrid")}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
                >
                  SendGrid
                </button>
                <button
                  type="button"
                  onClick={() => applySmtpPreset("ses")}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
                >
                  AWS SES
                </button>
                <button
                  type="button"
                  onClick={() => applySmtpPreset("gmail")}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
                >
                  Gmail
                </button>
              </div>
            </div>

            <form
              id="settings-smtp-form"
              onSubmit={handleSaveSmtp}
              onChangeCapture={() => setIsDirty(true)}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Server Host
                  </label>
                  <input
                    type="text"
                    required
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    placeholder="e.g. localhost, smtp.sendgrid.net, email-smtp.us-east-1.amazonaws.com"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Port
                  </label>
                  <input
                    type="number"
                    required
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(Number(e.target.value))}
                    placeholder="1025, 587, 465, or 25"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="smtpUseSsl"
                  checked={smtpUseSsl}
                  onChange={(e) => setSmtpUseSsl(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <label
                  htmlFor="smtpUseSsl"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Enable SSL / TLS Encryption (Mandatory for port 465;
                  recommended for port 587 via STARTTLS)
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Username / API Key
                  </label>
                  <input
                    type="text"
                    value={smtpUserName}
                    onChange={(e) => setSmtpUserName(e.target.value)}
                    placeholder="e.g. apikey, postmaster@yourdomain.com (Leave empty if no auth required)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      SMTP Password / Secret
                    </label>
                    <button
                      type="button"
                      onClick={() => setSmtpShowPassword(!smtpShowPassword)}
                      className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold inline-flex items-center gap-1"
                    >
                      {smtpShowPassword ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                      <span>{smtpShowPassword ? "Hide" : "Show"}</span>
                    </button>
                  </div>
                  <input
                    type={smtpShowPassword ? "text" : "password"}
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    placeholder="Enter SMTP password or API token"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Default From Email
                  </label>
                  <input
                    type="email"
                    required
                    value={smtpFromEmail}
                    onChange={(e) => setSmtpFromEmail(e.target.value)}
                    placeholder="noreply@nexora.local or info@yourdomain.com"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Default From Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={smtpFromName}
                    onChange={(e) => setSmtpFromName(e.target.value)}
                    placeholder="Nexora Growth Platform"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {isSaving
                      ? "Saving Configuration..."
                      : "Save SMTP Gateway Settings"}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* Real-time SMTP Diagnostics Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Server className="w-5 h-5" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Live SMTP Handshake & Test Delivery
              </h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trigger a live SMTP connection test with the parameters above. A
              diagnostic email will be sent immediately to verify socket
              connection, TLS negotiation, and mail relay.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <input
                type="email"
                value={testRecipientEmail}
                onChange={(e) => setTestRecipientEmail(e.target.value)}
                placeholder="Enter recipient email (e.g. test@nexora.local or your email)"
                className="w-full sm:flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleTestSmtp}
                disabled={isTestingSmtp}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold transition shadow-sm disabled:opacity-50 whitespace-nowrap"
              >
                {isTestingSmtp ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Testing Handshake...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Diagnostic Test Email</span>
                  </>
                )}
              </button>
            </div>

            {testEmailResult && (
              <div
                className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2.5 ${
                  testEmailResult.success
                    ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400"
                }`}
              >
                {testEmailResult.success ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{testEmailResult.message}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Marketing Pixels & Analytics (GTM, GA4, Meta Pixel) */}
      {activeTab === "tracking" && (
        <form
          id="settings-tracking-form"
          onSubmit={handleTrackingSubmit}
          onChangeCapture={() => setIsDirty(true)}
          className="space-y-6"
        >
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Marketing Analytics, Conversion Pixels &amp; Tracking Architecture
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Deploy Google Tag Manager, GA4, Meta Pixel, and Search Console tags dynamically to the live public website without code changes.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Google Tag Manager Container ID */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                <label className="block text-xs font-bold text-slate-900 dark:text-white">
                  Google Tag Manager (GTM) Container ID
                </label>
                <input
                  type="text"
                  value={gtmContainerId}
                  onChange={(e) => setGtmContainerId(e.target.value.toUpperCase().trim())}
                  placeholder="e.g. GTM-XXXXXXX"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-400 leading-tight">
                  Automatically initializes GTM datalayer script in the website &lt;head&gt; across all public marketing pages.
                </p>
              </div>

              {/* Google Analytics 4 Measurement ID */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                <label className="block text-xs font-bold text-slate-900 dark:text-white">
                  Google Analytics 4 (GA4) Measurement ID
                </label>
                <input
                  type="text"
                  value={gaMeasurementId}
                  onChange={(e) => setGaMeasurementId(e.target.value.toUpperCase().trim())}
                  placeholder="e.g. G-XXXXXXXXXX"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-400 leading-tight">
                  Loads Google gtag.js library and dispatches pageview and scroll depth events with anonymized IP telemetry.
                </p>
              </div>

              {/* Meta (Facebook) Pixel ID */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                <label className="block text-xs font-bold text-slate-900 dark:text-white">
                  Meta (Facebook &amp; Instagram) Pixel ID
                </label>
                <input
                  type="text"
                  value={metaPixelId}
                  onChange={(e) => setMetaPixelId(e.target.value.trim())}
                  placeholder="e.g. 123456789012345"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-400 leading-tight">
                  Tracks PageView, Lead submission, and ViewContent events for Meta retargeting and Lookalike audience modeling.
                </p>
              </div>

              {/* Google Search Console Verification Token */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                <label className="block text-xs font-bold text-slate-900 dark:text-white">
                  Google Search Console Verification Token
                </label>
                <input
                  type="text"
                  value={searchConsoleVerification}
                  onChange={(e) => setSearchConsoleVerification(e.target.value.trim())}
                  placeholder="e.g. abcdef123456_xyz"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-400 leading-tight">
                  Generates &lt;meta name=&quot;google-site-verification&quot;&gt; tag for immediate domain ownership verification.
                </p>
              </div>

              {/* Direct Strategy Booking Calendar URL */}
              <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-2 md:col-span-2">
                <label className="block text-xs font-bold text-slate-900 dark:text-white">
                  Direct Strategy Call Booking URL (Cal.com / Calendly / HubSpot)
                </label>
                <input
                  type="url"
                  value={bookingUrl}
                  onChange={(e) => setBookingUrl(e.target.value.trim())}
                  placeholder="https://cal.com/nexora/growth-strategy"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-400 leading-tight">
                  Embedded into the &quot;Book a Strategy Call&quot; page and mobile quick-action bar for instant 30-minute calendar reservations.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "Deploying Pixels..." : "Save &amp; Deploy Tracking Configuration"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Stage Create/Edit Modal */}
      {stageModalOpen && (
        <Portal>
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {editingStage
                  ? `Edit ${editingStage.displayName}`
                  : `Add New ${selectedCategory} Stage`}
              </h3>
              <button
                onClick={() => setStageModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStage} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Stage Display Name
                </label>
                <input
                  type="text"
                  required
                  value={stageDisplayName}
                  onChange={(e) => setStageDisplayName(e.target.value)}
                  placeholder="e.g. Demo Scheduled"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {!editingStage && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    System Key (Unique slug)
                  </label>
                  <input
                    type="text"
                    required
                    value={stageKey}
                    onChange={(e) =>
                      setStageKey(
                        e.target.value.toLowerCase().replace(/\s+/g, "_"),
                      )
                    }
                    placeholder="e.g. demo_scheduled"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Badge Color (Hex)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={stageColorHex}
                      onChange={(e) => setStageColorHex(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={stageColorHex}
                      onChange={(e) => setStageColorHex(e.target.value)}
                      className="w-full px-2 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Order Index
                  </label>
                  <input
                    type="number"
                    value={stageOrderIndex}
                    onChange={(e) => setStageOrderIndex(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStageModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingStage || updatingStage}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
                >
                  {creatingStage || updatingStage ? "Saving..." : "Save Stage"}
                </button>
              </div>
            </form>
          </div>
        </div>
        </Portal>
      )}

      {/* Region Create/Edit Modal */}
      {regionModalOpen && (
        <Portal>
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {editingRegion
                  ? `Edit Country: ${editingRegion.name}`
                  : "Add New Global Country Region"}
              </h3>
              <button
                onClick={() => setRegionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRegion} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Country Code (2-letter)
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingRegion)}
                    value={regCode}
                    onChange={(e) => setRegCode(e.target.value.toUpperCase())}
                    placeholder="e.g. DE, CA, AU"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Country Name
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Germany"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Quick Pick Currency from dynamic .NET Culture list */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>Dynamic Currency Picker (.NET CultureInfo)</span>
                  <span className="text-[10px] text-indigo-500 font-semibold">
                    {globalCurrencies?.length || 0} Currencies Available
                  </span>
                </label>
                <select
                
                  defaultValue=""
                  onChange={(e) => {
                    const sel = (globalCurrencies || []).find(
                      (c) => c.code === e.target.value,
                    );
                    if (sel) {
                      setRegCurrencyCode(sel.code);
                      setRegCurrencySymbol(sel.symbol);
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="" disabled>
                    -- Select currency to auto-fill code & symbol --
                  </option>
                  {(globalCurrencies || []).map((c) => (
                    <option key={`${c.code}-${c.countryName}`} value={c.code}>
                      {c.code} - {c.name} ({c.symbol}) [{c.countryName}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Flag Emoji
                  </label>
                  <input
                    type="text"
                    required
                    value={regFlagEmoji}
                    onChange={(e) => setRegFlagEmoji(e.target.value)}
                    placeholder="🇩🇪"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base text-center text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Currency Code
                  </label>
                  <input
                    type="text"
                    required
                    value={regCurrencyCode}
                    onChange={(e) =>
                      setRegCurrencyCode(e.target.value.toUpperCase())
                    }
                    placeholder="EUR"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    required
                    value={regCurrencySymbol}
                    onChange={(e) => setRegCurrencySymbol(e.target.value)}
                    placeholder="€"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-center text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Prefix
                  </label>
                  <input
                    type="text"
                    required
                    value={regPhonePrefix}
                    onChange={(e) => setRegPhonePrefix(e.target.value)}
                    placeholder="+49"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tax / Compliance Label
                  </label>
                  <input
                    type="text"
                    required
                    value={regTaxLabel}
                    onChange={(e) => setRegTaxLabel(e.target.value)}
                    placeholder="VAT / GST"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="regIsDefault"
                  checked={regIsDefault}
                  onChange={(e) => setRegIsDefault(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label
                  htmlFor="regIsDefault"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Set as platform default home region
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRegionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingRegion || updatingRegion}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
                >
                  {creatingRegion || updatingRegion
                    ? "Saving..."
                    : "Save Country"}
                </button>
              </div>
            </form>
          </div>
        </div>
        </Portal>
      )}

      {/* Brand Logo Picker Modal */}
      <MediaPickerModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
        onSelect={(url, _alt, asset) => {
          setLogoPreviewUrl(url);
          setIsDirty(true);
          if (asset?.id) {
            setLogoMediaId(asset.id);
          } else {
            const match = url.match(
              /\/api\/v1\/public\/media\/([0-9a-fA-F-]{36})/,
            );
            if (match && match[1]) {
              setLogoMediaId(match[1]);
            }
          }
        }}
      />

      {/* Favicon Picker Modal */}
      <MediaPickerModal
        isOpen={isFaviconModalOpen}
        onClose={() => setIsFaviconModalOpen(false)}
        onSelect={(url, _alt, asset) => {
          setFaviconPreviewUrl(url);
          setIsDirty(true);
          if (asset?.id) {
            setFaviconMediaId(asset.id);
          } else {
            const match = url.match(
              /\/api\/v1\/public\/media\/([0-9a-fA-F-]{36})/,
            );
            if (match && match[1]) {
              setFaviconMediaId(match[1]);
            }
          }
        }}
      />

      {/* Default OG Image Picker Modal */}
      <MediaPickerModal
        isOpen={isOgImageModalOpen}
        onClose={() => setIsOgImageModalOpen(false)}
        onSelect={(url) => {
          setSectionVisibility((prev) => ({
            ...prev,
            defaultOgImageUrl: url,
          }));
          setIsDirty(true);
        }}
      />

      {activeTab === "controls" && (
        <div className="space-y-6">
          {/* Maintenance Mode Control Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Website Maintenance Mode</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  When enabled, public visitors on the website see a branded maintenance screen while Admin remains accessible.
                </p>
              </div>
              <label className="inline-flex items-center gap-3 cursor-pointer select-none">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {sectionVisibility.maintenanceMode ? "Maintenance ON" : "Site Live"}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(sectionVisibility.maintenanceMode)}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      maintenanceMode: e.target.checked,
                    }))
                  }
                  className="w-5 h-5 rounded accent-primary cursor-pointer"
                />
              </label>
            </div>

            {Boolean(sectionVisibility.maintenanceMode) && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Public website visitors will see the maintenance page once you click Save Controls below.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Maintenance Heading
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.maintenanceTitle || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      maintenanceTitle: e.target.value,
                    }))
                  }
                  placeholder="We're Performing Scheduled Maintenance"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Estimated Return (Optional)
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.maintenanceEta || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      maintenanceEta: e.target.value,
                    }))
                  }
                  placeholder="e.g. Back online at 6:00 PM IST"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Maintenance Message
                </label>
                <textarea
                  rows={2}
                  value={String(sectionVisibility.maintenanceMessage || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      maintenanceMessage: e.target.value,
                    }))
                  }
                  placeholder="We are upgrading our systems and will be back shortly."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Scheduled Start (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={String(sectionVisibility.maintenanceStartAtUtc || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      maintenanceStartAtUtc: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Scheduled End / Auto-Restore (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={String(sectionVisibility.maintenanceEndAtUtc || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      maintenanceEndAtUtc: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Public website returns HTTP 503 during active maintenance. Admins can preview via bypass link.
              </span>
              <a
                href={`${import.meta.env.VITE_WEBSITE_URL || "http://localhost:3000"}/?maintenance_bypass=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
              >
                <Eye className="w-3.5 h-3.5 text-primary" />
                <span>Preview Site (Admin Bypass)</span>
              </a>
            </div>
          </div>

          {/* Homepage Sections & Global Widgets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Homepage Section Visibility
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Show or hide core sections on the public homepage.
                </p>
              </div>
              <div className="space-y-3 text-xs">
                {[
                  { key: "showHero", label: "Hero Section" },
                  { key: "showHeroUrgency", label: "Hero Live Strategy Slot Badge" },
                  { key: "showMetricsBar", label: "Stats & Metrics Bar" },
                  { key: "showCapabilitiesGrid", label: "Capabilities & Services Grid" },
                  { key: "showProcess", label: "4-Phase Execution Process" },
                  { key: "showIndustries", label: "Industry Filter Tabs (Results For Your Business)" },
                  { key: "showBlogInsights", label: "Blog & Insights Section" },
                  { key: "showWeeklyBrief", label: "Weekly Growth Brief Subscribe Card" },
                  { key: "showCtaBanner", label: "Bottom CTA Banner" },
                  { key: "showFaq", label: "FAQ Accordion" },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 cursor-pointer"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={sectionVisibility[item.key] !== false}
                      onChange={(e) =>
                        setSectionVisibility((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded accent-primary cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Global Website Widgets
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Control floating conversion widgets across all public pages.
                </p>
              </div>
              <div className="space-y-3 text-xs">
                {[
                  { key: "showWhatsAppWidget", label: "Floating WhatsApp Button (Desktop)" },
                  { key: "showMobileStickyBar", label: "Mobile Sticky Action Bar (Call / WhatsApp / Book)" },
                  { key: "showExitIntentOffer", label: "Exit-Intent & Scroll Audit Slide-In" },
                  { key: "showInstantAuditModal", label: "Hero Instant Website Audit Preview Modal" },
                  { key: "showCookieBanner", label: "GDPR / DPDP Cookie Consent Banner" },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 cursor-pointer"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={sectionVisibility[item.key] !== false}
                      onChange={(e) =>
                        setSectionVisibility((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded accent-primary cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Footer, Business Hours &amp; Copyright
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Customize footer brand bio, working hours, and legal copyright line across all public pages.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Business Working Hours
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.businessHours || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      businessHours: e.target.value,
                    }))
                  }
                  placeholder="e.g. Mon – Sat, 9:30 AM – 6:30 PM IST"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Copyright Text (Optional)
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.copyrightText || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      copyrightText: e.target.value,
                    }))
                  }
                  placeholder="e.g. © 2026 Nexora Digital. All rights reserved."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Footer Brand Description
                </label>
                <textarea
                  rows={2}
                  value={String(sectionVisibility.footerDescription || "")}
                  onChange={(e) => {
                    setSectionVisibility((prev) => ({
                      ...prev,
                      footerDescription: e.target.value,
                    }));
                    setIsDirty(true);
                  }}
                  placeholder="Short brand overview displayed under the footer logo..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Footer Brand Subtitle
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.brandSubtitle || "")}
                  onChange={(e) => {
                    setSectionVisibility((prev) => ({
                      ...prev,
                      brandSubtitle: e.target.value,
                    }));
                    setIsDirty(true);
                  }}
                  placeholder="Digital Growth Partner"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Footer Newsletter Title
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.newsletterTitle || "")}
                  onChange={(e) => {
                    setSectionVisibility((prev) => ({
                      ...prev,
                      newsletterTitle: e.target.value,
                    }));
                    setIsDirty(true);
                  }}
                  placeholder="Weekly Growth Insights"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Footer Newsletter Subtitle
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.newsletterSubtitle || "")}
                  onChange={(e) => {
                    setSectionVisibility((prev) => ({
                      ...prev,
                      newsletterSubtitle: e.target.value,
                    }));
                    setIsDirty(true);
                  }}
                  placeholder="Get practical marketing tips, strategies, and updates."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="md:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Footer Trust Highlights (4 Items)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    (Array.isArray(sectionVisibility.footerTrustItems)
                      ? sectionVisibility.footerTrustItems
                      : [
                          { title: "100% Client-Owned", subtitle: "Your data, always yours" },
                          { title: "Performance Focused", subtitle: "Measurable growth & ROI" },
                          { title: "Secure & Compliant", subtitle: "Industry-standard security" },
                          { title: "Dedicated Support", subtitle: "Real experts, real help" },
                        ]) as Array<{ title?: string; subtitle?: string }>
                  ).slice(0, 4).map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-2"
                    >
                      <input
                        type="text"
                        value={String(item?.title || "")}
                        onChange={(e) => {
                          const current = Array.isArray(sectionVisibility.footerTrustItems)
                            ? [...(sectionVisibility.footerTrustItems as Array<{ title?: string; subtitle?: string }>)]
                            : [
                                { title: "100% Client-Owned", subtitle: "Your data, always yours" },
                                { title: "Performance Focused", subtitle: "Measurable growth & ROI" },
                                { title: "Secure & Compliant", subtitle: "Industry-standard security" },
                                { title: "Dedicated Support", subtitle: "Real experts, real help" },
                              ];
                          current[idx] = { ...current[idx], title: e.target.value };
                          setSectionVisibility((prev) => ({
                            ...prev,
                            footerTrustItems: current,
                          }));
                          setIsDirty(true);
                        }}
                        placeholder={`Trust Title ${idx + 1}`}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={String(item?.subtitle || "")}
                        onChange={(e) => {
                          const current = Array.isArray(sectionVisibility.footerTrustItems)
                            ? [...(sectionVisibility.footerTrustItems as Array<{ title?: string; subtitle?: string }>)]
                            : [
                                { title: "100% Client-Owned", subtitle: "Your data, always yours" },
                                { title: "Performance Focused", subtitle: "Measurable growth & ROI" },
                                { title: "Secure & Compliant", subtitle: "Industry-standard security" },
                                { title: "Dedicated Support", subtitle: "Real experts, real help" },
                              ];
                          current[idx] = { ...current[idx], subtitle: e.target.value };
                          setSectionVisibility((prev) => ({
                            ...prev,
                            footerTrustItems: current,
                          }));
                          setIsDirty(true);
                        }}
                        placeholder={`Trust Subtitle ${idx + 1}`}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Global SEO Defaults, Cookie Banner &amp; 404 Copy
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Control default OpenGraph image, crawler disallow rules, cookie notice wording, and 404 page text.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Default OpenGraph Share Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={String(sectionVisibility.defaultOgImageUrl || "")}
                    onChange={(e) => {
                      setSectionVisibility((prev) => ({
                        ...prev,
                        defaultOgImageUrl: e.target.value,
                      }));
                      setIsDirty(true);
                    }}
                    placeholder="https://yourdomain.com/og-default.jpg"
                    className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setIsOgImageModalOpen(true)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold shrink-0 cursor-pointer"
                  >
                    Pick Media
                  </button>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Robots.txt Disallow Paths (Comma-separated)
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.robotsDisallowPaths || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      robotsDisallowPaths: e.target.value,
                    }))
                  }
                  placeholder="/preview, /api/, /unsubscribe"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Cookie Banner Heading
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.cookieBannerTitle || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      cookieBannerTitle: e.target.value,
                    }))
                  }
                  placeholder="We Value Your Privacy"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  404 Page Heading
                </label>
                <input
                  type="text"
                  value={String(sectionVisibility.notFoundTitle || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      notFoundTitle: e.target.value,
                    }))
                  }
                  placeholder="Page Not Found"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Cookie Banner Message
                </label>
                <textarea
                  rows={2}
                  value={String(sectionVisibility.cookieBannerMessage || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      cookieBannerMessage: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  404 Page Description
                </label>
                <textarea
                  rows={2}
                  value={String(sectionVisibility.notFoundMessage || "")}
                  onChange={(e) =>
                    setSectionVisibility((prev) => ({
                      ...prev,
                      notFoundMessage: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveSectionVisibility}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving Controls..." : "Save Site Controls"}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === "theme" && (
        <WebsiteThemeTab settings={settings} onSettingsUpdated={setVersionToken} />
      )}
      {activeTab === "webhooks" && (
        <WebhooksTab settings={settings} onSettingsUpdated={setVersionToken} />
      )}
      {activeTab === "backups" && <BackupsTab />}
      {activeTab === "domain" && (
        <DomainSslTab settings={settings} onSettingsUpdated={setVersionToken} />
      )}
      {activeTab === "apikeys" && <ApiKeysTab />}
      {activeTab === "forms" && <FormBuilderTab />}
        </div>
      </div>

      {/* Sticky Unsaved Changes Bar (Stripe/Vercel Pattern) */}
      {isDirty &&
        (activeTab === "identity" ||
          activeTab === "smtp" ||
          activeTab === "tracking" ||
          activeTab === "controls") && (
          <Portal>
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-4 py-3 rounded-2xl shadow-2xl border border-slate-700/60 dark:border-slate-300/60 flex items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-150">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span className="text-xs font-semibold truncate">
                  You have unsaved configuration changes
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    refetch();
                    setIsDirty(false);
                    toast.info("Changes discarded.");
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white dark:text-slate-600 dark:hover:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    if (activeTab === "controls") {
                      void handleSaveSectionVisibility();
                      setIsDirty(false);
                    } else {
                      const formId =
                        activeTab === "identity"
                          ? "settings-identity-form"
                          : activeTab === "smtp"
                            ? "settings-smtp-form"
                            : "settings-tracking-form";
                      const formEl = document.getElementById(
                        formId,
                      ) as HTMLFormElement | null;
                      formEl?.requestSubmit();
                    }
                  }}
                  className="px-4 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </Portal>
        )}
    </div>
  );
};
