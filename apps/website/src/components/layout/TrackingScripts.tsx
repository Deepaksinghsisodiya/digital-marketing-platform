"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  sanitizeTrackingCodes,
  type TrackingCodesConfig,
} from "./trackingValidation";

export type { TrackingCodesConfig };

interface TrackingScriptsProps {
  codes: TrackingCodesConfig;
}

type WindowWithTracking = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  fbq?: ((...args: unknown[]) => void) & {
    callMethod?: (...args: unknown[]) => void;
    queue?: unknown[];
    push?: (...args: unknown[]) => void;
    loaded?: boolean;
    version?: string;
  };
  _fbq?: unknown;
  _linkedin_partner_id?: string;
  _linkedin_data_partner_ids?: string[];
  lintrk?: ((a: string, b: unknown) => void) & { q?: unknown[] };
  hj?: ((...args: unknown[]) => void) & { q?: unknown[] };
  _hjSettings?: { hjid: number; hjsv: number };
};

export const TrackingScripts: React.FC<TrackingScriptsProps> = ({ codes }) => {
  const [consent, setConsent] = useState<{
    analytics: boolean;
    marketing: boolean;
  }>({
    analytics: false,
    marketing: false,
  });

  const validCodes = useMemo(() => sanitizeTrackingCodes(codes), [codes]);

  useEffect(() => {
    const checkConsent = () => {
      try {
        const raw = localStorage.getItem("nexora_cookie_consent");
        if (raw) {
          const parsed = JSON.parse(raw);
          setConsent({
            analytics: Boolean(parsed.analytics),
            marketing: Boolean(parsed.marketing),
          });
        }
      } catch {
        // fallback
      }
    };

    checkConsent();

    const handleConsentUpdate = () => checkConsent();
    window.addEventListener("nexora_cookie_consent_updated", handleConsentUpdate);
    return () => {
      window.removeEventListener(
        "nexora_cookie_consent_updated",
        handleConsentUpdate,
      );
    };
  }, []);

  // 1. Google Tag Manager, GA4, Microsoft Clarity & Hotjar (Analytics Consent Gated)
  useEffect(() => {
    if (!consent.analytics) return;
    const win = window as unknown as WindowWithTracking;

    // GTM
    if (
      validCodes.gtmContainerId &&
      !document.getElementById("nexora-gtm-script")
    ) {
      win.dataLayer = win.dataLayer || [];
      win.dataLayer.push({
        "gtm.start": new Date().getTime(),
        event: "gtm.js",
      });
      const gtmScript = document.createElement("script");
      gtmScript.id = "nexora-gtm-script";
      gtmScript.async = true;
      gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(validCodes.gtmContainerId)}`;
      document.head.appendChild(gtmScript);
    }

    // GA4
    if (
      validCodes.gaMeasurementId &&
      !document.getElementById("nexora-ga4-script")
    ) {
      win.dataLayer = win.dataLayer || [];
      if (typeof win.gtag !== "function") {
        win.gtag = function gtag() {
          win.dataLayer?.push(arguments);
        };
      }
      win.gtag("js", new Date());
      win.gtag("config", validCodes.gaMeasurementId, { anonymize_ip: true });

      const gaScript = document.createElement("script");
      gaScript.id = "nexora-ga4-script";
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validCodes.gaMeasurementId)}`;
      document.head.appendChild(gaScript);
    }

    // Microsoft Clarity
    if (
      validCodes.clarityId &&
      !document.getElementById("nexora-clarity-script")
    ) {
      if (typeof win.clarity !== "function") {
        const clarityFn = function (...args: unknown[]) {
          clarityFn.q = clarityFn.q || [];
          clarityFn.q.push(args);
        } as NonNullable<WindowWithTracking["clarity"]>;
        clarityFn.q = [];
        win.clarity = clarityFn;
      }

      const clarityScript = document.createElement("script");
      clarityScript.id = "nexora-clarity-script";
      clarityScript.async = true;
      clarityScript.src = `https://www.clarity.ms/tag/${encodeURIComponent(validCodes.clarityId)}`;
      document.head.appendChild(clarityScript);
    }

    // Hotjar
    if (
      validCodes.hotjarSiteId &&
      !document.getElementById("nexora-hotjar-script")
    ) {
      const hjIdNum = Number(validCodes.hotjarSiteId);
      if (Number.isInteger(hjIdNum)) {
        if (typeof win.hj !== "function") {
          const hjFn = function (...args: unknown[]) {
            hjFn.q = hjFn.q || [];
            hjFn.q.push(args);
          } as NonNullable<WindowWithTracking["hj"]>;
          hjFn.q = [];
          win.hj = hjFn;
        }
        win._hjSettings = { hjid: hjIdNum, hjsv: 6 };

        const hjScript = document.createElement("script");
        hjScript.id = "nexora-hotjar-script";
        hjScript.async = true;
        hjScript.src = `https://static.hotjar.com/c/hotjar-${encodeURIComponent(validCodes.hotjarSiteId)}.js?sv=6`;
        document.head.appendChild(hjScript);
      }
    }
  }, [
    consent.analytics,
    validCodes.gtmContainerId,
    validCodes.gaMeasurementId,
    validCodes.clarityId,
    validCodes.hotjarSiteId,
  ]);

  // 2. Meta Pixel & LinkedIn Partner (Marketing Consent Gated)
  useEffect(() => {
    if (!consent.marketing) return;
    const win = window as unknown as WindowWithTracking;

    // Meta Pixel
    if (
      validCodes.metaPixelId &&
      !document.getElementById("nexora-meta-pixel")
    ) {
      if (typeof win.fbq !== "function") {
        const fbqFn = function (...args: unknown[]) {
          if (fbqFn.callMethod) {
            fbqFn.callMethod(...args);
          } else {
            fbqFn.queue = fbqFn.queue || [];
            fbqFn.queue.push(args);
          }
        } as NonNullable<WindowWithTracking["fbq"]>;
        fbqFn.push = fbqFn;
        fbqFn.loaded = true;
        fbqFn.version = "2.0";
        fbqFn.queue = [];
        win.fbq = fbqFn;
        if (!win._fbq) {
          win._fbq = fbqFn;
        }
      }
      win.fbq("init", validCodes.metaPixelId);
      win.fbq("track", "PageView");

      const metaScript = document.createElement("script");
      metaScript.id = "nexora-meta-pixel";
      metaScript.async = true;
      metaScript.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(metaScript);
    }

    // LinkedIn Insight Tag
    if (
      validCodes.linkedInPartnerId &&
      !document.getElementById("nexora-linkedin-script")
    ) {
      win._linkedin_partner_id = validCodes.linkedInPartnerId;
      win._linkedin_data_partner_ids = win._linkedin_data_partner_ids || [];
      if (
        !win._linkedin_data_partner_ids.includes(validCodes.linkedInPartnerId)
      ) {
        win._linkedin_data_partner_ids.push(validCodes.linkedInPartnerId);
      }

      if (typeof win.lintrk !== "function") {
        const lintrkFn = function (a: string, b: unknown) {
          lintrkFn.q = lintrkFn.q || [];
          lintrkFn.q.push([a, b]);
        } as NonNullable<WindowWithTracking["lintrk"]>;
        lintrkFn.q = [];
        win.lintrk = lintrkFn;
      }

      const liScript = document.createElement("script");
      liScript.id = "nexora-linkedin-script";
      liScript.type = "text/javascript";
      liScript.async = true;
      liScript.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
      document.head.appendChild(liScript);
    }
  }, [
    consent.marketing,
    validCodes.metaPixelId,
    validCodes.linkedInPartnerId,
  ]);

  return null;
};
