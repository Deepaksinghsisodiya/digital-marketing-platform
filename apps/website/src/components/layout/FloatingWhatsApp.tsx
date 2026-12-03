"use client";

import React from "react";
import { MessageSquare } from "lucide-react";
import { trackWhatsAppClick } from "@/lib/tracking";

interface FloatingWhatsAppProps {
  phone?: string;
  companyName?: string;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  phone,
  companyName = "Nexora",
}) => {
  if (!phone || !phone.trim()) {
    return null;
  }

  const digitsOnly = phone.replace(/[^0-9]/g, "");
  if (digitsOnly.length < 8) {
    return null;
  }
  const cleanPhone = digitsOnly;
  const waMessage = encodeURIComponent(
    `Hi ${companyName}, I'd like to discuss our growth requirements.`
  );

  return (
    <a
      href={`https://wa.me/${cleanPhone}?text=${waMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => trackWhatsAppClick("floating_whatsapp_widget")}
      className="hidden sm:inline-flex fixed bottom-6 right-6 z-30 items-center gap-2.5 px-4 py-3 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs shadow-xl shadow-primary/30 hover:shadow-primary/45 hover:scale-105 active:scale-95 transition-all duration-200 border border-primary/30 group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <MessageSquare className="w-4 h-4" />
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-focus-visible:max-w-xs transition-all duration-300 whitespace-nowrap">
        Chat on WhatsApp
      </span>
    </a>
  );
};
