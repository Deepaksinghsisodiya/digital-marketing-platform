export interface TrackingCodesConfig {
  searchConsoleVerification?: string;
  gtmContainerId?: string;
  gaMeasurementId?: string;
  metaPixelId?: string;
  linkedInPartnerId?: string;
  clarityId?: string;
  hotjarSiteId?: string;
}

export const GTM_ID_REGEX = /^GTM-[A-Z0-9]{4,12}$/;
export const GA4_ID_REGEX = /^G-[A-Z0-9]{6,14}$/;
export const CLARITY_ID_REGEX = /^[a-zA-Z0-9]{6,16}$/;
export const META_PIXEL_ID_REGEX = /^\d{10,20}$/;
export const LINKEDIN_PARTNER_ID_REGEX = /^\d{4,12}$/;
export const HOTJAR_SITE_ID_REGEX = /^\d{5,10}$/;
export const GSC_VERIFICATION_REGEX = /^[A-Za-z0-9_-]{10,128}$/;

export function sanitizeTrackingId(
  value: unknown,
  pattern: RegExp,
  options?: { uppercase?: boolean },
): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const candidate = options?.uppercase ? trimmed.toUpperCase() : trimmed;
  return pattern.test(candidate) ? candidate : null;
}

export function sanitizeGtmId(value: unknown): string | null {
  return sanitizeTrackingId(value, GTM_ID_REGEX, { uppercase: true });
}

export function sanitizeGa4Id(value: unknown): string | null {
  return sanitizeTrackingId(value, GA4_ID_REGEX, { uppercase: true });
}

export function sanitizeClarityId(value: unknown): string | null {
  return sanitizeTrackingId(value, CLARITY_ID_REGEX);
}

export function sanitizeMetaPixelId(value: unknown): string | null {
  return sanitizeTrackingId(value, META_PIXEL_ID_REGEX);
}

export function sanitizeLinkedInPartnerId(value: unknown): string | null {
  return sanitizeTrackingId(value, LINKEDIN_PARTNER_ID_REGEX);
}

export function sanitizeHotjarSiteId(value: unknown): string | null {
  return sanitizeTrackingId(value, HOTJAR_SITE_ID_REGEX);
}

export function sanitizeGscToken(value: unknown): string | null {
  return sanitizeTrackingId(value, GSC_VERIFICATION_REGEX);
}

export function sanitizeTrackingCodes(
  codes?: TrackingCodesConfig | null,
): TrackingCodesConfig {
  if (!codes || typeof codes !== "object") return {};

  return {
    searchConsoleVerification:
      sanitizeGscToken(codes.searchConsoleVerification) ?? undefined,
    gtmContainerId: sanitizeGtmId(codes.gtmContainerId) ?? undefined,
    gaMeasurementId: sanitizeGa4Id(codes.gaMeasurementId) ?? undefined,
    metaPixelId: sanitizeMetaPixelId(codes.metaPixelId) ?? undefined,
    linkedInPartnerId:
      sanitizeLinkedInPartnerId(codes.linkedInPartnerId) ?? undefined,
    clarityId: sanitizeClarityId(codes.clarityId) ?? undefined,
    hotjarSiteId: sanitizeHotjarSiteId(codes.hotjarSiteId) ?? undefined,
  };
}
