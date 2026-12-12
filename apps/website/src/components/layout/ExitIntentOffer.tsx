"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as yup from "yup";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, MessageSquare, ShieldCheck, Sparkles, X } from "lucide-react";

const exitOfferSchema = yup.object().shape({
  contact: yup
    .string()
    .trim()
    .required("Please enter your work email or WhatsApp number.")
    .test("email-or-phone", "Enter a valid email or phone number.", (val) => {
      if (!val) return false;
      const v = val.trim();
      if (v.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      return /^[+\d\s()-]{8,20}$/.test(v);
    }),
});

interface ExitIntentOfferProps {
  supportPhone?: string;
  companyName?: string;
}

const DISMISS_KEY = "nexora_exit_offer_dismissed";
const SUPPRESSED_PATHS = ["/contact", "/book-a-call", "/free-audit", "/thank-you"];

export const ExitIntentOffer: React.FC<ExitIntentOfferProps> = ({
  supportPhone,
  companyName = "Nexora",
}) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [contactInput, setContactInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [timeTrapToken, setTimeTrapToken] = useState<string | null>(null);

  const digitsOnly = (supportPhone || "").replace(/[^0-9]/g, "");
  const hasPhone = digitsOnly.length >= 8;
  const waHref = hasPhone
    ? `https://wa.me/${digitsOnly}?text=${encodeURIComponent(
        `Hi ${companyName}, I'd like the Free 15-Min Ad & Funnel Audit.`
      )}`
    : "/free-audit";

  useEffect(() => {
    if (!pathname || SUPPRESSED_PATHS.some((p) => pathname.startsWith(p))) {
      return;
    }
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // ignore storage errors
    }

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      setOpen(true);
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 4) {
        trigger();
      }
    };

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable > 400 && window.scrollY / scrollable >= 0.62) {
        trigger();
      }
    };

    const timer = setTimeout(() => {
      document.addEventListener("mouseleave", handleMouseLeave);
      window.addEventListener("scroll", handleScroll, { passive: true });
    }, 6000);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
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
        // Silent; submit handler handles error state
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      mounted = false;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleDismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = contactInput.trim();
    try {
      await exitOfferSchema.validate({ contact: val });
    } catch (err: unknown) {
      const msg =
        err instanceof yup.ValidationError
          ? err.message
          : "Enter a valid email or WhatsApp number.";
      setSubmitError(msg);
      toast.error(msg);
      return;
    }

    setSubmitError("");
    setSubmitting(true);
    const isEmail = val.includes("@");
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";

    try {
      const res = await fetch(`${apiBase}/api/v1/public/forms/contact/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Exit-Intent Audit Request",
          email: isEmail ? val : "whatsapp-lead@nexora.local",
          phone: isEmail ? undefined : val,
          consentGiven: true,
          consentWordingVersion: "v1.2-web",
          customFields: {
            inquiryType: "exit_intent_offer",
            source: "exit_intent_offer",
            landingPageUrl: pathname || "/",
            message: `Requested Free Ad & Funnel Audit from page: ${pathname || "/"}`,
          },
          timeTrapToken: timeTrapToken || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        const errMessage =
          data?.error || "Unable to submit your request right now. Please try again.";
        setSubmitError(errMessage);
        toast.error(errMessage);
        return;
      }

      setSubmitted(true);
      toast.success("Free Audit request received!");
      try {
        sessionStorage.setItem(DISMISS_KEY, "1");
      } catch {
        // ignore
      }
    } catch {
      const netErr = "Network error while submitting your request. Please try again.";
      setSubmitError(netErr);
      toast.error(netErr);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <aside
      aria-label="Free Ad & Funnel Audit Offer"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-24 z-40 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/15 p-5 space-y-3.5 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3 h-3" />
            Free Growth Audit
          </span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss offer"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!submitted ? (
        <>
          <div className="space-y-1">
            <h4 className="font-heading text-sm sm:text-base font-bold text-slate-950 leading-snug">
              Want us to spot your biggest funnel &amp; ad leaks?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              No sales pitch — get a 5-min custom Loom teardown with quick-win fixes.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-2">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={contactInput}
                onChange={(e) => {
                  setContactInput(e.target.value);
                  if (submitError) setSubmitError("");
                }}
                aria-label="Work email or WhatsApp number"
                aria-invalid={Boolean(submitError)}
                aria-describedby={submitError ? "exit-offer-error" : undefined}
                placeholder="Work email or WhatsApp"
                className="flex-1 min-w-0 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span>{submitting ? "..." : "Send"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {submitError && (
              <p id="exit-offer-error" role="alert" className="text-[11px] font-medium text-rose-600">
                {submitError}
              </p>
            )}
          </form>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              100% Free &bull; Zero Obligation
            </span>
            {hasPhone ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-primary hover:underline rounded focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                <MessageSquare className="w-3 h-3" />
                WhatsApp Instead
              </a>
            ) : (
              <Link
                href="/free-audit"
                onClick={handleDismiss}
                className="inline-flex items-center gap-1 font-bold text-primary hover:underline rounded focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                Full Audit Form
              </Link>
            )}
          </div>
        </>
      ) : (
        <div className="py-2 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-bold text-slate-950">
              Audit Request Received!
            </p>
            <p className="text-xs text-slate-600">
              Our growth strategist will review your request and follow up with your teardown.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};
