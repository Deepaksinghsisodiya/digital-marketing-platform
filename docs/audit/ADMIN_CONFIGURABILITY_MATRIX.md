# Nexora — Admin Configurability Matrix

| Module | Feature | UI | API | Database | Permission | Persistence | Actual Status | Gap |
|---|---|---|---|---|---|---|---|---|
| Dashboard | Live Lead Velocity, Funnel & Sources | Yes | `GET /admin/dashboard/analytics` | `Leads` | `LeadsView` | Yes | **FULLY WORKING** | None (ErrorState added) |
| Leads CRM | List, Kanban, Notes, Assign, Convert, Export | Yes | `LeadEndpoints.cs` | `Leads`, `LeadActivities` | `LeadsView` / `LeadsManage` | Yes | **FULLY WORKING** | None |
| Clients CRM | List, Profile, Contacts, Notes, Milestones, Docs | Yes | `ClientEndpoints.cs` | `Clients`, `ClientContacts`, `ClientMilestones` | `ClientsView` / `ClientsManage` | Yes | **FULLY WORKING** | Tasks/Invoices excluded by scope |
| CMS Pages | CRUD, Block Builder, Publish, Preview, Rollback | Yes | `CmsEndpoints.cs` | `Pages`, `PageVersions`, `PreviewTokens` | `PagesView` / `PagesManage` | Yes | **FULLY WORKING** | None |
| CMS Catalogs | Services, Hero, Announcements, Case Studies, Testimonials, FAQs | Yes | `CmsEndpoints.cs` | `Services`, `HeroBanners`, `SiteSettings`, etc. | `PagesView` / `PagesManage` | Yes | **FULLY WORKING** | None |
| Blog | Posts CRUD, WYSIWYG, Publish | Yes | `BlogEndpoints.cs` | `BlogPosts` | `PagesView` / `PagesManage` | Yes | **FULLY WORKING** | None |
| Menus | Header & Footer Navigation + Navbar Studio | Yes | `MenuEndpoints.cs` | `NavigationMenus`, `NavigationMenuItems` | `PagesView` / `PagesManage` | Yes | **FULLY WORKING** | Footer now wired to `footer` menu |
| Media | Upload, Alt Text, Reference Check, Delete | Yes | `MediaEndpoints.cs` | `MediaAssets` | `MediaView` / `MediaManage` | Yes | **FULLY WORKING** | None |
| Redirects | Dynamic 301/302 Rules | Yes | `SettingsEndpoints.cs` | `SiteSettings.RedirectRulesJson` | `SettingsManage` | Yes | **FULLY WORKING** | Wired in Website `middleware.ts` |
| Maintenance & Site Controls | HTTP 503 Maintenance, Schedule, Bypass, Section & Widget Toggles | Yes | `SettingsEndpoints.cs` | `SiteSettings.SectionVisibilityJson` | `SettingsManage` | Yes | **FULLY WORKING** | Enforced in Website `middleware.ts` |
| Settings | Identity, Pipelines, Regions, SMTP, Pixels, Webhooks, Backups, API Keys, Forms | Yes | `SettingsEndpoints.cs`, `LookupEndpoints.cs` | `SiteSettings`, `PipelineStages`, `CountryRegions`, `FormDefinitions` | `SettingsView` / `SettingsManage` | Yes | **FULLY WORKING** | Prod SES/Resend & WhatsApp require live keys |
| Users & RBAC | Staff Invite, Status, Roles, Permissions | Yes | `AdminUserEndpoints.cs` | `Users`, `Roles`, `RolePermissions` | `UsersView` / `RolesManage` | Yes | **FULLY WORKING** | None |
| Audit Logs | Searchable Security Ledger | Yes | `AdminAuditEndpoints.cs` | `AuditLogs` | `AuditView` | Yes | **FULLY WORKING** | ErrorState added |
