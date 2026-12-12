/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import * as yup from "yup";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Mail, Sparkles } from "lucide-react";

const briefEmailSchema = yup.object().shape({
  email: yup.string().trim().required("Work email is required.").email("Enter a valid email address."),
});

export interface KnowledgePostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  category?: string;
  tags?: string;
  authorName?: string;
  publishedAtUtc?: string;
  coverImageUrl?: string;
}

const FALLBACK_IMAGES = [
  "/images/blog/growth-playbook.jpg",
  "/images/hero/paid-ads-studio.jpg",
  "/images/hero/seo-engineering.jpg",
];

function getInitials(author: string): string {
  return author
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export const KnowledgeBaseSection: React.FC<{
  posts: KnowledgePostSummary[];
  showWeeklyBrief?: boolean;
}> = ({ posts, showWeeklyBrief = true }) => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");
  const [timeTrapToken, setTimeTrapToken] = useState<string | null>(null);

  useEffect(() => {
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
        // Silent; submit handler handles missing token/network errors
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!posts || posts.length === 0) return null;

  const leadPost = posts[0]!;
  const sidePosts = posts.slice(1, 3);
  const leadCover = leadPost.coverImageUrl || FALLBACK_IMAGES[0]!;
  const leadAuthor = leadPost.authorName || "Nexora Growth Team";

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = email.trim();
    try {
      await briefEmailSchema.validate({ email: val });
    } catch (err: unknown) {
      const msg = err instanceof yup.ValidationError ? err.message : "Enter a valid email address.";
      setSubscribeError(msg);
      toast.error(msg);
      return;
    }
    setSubscribeError("");
    setSubmitting(true);
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5201";
    try {
      const res = await fetch(`${apiBase}/api/v1/public/forms/contact/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Growth Brief Subscriber",
          email: val,
          consentGiven: true,
          consentWordingVersion: "v1.0-newsletter",
          customFields: {
            inquiryType: "knowledge_base_newsletter",
            source: "knowledge_base_newsletter",
            message: "Subscribed to Growth Brief from Knowledge Base.",
          },
          timeTrapToken: timeTrapToken || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        const errMessage = data?.error || "Unable to subscribe right now. Please try again.";
        setSubscribeError(errMessage);
        toast.error(errMessage);
        return;
      }
      setSubscribed(true);
      setEmail("");
      toast.success("Subscribed to the Growth Brief!");
    } catch {
      const netErr = "Network error while subscribing. Please try again.";
      setSubscribeError(netErr);
      toast.error(netErr);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-slate-50/70 border-t border-slate-200/80 w-full relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>Strategic Knowledge Base</span>
            </span>
            <h2 className="font-heading text-2xl xs:text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight leading-tight">
              Latest Insights &amp; Market Intelligence
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-slate-600 max-w-xl font-normal leading-relaxed">
              Actionable analysis on customer acquisition, conversion optimization, and predictable pipeline growth.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 hover:text-primary bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-primary/40 px-4 sm:px-5 py-2.5 rounded-xl shadow-2xs transition-all group shrink-0 self-start sm:self-auto"
          >
            <span>Explore all articles</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Option 1: Featured Lead Article (7 cols) + Compact Stack & Newsletter (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Featured Lead Playbook */}
          <article className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 hover:border-primary/40 shadow-xs hover:shadow-xl hover:shadow-primary/[0.05] transition-all duration-300 overflow-hidden flex flex-col justify-between group">
            <Link
              href={`/blog/${leadPost.slug}`}
              className="relative aspect-16/9 w-full overflow-hidden bg-slate-100 block"
            >
              <img
                src={leadCover}
                alt={leadPost.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </Link>

            <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold text-[11px]">
                    {leadPost.category || "Featured Playbook"}
                  </span>
                </div>

                <h3 className="font-heading text-lg sm:text-xl lg:text-2xl font-bold text-slate-950 group-hover:text-primary transition-colors leading-snug line-clamp-2">
                  <Link href={`/blog/${leadPost.slug}`}>{leadPost.title}</Link>
                </h3>

                {leadPost.excerpt && (
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {leadPost.excerpt}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-[10px] shrink-0">
                    {getInitials(leadAuthor)}
                  </div>
                  <span className="font-medium text-slate-700">{leadAuthor}</span>
                </div>
                <Link
                  href={`/blog/${leadPost.slug}`}
                  className="inline-flex items-center gap-1 font-bold text-primary group-hover:translate-x-0.5 transition-transform"
                >
                  <span>Read Full Playbook</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </article>

          {/* Right: Compact 2-Row Stack + Weekly Growth Brief Lead Strip */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-5">
            {sidePosts.map((post, idx) => {
              const cover =
                post.coverImageUrl || FALLBACK_IMAGES[(idx + 1) % FALLBACK_IMAGES.length]!;
              return (
                <article
                  key={post.id}
                  className="rounded-2xl bg-white border border-slate-200/90 hover:border-primary/40 p-4 shadow-xs hover:shadow-lg hover:shadow-primary/[0.05] transition-all duration-300 flex items-center gap-4 group"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="w-24 h-24 sm:w-28 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 block"
                  >
                    <img
                      src={cover}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </Link>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-bold text-primary truncate">
                        {post.category || "Growth Strategy"}
                      </span>
                    </div>

                    <h3 className="font-heading text-sm sm:text-base font-bold text-slate-950 group-hover:text-primary transition-colors leading-snug line-clamp-2">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 group-hover:text-primary transition-colors pt-0.5"
                    >
                      <span>Read Analysis</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </article>
              );
            })}

            {/* Mini Weekly Growth Brief Lead Magnet */}
            {showWeeklyBrief && (
              <div
                className={`rounded-2xl bg-white border border-primary/25 p-5 shadow-xs space-y-3 ${
                  sidePosts.length > 0 ? "mt-auto" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-heading text-sm font-bold text-slate-950 leading-tight">
                      Growth Brief
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Get our latest growth playbooks and campaign insights in your inbox.
                    </p>
                  </div>
                </div>

                {!subscribed ? (
                  <form onSubmit={handleSubscribe} noValidate className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (subscribeError) setSubscribeError("");
                        }}
                        placeholder="Enter your work email"
                        aria-label="Work email for Growth Brief"
                        aria-invalid={Boolean(subscribeError)}
                        aria-describedby={subscribeError ? "kb-brief-error" : undefined}
                        className="flex-1 min-w-0 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                      >
                        <span>{submitting ? "..." : "Subscribe"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {subscribeError && (
                      <p id="kb-brief-error" role="alert" className="text-[11px] font-medium text-rose-600">
                        {subscribeError}
                      </p>
                    )}
                  </form>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 px-3 py-2 text-xs font-semibold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>Subscribed! Watch your inbox for our next growth brief.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
