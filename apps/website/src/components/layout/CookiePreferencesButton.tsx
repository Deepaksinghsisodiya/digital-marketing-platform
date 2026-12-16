"use client";

import React from "react";
import { SlidersHorizontal } from "lucide-react";

export const CookiePreferencesButton: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("nexora_open_cookie_preferences"));
        }
      }}
      className={`inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${className}`}
    >
      <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
      <span>Manage Cookie Preferences</span>
    </button>
  );
};
