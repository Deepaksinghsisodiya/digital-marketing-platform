"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as yup from "yup";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  Gauge,
  Globe,
  Lock,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";

interface InstantAuditModalProps {
  open: boolean;
  domain: string;
  onClose: () => void;
}

function normalizeDomain(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "yoursite.com";
  return trimmed.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
}

const auditUnlockSchema = yup.object().shape({
  contact: yup
    .string()
    .trim()
    .required("Please enter your work email or WhatsApp number.")
    .min(5, "Please enter a valid work email or WhatsApp number.")
    .test("email-or-phone", "Enter a valid email address or phone number.", (val) => {
      if (!val) return false;
      const v = val.trim();
      if (v.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      return /^[+\d\s()-]{8,20}$/.test(v);
    }),
});

export const InstantAuditModal: React.FC<InstantAuditModalProps> = ({
  open,
  domain,
  onClose,
}) => {
  const cleanDomain = useMemo(() => normalizeDomain(domain), [domain]);
  const [contactValue, setContactValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [timeTrapToken, setTimeTrapToken] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setUnlocked(false);
    setErrorMsg("");

    let mounted = true;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";
    fetch(`${apiBase}/api/v1/public/forms/contact`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.timeTrapToken) {
          setTimeTrapToken(data.timeTrapToken);
        }
      })
      .catch(() => {
        // Silent; submit handler handles missing token error cleanly
      });

    return () => {
      mounted = false;
    };
  }, [open, cleanDomain]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = contactValue.trim();
    try {
      await auditUnlockSchema.validate({ contact: val });
    } catch (err: unknown) {
      const msg =
        err instanceof yup.ValidationError
          ? err.message
          : "Please enter a valid email or WhatsApp number.";
      setErrorMsg(msg);
      return;
    }
    setErrorMsg("");
    setSubmitting(true);

    const isEmail = val.includes("@");
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";

    try {
      const res = await fetch(`${apiBase}/api/v1/public/forms/contact/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: `Growth Audit Request (${cleanDomain})`,
          email: isEmail ? val : "whatsapp-lead@nexora.local",
          phone: isEmail ? undefined : val,
          consentGiven: true,
          consentWordingVersion: "v1.2-web",
          customFields: {
            websiteUrl: cleanDomain,
            inquiryType: "instant_audit",
            source: "hero_instant_audit",
            message: `Requested custom growth audit for ${cleanDomain}.`,
          },
          timeTrapToken: timeTrapToken || undefined,
        }),
      });

      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        const errMessage =
          data?.error || "Unable to submit audit request right now. Please try again.";
        setErrorMsg(errMessage);
        toast.error(errMessage);
        return;
      }

      setUnlocked(true);
      toast.success(`Growth audit request received for ${cleanDomain}!`);
    } catch {
      const netErr = "Network error while submitting your request. Please try again.";
      setErrorMsg(netErr);
      toast.error(netErr);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instant-audit-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
                Instant Growth Diagnostic
              </span>
              <h3
                id="instant-audit-title"
                className="font-heading text-sm sm:text-base font-bold text-slate-950 truncate"
              >
                {cleanDomain}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close audit preview"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="space-y-5">
            {/* Audit Scope Header */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Manual &amp; Technical Audit Scope
                </span>
                <p className="font-heading text-base sm:text-lg font-bold text-slate-950 mt-0.5">
                  Custom Growth Audit for {cleanDomain}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[11px] font-bold shrink-0">
                4 Core Pillars
              </span>
            </div>

            {/* 4-Pillar Audit Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  icon: Gauge,
                  label: "Page Speed & CWV",
                  note: "Mobile LCP, asset weight & render-blocking review",
                },
                {
                  icon: Search,
                  label: "Technical SEO",
                  note: "Indexation, structured data & keyword alignment",
                },
                {
                  icon: Target,
                  label: "Conversion UX",
                  note: "Above-the-fold clarity, forms & funnel drop-offs",
                },
                {
                  icon: Sparkles,
                  label: "Tracking & Attribution",
                  note: "GA4, Meta Pixel & conversion event verification",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200/90 bg-white p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                        {item.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">{item.note}</p>
                  </div>
                );
              })}
            </div>

            {/* Request Audit Form or Submitted State */}
            {!unlocked ? (
              <form
                onSubmit={handleUnlock}
                noValidate
                className="rounded-xl bg-primary/[0.04] border border-primary/20 p-4 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-950">
                      Request Your Custom Growth Audit
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Enter your work email or WhatsApp number and our team will prepare a tailored audit for {cleanDomain}.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={contactValue}
                    onChange={(e) => {
                      setContactValue(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    aria-label="Work email or WhatsApp number"
                    aria-invalid={Boolean(errorMsg)}
                    aria-describedby={errorMsg ? "instant-audit-error" : undefined}
                    placeholder="Work email or WhatsApp"
                    className="flex-1 rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <span>{submitting ? "Sending..." : "Request Audit"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {errorMsg && (
                  <p id="instant-audit-error" role="alert" className="text-[11px] font-medium text-rose-600">
                    {errorMsg}
                  </p>
                )}
              </form>
            ) : (
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-950">
                      Audit Request Received for {cleanDomain}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Our team has received your domain and will follow up with a custom review.
                    </p>
                  </div>
                </div>
                <Link
                  href={`/free-audit?url=${encodeURIComponent(cleanDomain)}`}
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span>Full Audit Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
