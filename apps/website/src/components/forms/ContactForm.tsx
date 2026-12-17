"use client";

import React, { useState, useEffect, useRef } from "react";
import * as yup from "yup";
import { toast } from "sonner";
import { trackFormSubmit } from "@/lib/tracking";
import {
  Loader2,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Building2,
  Globe,
  Layers,
  Wallet,
  FileText,
  Clock,
  Send,
  ArrowRight,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { captureUtmParameters, getStoredUtmParameters } from "../../lib/utm";

// Yup Validation Schema for Website Contact / Lead Form
export const contactFormSchema = yup.object().shape({
  fullName: yup
    .string()
    .trim()
    .required("Full name is required.")
    .min(2, "Full name must be at least 2 characters."),
  email: yup
    .string()
    .trim()
    .email("Please provide a valid work email address.")
    .required("Email address is required."),
  phone: yup.string().trim().optional(),
  consentGiven: yup
    .boolean()
    .oneOf([true], "Please accept the privacy consent to submit your inquiry."),
});

interface ContactFormProps {
  initialRegion?: string;
  inquiryType?: string;
  defaultService?: string;
  heading?: string;
  subheading?: string;
  ctaText?: string;
  websiteUrlField?: boolean;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  initialRegion = "in",
  inquiryType = "general_inquiry",
  defaultService,
  heading = "Request a Consultation",
  subheading = "Tell us about your digital growth goals and our team will follow up with next steps.",
  ctaText = "Submit Inquiry",
  websiteUrlField = false,
}) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [service, setService] = useState(defaultService || "Search Engine Optimization (SEO)");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [timeTrapToken, setTimeTrapToken] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "",
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasErrorShake, setHasErrorShake] = useState(false);

  const apiUrl =
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5201";

  useEffect(() => {
    // Capture UTM on mount if URL parameters exist
    captureUtmParameters();

    if (!apiUrl) return;

    let isMounted = true;
    fetch(`${apiUrl}/api/v1/public/forms/contact`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.timeTrapToken) {
          setTimeTrapToken(data.timeTrapToken);
        }
      })
      .catch(() => {
        // Handled silently; validation will prompt if token is missing
      });

    return () => {
      isMounted = false;
    };
  }, [apiUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitSuccess(null);
    setReferenceNumber(null);

    // Yup validation
    try {
      await contactFormSchema.validate(
        { fullName, email, phone, consentGiven },
        { abortEarly: false },
      );
    } catch (err: unknown) {
      if (err instanceof yup.ValidationError) {
        const errorMsg = err.errors[0] || "Please check your form inputs.";
        setErrorMessage(errorMsg);
        setHasErrorShake(true);
        setTimeout(() => setHasErrorShake(false), 500);
        return;
      }
    }

    if (!apiUrl) {
      const errorMsg = "API configuration error: NEXT_PUBLIC_API_URL is not set.";
      setErrorMessage(errorMsg);
      return;
    }

    setIsSubmitting(true);

    try {
      const utm = getStoredUtmParameters();

      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        company: company.trim() || undefined,
        region: (initialRegion || "in").toLowerCase(),
        customFields: {
          inquiryType: inquiryType || "general_inquiry",
          service: service || "General Growth Inquiry",
          budget: budget || "Not Specified",
          ...(websiteUrl.trim() ? { websiteUrl: websiteUrl.trim() } : {}),
          ...(message.trim() ? { message: message.trim() } : {}),
          ...(utm.landingPageUrl ? { landingPageUrl: utm.landingPageUrl } : {}),
          ...(utm.gclid ? { gclid: utm.gclid } : {}),
          ...(utm.fbclid ? { fbclid: utm.fbclid } : {}),
        },
        utmSource: utm.utmSource || undefined,
        utmMedium: utm.utmMedium || undefined,
        utmCampaign: utm.utmCampaign || undefined,
        utmTerm: utm.utmTerm || undefined,
        utmContent: utm.utmContent || undefined,
        referrerUrl: utm.referrerUrl || undefined,
        consentGiven,
        consentWordingVersion: "v1.2-web",
        honeypot: honeypot || undefined,
        timeTrapToken: timeTrapToken || undefined,
        idempotencyKey: idempotencyKeyRef.current || undefined,
      };

      const res = await fetch(
        `${apiUrl}/api/v1/public/forms/contact/submissions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(idempotencyKeyRef.current
              ? { "X-Idempotency-Key": idempotencyKeyRef.current }
              : {}),
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || "Failed to submit inquiry. Please try again.",
        );
      }

      const successMsg =
        data.message ||
        "Thank you! Your inquiry has been submitted successfully.";
      setSubmitSuccess(successMsg);
      toast.success(
        data.referenceNumber
          ? `Inquiry received! Reference #${data.referenceNumber}`
          : "Inquiry received! Our team will respond within 24 hours.",
      );
      trackFormSubmit("contact_form", data.referenceNumber);
      if (data.referenceNumber) {
        setReferenceNumber(data.referenceNumber);
      }
      setFullName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setMessage("");
      setBudget("");
      setConsentGiven(false);
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMessage(
        e.message || "Something went wrong. Please check your connection.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full rounded-2xl sm:rounded-3xl border border-slate-200/85 bg-white p-6 sm:p-8 lg:p-9 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] relative overflow-hidden">
      {/* Subtle Top Theme Accent Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-primary-hover via-primary to-accent"
      />

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3 pt-1">
        <div>
          <h2 className="font-heading text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-950">
            {heading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
            {subheading}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[11px] font-bold shrink-0">
          <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>Typical Reply: &lt; 2 Hours</span>
        </span>
      </div>

      {submitSuccess ? (
        <div className="rounded-2xl bg-primary/10 border border-primary/25 p-6 text-center space-y-3">
          <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-950">
            Inquiry Received
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            {submitSuccess}
          </p>
          {referenceNumber && (
            <p className="text-xs font-mono bg-white border border-primary/20 text-primary px-3 py-1 rounded-md inline-block">
              Reference: {referenceNumber}
            </p>
          )}
          <div>
            <button
              type="button"
              onClick={() => setSubmitSuccess(null)}
              className="mt-2 text-xs font-semibold text-primary underline cursor-pointer"
            >
              Submit another inquiry
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className={`space-y-4 ${
            hasErrorShake ? "animate-shake motion-reduce:animate-none" : ""
          }`}
        >
          {errorMessage && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {errorMessage}
            </div>
          )}

          {/* Hidden honeypot field for bot detection */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="honeypot_check"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Work Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Phone Number (with Country Code)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Company / Organization
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Your company name"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                />
              </div>
            </div>
          </div>

          {websiteUrlField && (
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Website / Brand URL *
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="url"
                  required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yourbrand.com"
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                />
              </div>
            </div>
          )}

          {/* Marketing Agency Specific Qualification Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Service Required *
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                >
                  <option value="Search Engine Optimization (SEO)">Search Engine Optimization (SEO)</option>
                  <option value="Paid Media (Google & Meta PPC)">Paid Media (Google &amp; Meta PPC)</option>
                  <option value="Corporate Web & App Development">Corporate Web &amp; App Development</option>
                  <option value="AI Automation & Chatbots">AI Automation &amp; Chatbots</option>
                  <option value="Conversion Optimization (CRO)">Conversion Optimization (CRO)</option>
                  <option value="Social Media & Brand Marketing">Social Media &amp; Brand Marketing</option>
                  <option value="Full Retainer / Omnichannel Growth">Full Retainer / Omnichannel Growth</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Estimated Monthly Budget
              </label>
              <div className="relative">
                <Wallet className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
                >
                  <option value="">Select Monthly Budget</option>
                  <option value="< $2,500">&lt; $2,500 / month</option>
                  <option value="$2,500 - $5,000">$2,500 – $5,000 / month</option>
                  <option value="$5,000 - $15,000">$5,000 – $15,000 / month</option>
                  <option value="$15,000+ (Enterprise)">$15,000+ / month (Enterprise Retainer)</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1.5">
              Project Details or Marketing Goals
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your target audience, current ad spend, key KPIs, or tech stack requirements..."
                className="w-full rounded-xl border border-slate-200/90 bg-slate-50/40 focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition"
              />
            </div>
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input
              type="checkbox"
              id="consent"
              required
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label
              htmlFor="consent"
              className="text-xs text-slate-600 leading-relaxed"
            >
              I consent to Nexora processing my contact details to evaluate our
              business inquiry and contact me regarding enterprise growth solutions.
            </label>
          </div>

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-primary py-3.5 px-6 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 hover:bg-primary-hover active:scale-[0.99] transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 group"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{ctaText}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-between gap-3 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>100% Confidential</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>NDA Available</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>Zero Spam Guarantee</span>
              </span>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
