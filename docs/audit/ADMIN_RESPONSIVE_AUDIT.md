# Nexora — Admin Responsive Audit

| Page / Shell | Viewport | Expected | Actual | Issue | Status |
|---|---|---|---|---|---|
| `AdminLayout` (Sidebar + Topbar) | Mobile (`320px`–`430px`) | Off-canvas drawer, mobile search button, no topbar overflow | Drawer + mobile search button (`md:hidden`) + compact actions | None | **PASS** |
| `AdminLayout` (Sidebar + Topbar) | Tablet (`600px`–`1024px`) | Drawer below `lg`, collapsible sidebar at `lg+` | Clean breakpoint transition at `lg` | None | **PASS** |
| `AdminLayout` (Container) | Laptop / 24" Monitor (`1280px`–`2560px`) | Centered `max-w-[1600px]` executive canvas | `max-w-[1600px] mx-auto` applied | None | **PASS** |
| `DashboardPage` | `320px`–`2560px` | 1-col mobile, 2-col tablet, 4-col desktop KPIs + responsive chart | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` + `w-full` | None | **PASS** |
| `SettingsPage` | `320px`–`2560px` | Scrollable tab bar on mobile, wrapped pills on `xl:` | `overflow-x-auto xl:flex-wrap` | None | **PASS** |
| Data Tables (`Leads`, `Clients`, `Posts`, `Pages`, `Users`, `Roles`, `AuditLogs`, `Redirects`, `EmailTemplates`) | `320px`–`2560px` | Horizontal scroll container on small screens, full table on desktop | All `<table>` elements wrapped in `overflow-x-auto` | None | **PASS** |
| Modals & Drawers | `320px`–`2560px` | Scrollable inside viewport (`overflow-y-auto`, `p-4`) | Verified `fixed inset-0` dialogs use `p-4` and scroll wrappers | None | **PASS** |
