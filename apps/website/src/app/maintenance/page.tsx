import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/lib/cms";
import { MaintenanceScreen } from "@/components/layout/MaintenanceScreen";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Scheduled Maintenance",
  robots: { index: false, follow: false },
};

export default async function MaintenancePage() {
  const settings = await getPublicSiteSettings();
  let controls: {
    maintenanceTitle?: string;
    maintenanceMessage?: string;
    maintenanceEta?: string;
  } = {};

  if (settings?.sectionVisibilityJson) {
    try {
      controls = JSON.parse(settings.sectionVisibilityJson);
    } catch {
      // safe fallback
    }
  }

  return (
    <MaintenanceScreen
      companyName={settings?.companyName}
      title={controls.maintenanceTitle}
      message={controls.maintenanceMessage}
      eta={controls.maintenanceEta}
      supportEmail={settings?.supportEmail}
      supportPhone={settings?.supportPhone}
    />
  );
}
