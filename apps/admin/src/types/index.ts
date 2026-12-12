export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  status: number; // 1 = Active, 2 = Suspended, 3 = Invited
  mustChangePassword: boolean;
  roles: string[];
  permissions: string[];
  createdAtUtc: string;
  lastLoginAtUtc?: string | null;
}

export interface CsrfResponse {
  token: string;
  headerName: string;
}

export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  status: number;
  role: string;
  createdAtUtc: string;
  lastLoginAtUtc?: string | null;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface RoleDto {
  name: string;
  description: string;
  permissions: string[];
}

export interface CreateRoleRequest {
  roleName: string;
  description?: string;
  permissions: string[];
}

export interface UpdateRolePermissionsRequest {
  permissions: string[];
}

export interface AuditLogDto {
  id: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  outcome: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  correlationId?: string | null;
  metadataJson?: string | null;
  timestampUtc: string;
}

export interface SiteSettingsDto {
  companyName: string;
  legalName?: string | null;
  supportEmail: string;
  supportPhone: string;
  address?: string | null;
  defaultRegion: string;
  supportedRegions: string[];
  timeZoneId: string;
  logoMediaId?: string | null;
  logoUrl?: string | null;
  faviconMediaId?: string | null;
  faviconUrl?: string | null;
  versionToken: string;
  updatedAtUtc: string;
  smtpHost?: string | null;
  smtpPort?: number | null;
  smtpUseSsl?: boolean;
  smtpUserName?: string | null;
  smtpPassword?: string | null;
  smtpFromEmail?: string | null;
  smtpFromName?: string | null;
  smtpIsConfigured?: boolean;
  sectionVisibilityJson?: string | null;
  themeTokensJson?: string | null;
  socialLinksJson?: string | null;
  trackingCodesJson?: string | null;
  bookingUrl?: string | null;
  announcementBarJson?: string | null;
  redirectRulesJson?: string | null;
  webhookUrl?: string | null;
  webhookSecret?: string | null;
  webhookSecretConfigured?: boolean;
  customDomain?: string | null;
  sslStatus?: string | null;
}

export interface UpdateSiteSettingsRequest {
  companyName: string;
  legalName?: string | null;
  supportEmail: string;
  supportPhone: string;
  address?: string | null;
  defaultRegion: string;
  supportedRegions: string[];
  timeZoneId: string;
  logoMediaId?: string | null;
  logoUrl?: string | null;
  faviconMediaId?: string | null;
  faviconUrl?: string | null;
  clearFavicon?: boolean;
  versionToken: string;
  smtpHost?: string | null;
  smtpPort?: number | null;
  smtpUseSsl?: boolean;
  smtpUserName?: string | null;
  smtpPassword?: string | null;
  smtpFromEmail?: string | null;
  smtpFromName?: string | null;
  sectionVisibilityJson?: string | null;
  themeTokensJson?: string | null;
  socialLinksJson?: string | null;
  trackingCodesJson?: string | null;
  bookingUrl?: string | null;
  announcementBarJson?: string | null;
  redirectRulesJson?: string | null;
  webhookUrl?: string | null;
  webhookSecret?: string | null;
  webhookSecretConfigured?: boolean;
  customDomain?: string | null;
  sslStatus?: string | null;
}

export interface SiteSectionVisibility {
  // Homepage section flags (website page.tsx keys)
  showHero?: boolean;
  showLogos?: boolean;
  showProcess?: boolean;
  showMetricsBar?: boolean;
  showCapabilitiesGrid?: boolean;
  showCaseStudies?: boolean;
  showTestimonials?: boolean;
  showComparison?: boolean;
  showPricing?: boolean;
  showRoiCalculator?: boolean;
  showFaq?: boolean;
  showCtaBanner?: boolean;
  showBlogInsights?: boolean;
  showIndustries?: boolean;
  showHeroUrgency?: boolean;
  showWeeklyBrief?: boolean;
  showInstantAuditModal?: boolean;
  showExitIntentOffer?: boolean;
  // Alias / PROJECT.md IC #2 section flags
  showStats?: boolean;
  showServices?: boolean;
  showCta?: boolean;
  showBento?: boolean;
  // 404 & global widgets
  notFoundTitle?: string | null;
  notFoundMessage?: string | null;
  showWhatsAppWidget?: boolean;
  showMobileStickyBar?: boolean;
  showCookieBanner?: boolean;
  cookieBannerTitle?: string | null;
  cookieBannerMessage?: string | null;
  // Maintenance mode
  maintenanceMode?: boolean;
  maintenanceTitle?: string | null;
  maintenanceMessage?: string | null;
  maintenanceEta?: string | null;
  maintenanceStartAtUtc?: string | null;
  maintenanceEndAtUtc?: string | null;
  // Footer & SEO defaults
  footerDescription?: string | null;
  businessHours?: string | null;
  copyrightText?: string | null;
  defaultOgImageUrl?: string | null;
  robotsDisallowPaths?: string | null;
}

export interface SiteThemeTokens {
  presetKey?: string;
  presetId?: string;
  navyColor?: string;
  primaryColor?: string;
  primaryHoverColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  surfaceColor?: string;
  headingColor?: string;
  bodyColor?: string;
  borderColor?: string;
  footerColor?: string;
  headingFont?: string;
  bodyFont?: string;
  radiusScale?: string;
  animationMode?: "full" | "reduced" | "off" | string;
  animation?: {
    enabled?: boolean;
    speed?: string;
  };
}

export interface RedirectRule {
  id: string;
  sourcePath: string;
  destinationPath: string;
  statusCode: number;
  isActive: boolean;
  description?: string;
  createdAtUtc?: string;
}

export interface TestSmtpConnectionRequest {
  host: string;
  port: number;
  useSsl: boolean;
  userName?: string | null;
  password?: string | null;
  fromEmail: string;
  fromName: string;
  recipientEmail: string;
}

// Dynamic Pipeline & Regions
export interface PipelineStage {
  id: string;
  category: "Lead" | "Client" | string;
  stageKey: string;
  value: number;
  displayName: string;
  colorHex: string;
  badgeClass?: string | null;
  orderIndex: number;
  isSystem: boolean;
  isActive: boolean;
}

export interface CountryRegion {
  id: string;
  code: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  flagEmoji: string;
  phonePrefix: string;
  taxLabel: string;
  isDefault: boolean;
  isEnabled: boolean;
  orderIndex: number;
}

export interface TimezoneDto {
  id: string;
  displayName: string;
  baseUtcOffset: string;
  offsetHours: number;
}

export interface CurrencyDto {
  code: string;
  name: string;
  symbol: string;
  countryName: string;
}

// CMS Types
export interface CmsBlock {
  id: string;
  type: "Hero" | "FeatureGrid" | "RichText" | "Stats" | "CTA" | "FAQ" | string;
  schemaVersion: number;
  settings: Record<string, unknown>;
  content: Record<string, unknown>;
  enabled: boolean;
  regionFilter?: string[] | null;
}

export interface PageSummary {
  id: string;
  slug: string;
  locale: string;
  title: string;
  status: number; // 1 = Draft, 2 = Published, 3 = Archived
  isEnabled: boolean;
  versionNumber: number;
  publishedAtUtc?: string | null;
  scheduledPublishAtUtc?: string | null;
  scheduledUnpublishAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface PageDetail {
  id: string;
  slug: string;
  locale: string;
  title: string;
  status: number;
  isEnabled: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  noIndex: boolean;
  currentDraftVersionId?: string | null;
  publishedVersionId?: string | null;
  blocks: CmsBlock[];
  versionNumber: number;
  versionToken?: string | null;
  publishedAtUtc?: string | null;
  scheduledPublishAtUtc?: string | null;
  scheduledUnpublishAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface CreatePageRequest {
  slug: string;
  locale: string;
  title: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  noIndex?: boolean;
}

export interface UpdatePageRequest {
  title: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  noIndex?: boolean;
  blocks: CmsBlock[];
  note?: string;
}

export interface SaveDraftRequest {
  title?: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  noIndex?: boolean;
  blocks: CmsBlock[];
  versionToken?: string;
  note?: string;
}

export interface PublishPageResponse {
  pageId: string;
  versionNumber: number;
  publishedAtUtc: string;
}

export interface PreviewTokenResponse {
  token: string;
  expiresAtUtc: string;
}

// Leads Types
export enum LeadStatus {
  New = 0,
  InProgress = 1,
  Contacted = 2,
  Qualified = 3,
  Closed = 4,
  Spam = 5,
}

export interface LeadSummary {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  region: string;
  status: LeadStatus;
  assignedToUserId?: string | null;
  score?: number;
  utmSource?: string | null;
  utmCampaign?: string | null;
  createdAtUtc: string;
}

export interface LeadDetail {
  id: string;
  formKey: string;
  fullName: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  region: string;
  state?: string | null;
  postalCode?: string | null;
  status: LeadStatus;
  assignedToUserId?: string | null;
  score?: number;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmTerm?: string | null;
  utmContent?: string | null;
  consentGiven?: boolean;
  consentRecorded?: boolean;
  consentWordingVersion?: string | null;
  ipAddress?: string | null;
  customFields: Record<string, unknown>;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
  convertedToClientId?: string | null;
  nextFollowUpAtUtc?: string | null;
  followUpNote?: string | null;
  activities: LeadActivityDto[];
}

export interface AssignLeadRequest {
  assignedToUserId?: string | null;
}

export interface SendLeadEmailRequest {
  templateKey: string;
  variables?: Record<string, string>;
}

export interface LeadActivityDto {
  id: string;
  activityType: string;
  description: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  metadataJson?: string | null;
  createdAtUtc: string;
}

export interface LeadStatsDto {
  totalLeads: number;
  newLeads: number;
  newCount?: number;
  inProgressLeads: number;
  inProgressCount?: number;
  qualifiedLeads: number;
  qualifiedCount?: number;
  closedLeads: number;
  closedWonCount?: number;
}

export type LeadStats = LeadStatsDto;

// CRM / Client Types
export type ClientStatus = 1 | 2 | 3 | 4; // 1 = Active, 2 = Prospect, 3 = Inactive, 4 = Churned

export interface ClientSummary {
  id: string;
  name: string;
  region: string;
  industry?: string | null;
  status: ClientStatus;
  primaryContactEmail: string;
  primaryContactPhone?: string | null;
  primaryContactName?: string | null;
  primaryContactTitle?: string | null;
  website?: string | null;
  /** @deprecated Removed from backend; kept optional until M3-4 cleans ClientsPage CSV export */
  activeTasksCount?: number;
  createdAtUtc: string;
}

export interface ClientDetail {
  id: string;
  name: string;
  website?: string | null;
  industry?: string | null;
  region: string;
  status: ClientStatus;
  primaryContactEmail: string;
  primaryContactPhone?: string | null;
  convertedFromLeadId?: string | null;
  billingAddress?: string | null;
  taxId?: string | null;
  notes?: string | null;
  portalEnabled?: boolean;
  portalToken?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
  contacts: ContactDto[];
  activities: ClientActivityDto[];
}

export interface CreateClientRequest {
  name: string;
  primaryContactEmail: string;
  primaryContactPhone?: string | null;
  primaryContactName?: string | null;
  primaryContactTitle?: string | null;
  website?: string | null;
  industry?: string | null;
  region: string;
  status?: ClientStatus;
}

export interface UpdateClientRequest {
  name: string;
  website?: string | null;
  industry?: string | null;
  region: string;
  billingAddress?: string | null;
  taxId?: string | null;
  notes?: string | null;
}

export interface ContactDto {
  id: string;
  name: string;
  fullName?: string;
  email: string;
  phone?: string | null;
  title?: string | null;
  jobTitle?: string | null;
  isPrimary: boolean;
}

export interface ClientActivityDto {
  id: string;
  activityType: string;
  description: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  createdAtUtc: string;
}

export interface DashboardAnalyticsDto {
  startDateUtc: string;
  endDateUtc: string;
  funnel: {
    total: number;
    new: number;
    inProgress: number;
    contacted: number;
    qualified: number;
    closed: number;
  };
  qualificationRate: number;
  velocitySeries: Array<{
    label: string;
    leads: number;
    qualified: number;
  }>;
  sourceBreakdown: Array<{
    source: string;
    count: number;
  }>;
}

export interface AdminFormDefinitionDto {
  id: string;
  formKey: string;
  name: string;
  title?: string | null;
  description?: string | null;
  schemaJson?: string;
  settingsJson?: string;
  fieldsJson?: string;
  isActive: boolean;
  createdAtUtc?: string;
  updatedAtUtc?: string | null;
}

export interface SaveAdminFormRequest {
  id?: string;
  formKey: string;
  name: string;
  title?: string | null;
  description?: string | null;
  schemaJson?: string;
  settingsJson?: string;
  fieldsJson?: string;
  isActive?: boolean;
}

export interface ClientMilestoneDto {
  id: string;
  clientId: string;
  title: string;
  description?: string | null;
  status: number;
  dueDateUtc?: string | null;
  completedAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface CreateClientMilestoneRequest {
  clientId: string;
  title: string;
  description?: string;
  status?: number;
  dueDateUtc?: string;
}

export interface ClientDocumentDto {
  id: string;
  clientId: string;
  title: string;
  fileUrl: string;
  category?: string | null;
  fileSizeBytes: number;
  uploadedByUserId?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface CreateClientDocumentRequest {
  clientId: string;
  title: string;
  fileUrl: string;
  category?: string;
  fileSizeBytes?: number;
}

export interface ClientPortalLinkDto {
  id: string;
  portalEnabled: boolean;
  portalToken?: string | null;
  portalPath?: string | null;
}

// Email & Outbox Types
export interface EmailTemplateSummary {
  id: string;
  key: string;
  name: string;
  subjectTemplate: string;
  isSystem: boolean;
  updatedAtUtc: string;
}

export interface EmailTemplateDetail {
  id: string;
  key: string;
  name: string;
  subjectTemplate: string;
  bodyHtmlTemplate: string;
  bodyPlainTextTemplate: string;
  isSystem: boolean;
  isActive?: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export type EmailTemplateDto = EmailTemplateDetail;

export interface UpdateEmailTemplateRequest {
  name: string;
  subjectTemplate: string;
  bodyHtmlTemplate: string;
  bodyPlainTextTemplate?: string | null;
  isActive?: boolean;
}

export interface SendTestEmailRequest {
  templateKey?: string;
  recipientEmail?: string;
  toEmail?: string;
  variables?: Record<string, string>;
}

export interface EmailLogDto {
  id: string;
  templateKey?: string | null;
  recipientEmail: string;
  subject: string;
  status: number;
  errorMessage?: string | null;
  sentAtUtc?: string | null;
  createdAtUtc: string;
}

// Blog Post Types
export enum BlogPostStatus {
  Draft = 0,
  Published = 1,
  Archived = 2,
}

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string;
  coverImageUrl?: string | null;
  authorName: string;
  status: BlogPostStatus;
  publishedAtUtc?: string | null;
  scheduledPublishAtUtc?: string | null;
  scheduledUnpublishAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface BlogPostDetail {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  category: string;
  tags: string;
  coverImageUrl?: string | null;
  authorName: string;
  status: BlogPostStatus;
  publishedAtUtc?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface CreateBlogPostRequest {
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  category?: string;
  tags?: string;
  coverImageUrl?: string | null;
  authorName?: string;
  status?: BlogPostStatus;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export interface UpdateBlogPostRequest {
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  category: string;
  tags: string;
  coverImageUrl?: string | null;
  authorName: string;
  status: BlogPostStatus;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

// Step 4: Media, Menus, Versioning
export interface MediaAssetDto {
  id: string;
  storageKey: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
  url: string;
  createdAtUtc: string;
}

export interface NavigationMenuItemDto {
  id: string;
  label: string;
  url: string;
  displayOrder: number;
  parentItemId?: string | null;
  children: NavigationMenuItemDto[];
}

export interface NavigationMenuDto {
  id: string;
  key: string;
  title: string;
  regionCode?: string | null;
  items: NavigationMenuItemDto[];
}

export interface SaveMenuItemRequest {
  id?: string | null;
  label: string;
  url: string;
  displayOrder: number;
  parentItemId?: string | null;
}

export interface SaveMenuRequest {
  key: string;
  title: string;
  regionCode?: string | null;
  items?: SaveMenuItemRequest[] | null;
}

export interface PageVersionSummaryDto {
  id: string;
  versionNumber: number;
  note?: string | null;
  isPublished: boolean;
  createdAtUtc: string;
  publishedAtUtc?: string | null;
  createdByUserId?: string | null;
}

export interface RollbackPageRequest {
  versionNumber: number;
}
