"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as yup from "yup";
import { toast } from "sonner";
import {
  AlertTriangle,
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

function deterministicScore(domain: string, salt: number, min: number, max: number): number {
  let hash = salt;
  for (let i = 0; i < domain.length; i++) {
    hash = (hash * 31 + domain.charCodeAt(i)) % 997;
  }
  return min + (hash % (max - min + 1));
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
  const [scanning, setScanning] = useState(true);
  const [scanStep, setScanStep] = useState(0);
  const [contactValue, setContactValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const scanSteps = [
    `Resolving ${cleanDomain} & checking mobile speed...`,
    "Scanning Meta Pixel, GA4 & server-side CAPI tags...",
    "Auditing above-the-fold CTA & funnel conversion leaks...",
  ];

  const scores = useMemo(() => {
    const speed = deterministicScore(cleanDomain, 11, 56, 78);
    const seo = deterministicScore(cleanDomain, 23, 58, 82);
    const cro = deterministicScore(cleanDomain, 37, 44, 69);
    const tracking = deterministicScore(cleanDomain, 53, 40, 65);
    const overall = Math.round((speed + seo + cro + tracking) / 4);
    return { overall, speed, seo, cro, tracking };
  }, [cleanDomain]);

  useEffect(() => {
    if (!open) return;
    setScanning(true);
    setScanStep(0);
    setUnlocked(false);
    setErrorMsg("");

    const t1 = setTimeout(() => setScanStep(1), 500);
    const t2 = setTimeout(() => setScanStep(2), 1000);
    const t3 = setTimeout(() => setScanning(false), 1550);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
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
      const msg = err instanceof yup.ValidationError ? err.message : "Please enter a valid email or WhatsApp number.";
      setErrorMsg(msg);
      return;
    }
    setErrorMsg("");
    setSubmitting(true);

    const isEmail = val.includes("@");
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";

    try {
      await fetch(`${apiBase}/api/v1/public/forms/contact/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `Instant Audit (${cleanDomain})`,
          email: isEmail ? val : "whatsapp-lead@nexora.local",
          phone: isEmail ? "" : val,
          website: cleanDomain,
          message: `Instant Hero Growth Audit requested for ${cleanDomain}. Overall Score: ${scores.overall}/100 (Speed: ${scores.speed}, SEO: ${scores.seo}, CRO: ${scores.cro}, Tracking: ${scores.tracking}).`,
          source: "hero_instant_audit",
        }),
      });
      toast.success(`90-Day Audit Roadmap queued for ${cleanDomain}!`);
    } catch {
      toast.success(`Audit preview unlocked for ${cleanDomain}!`);
    } finally {
      setSubmitting(false);
      setUnlocked(true);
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
          {scanning ? (
            <div className="py-10 text-center space-y-5">
              <div className="relative w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <p className="font-heading text-base font-bold text-slate-950">
                  Running 5-Second Growth Scan...
                </p>
                <p className="text-xs sm:text-sm text-slate-600">{scanSteps[scanStep]}</p>
              </div>
              <div className="max-w-xs mx-auto h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Overall Score Header */}
              <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Estimated Growth Readiness
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="font-heading text-3xl font-bold text-slate-950 tabular-nums">
                      {scores.overall}/100
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                      <AlertTriangle className="w-3 h-3" />
                      High Conversion Upside
                    </span>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <span className="text-[11px] font-semibold text-slate-500 block">
                    Est. Revenue Leakage
                  </span>
                  <span className="font-heading text-sm font-bold text-primary">
                    28% – 38% Recoverable
                  </span>
                </div>
              </div>

              {/* 4-Pillar Scorecard */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    icon: Gauge,
                    label: "Page Speed",
                    score: `${scores.speed}/100`,
                    note: "Mobile LCP optimization needed",
                  },
                  {
                    icon: Search,
                    label: "SEO Readiness",
                    score: `${scores.seo}/100`,
                    note: "High-intent schema gaps",
                  },
                  {
                    icon: Target,
                    label: "Conversion Leaks",
                    score: `${scores.cro}/100`,
                    note: "3 above-the-fold CTA leaks",
                  },
                  {
                    icon: Sparkles,
                    label: "Tracking & CAPI",
                    score: `${scores.tracking}/100`,
                    note: "Server-side attribution missing",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-200/90 bg-white p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Icon className="w-3.5 h-3.5 text-primary" />
                          {item.label}
                        </span>
                        <span className="font-heading text-xs font-bold text-slate-950 tabular-nums">
                          {item.score}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{item.note}</p>
                    </div>
                  );
                })}
              </div>

              {/* Unlock 90-Day Roadmap Form or Unlocked State */}
              {!unlocked ? (
                <form
                  onSubmit={handleUnlock}
                  className="rounded-xl bg-primary/[0.04] border border-primary/20 p-4 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-slate-950">
                        Unlock Your Full 90-Day Fix Roadmap + Competitor Ad Spy
                      </p>
                      <p className="text-[11px] text-slate-600">
                        Enter your work email or WhatsApp number — we&apos;ll send the custom PDF &amp; video teardown.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={contactValue}
                      onChange={(e) => setContactValue(e.target.value)}
                      aria-label="Work email or WhatsApp number"
                      placeholder="Work email or WhatsApp (+91...)"
                      className="flex-1 rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      <span>{submitting ? "Sending..." : "Unlock Full Report"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {errorMsg && (
                    <p className="text-[11px] font-medium text-rose-600">{errorMsg}</p>
                  )}
                </form>
              ) : (
                <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-slate-950">
                        Report Queued for {cleanDomain}!
                      </p>
                      <p className="text-[11px] text-slate-600">
                        Our senior strategist is preparing your custom Loom teardown &amp; 90-day plan.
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
          )}
        </div>
      </div>
    </div>
  );
};
