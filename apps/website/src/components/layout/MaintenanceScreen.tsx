import React from "react";
import { Wrench, Mail, Phone, Clock } from "lucide-react";

interface MaintenanceScreenProps {
  companyName?: string;
  title?: string;
  message?: string;
  eta?: string;
  supportEmail?: string;
  supportPhone?: string;
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  companyName = "Nexora",
  title = "We're Performing Scheduled Maintenance",
  message = "Our platform is currently undergoing a quick upgrade to serve you better. We'll be back online shortly.",
  eta,
  supportEmail,
  supportPhone,
}) => {
  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 px-4 py-12">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl shadow-xl p-8 sm:p-10 text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
          <Wrench className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">
            {companyName} &bull; Scheduled Upgrade
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 pt-2">
            {title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
        </div>

        {eta && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
            <Clock className="w-4 h-4 text-primary" />
            <span>{eta}</span>
          </div>
        )}

        {(supportEmail || supportPhone) && (
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
            {supportEmail && (
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline rounded focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{supportEmail}</span>
              </a>
            )}
            {supportPhone && (
              <a
                href={`tel:${supportPhone}`}
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline rounded focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{supportPhone}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
