import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CmsBlock } from "../../types";

interface VisualBlockFieldsProps {
  block: CmsBlock;
  updateContent: (key: string, value: unknown) => void;
}

const inputCls =
  "w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary";
const labelCls = "block text-[11px] font-bold text-slate-500 mb-1";

export const VisualBlockFields: React.FC<VisualBlockFieldsProps> = ({
  block,
  updateContent,
}) => {
  const c = block.content || {};
  const t = block.type;

  if (t === "RichText") {
    return (
      <div className="space-y-3 bg-slate-50/70 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
        <div>
          <label className={labelCls}>Section Title (Optional)</label>
          <input
            type="text"
            value={(c.title as string) || ""}
            onChange={(e) => updateContent("title", e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Editorial Body (Markdown / Text)</label>
          <textarea
            rows={6}
            value={(c.body as string) || ""}
            onChange={(e) => updateContent("body", e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
    );
  }

  if (t === "Stats") {
    const items = (c.stats as Array<{ label: string; value: string; suffix?: string }>) || [];
    return (
      <div className="space-y-3 bg-slate-50/70 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
        <div>
          <label className={labelCls}>Section Heading (Optional)</label>
          <input
            type="text"
            value={(c.title as string) || ""}
            onChange={(e) => updateContent("title", e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase">KPI Metrics</span>
          <button
            type="button"
            onClick={() => updateContent("stats", [...items, { label: "New Metric", value: "100%" }])}
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Metric
          </button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2 items-center">
            <input
              type="text"
              value={item.value || ""}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, value: e.target.value };
                updateContent("stats", next);
              }}
              placeholder="Value (e.g. 340%)"
              className={`${inputCls} col-span-4`}
            />
            <input
              type="text"
              value={item.label || ""}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, label: e.target.value };
                updateContent("stats", next);
              }}
              placeholder="Label"
              className={`${inputCls} col-span-7`}
            />
            <button
              type="button"
              onClick={() => updateContent("stats", items.filter((_, i) => i !== idx))}
              className="col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (t === "Testimonials") {
    const items = (c.testimonials as Array<{ quote: string; author: string; role: string; company: string; rating?: number }>) || [];
    return (
      <div className="space-y-3 bg-slate-50/70 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Section Title</label>
            <input
              type="text"
              value={(c.sectionTitle as string) || ""}
              onChange={(e) => updateContent("sectionTitle", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Section Subtitle</label>
            <input
              type="text"
              value={(c.sectionSubtitle as string) || ""}
              onChange={(e) => updateContent("sectionSubtitle", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Testimonials ({items.length})</span>
          <button
            type="button"
            onClick={() =>
              updateContent("testimonials", [
                ...items,
                { quote: "", author: "", role: "", company: "", rating: 5 },
              ])
            }
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Testimonial
          </button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
              <button
                type="button"
                onClick={() => updateContent("testimonials", items.filter((_, i) => i !== idx))}
                className="text-rose-500 text-[11px] font-semibold"
              >
                Remove
              </button>
            </div>
            <textarea
              rows={2}
              value={item.quote || ""}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, quote: e.target.value };
                updateContent("testimonials", next);
              }}
              placeholder="Client quote..."
              className={inputCls}
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={item.author || ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, author: e.target.value };
                  updateContent("testimonials", next);
                }}
                placeholder="Author"
                className={inputCls}
              />
              <input
                type="text"
                value={item.role || ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, role: e.target.value };
                  updateContent("testimonials", next);
                }}
                placeholder="Role"
                className={inputCls}
              />
              <input
                type="text"
                value={item.company || ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, company: e.target.value };
                  updateContent("testimonials", next);
                }}
                placeholder="Company"
                className={inputCls}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (t === "ProcessSteps" || t === "BookingEmbed" || t === "ChannelsGrowth" || t === "TechEcosystem" || t === "CaseStudyShowcase" || t === "ProcessTimeline") {
    const titleKey = t === "ProcessSteps" || t === "BookingEmbed" ? "sectionTitle" : "title";
    const subKey =
      t === "ProcessSteps" || t === "BookingEmbed"
        ? "sectionSubtitle"
        : t === "ChannelsGrowth" || t === "TechEcosystem"
          ? "description"
          : "subtitle";

    return (
      <div className="space-y-3 bg-slate-50/70 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
        {(t === "ChannelsGrowth" || t === "TechEcosystem") && (
          <div>
            <label className={labelCls}>Eyebrow Tag</label>
            <input
              type="text"
              value={(c.eyebrow as string) || ""}
              onChange={(e) => updateContent("eyebrow", e.target.value)}
              className={inputCls}
            />
          </div>
        )}
        <div>
          <label className={labelCls}>Title</label>
          <input
            type="text"
            value={(c[titleKey] as string) || ""}
            onChange={(e) => updateContent(titleKey, e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Subtitle / Description</label>
          <textarea
            rows={2}
            value={(c[subKey] as string) || ""}
            onChange={(e) => updateContent(subKey, e.target.value)}
            className={inputCls}
          />
        </div>
        {(t === "ProcessSteps" || t === "BookingEmbed") && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>CTA Button Text</label>
              <input
                type="text"
                value={(c.ctaText as string) || ""}
                onChange={(e) => updateContent("ctaText", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                {t === "BookingEmbed" ? "Calendar Booking URL" : "CTA Link"}
              </label>
              <input
                type="text"
                value={(c[t === "BookingEmbed" ? "bookingUrl" : "ctaLink"] as string) || ""}
                onChange={(e) =>
                  updateContent(t === "BookingEmbed" ? "bookingUrl" : "ctaLink", e.target.value)
                }
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (t === "Industry") {
    const items = (c.industries as Array<{ name: string; slug: string; description: string; metric?: string }>) || [];
    return (
      <div className="space-y-3 bg-slate-50/70 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={labelCls}>Eyebrow</label>
            <input
              type="text"
              value={(c.eyebrow as string) || ""}
              onChange={(e) => updateContent("eyebrow", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Title</label>
            <input
              type="text"
              value={(c.title as string) || ""}
              onChange={(e) => updateContent("title", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Subtitle</label>
            <input
              type="text"
              value={(c.subtitle as string) || ""}
              onChange={(e) => updateContent("subtitle", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Sectors ({items.length})</span>
          <button
            type="button"
            onClick={() =>
              updateContent("industries", [
                ...items,
                { name: "New Sector", slug: "sector", description: "", metric: "" },
              ])
            }
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Sector
          </button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={item.name || ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, name: e.target.value };
                  updateContent("industries", next);
                }}
                placeholder="Sector Name"
                className={`${inputCls} col-span-5`}
              />
              <input
                type="text"
                value={item.slug || ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, slug: e.target.value };
                  updateContent("industries", next);
                }}
                placeholder="slug"
                className={`${inputCls} col-span-3 font-mono`}
              />
              <input
                type="text"
                value={item.metric || ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, metric: e.target.value };
                  updateContent("industries", next);
                }}
                placeholder="Metric (e.g. 3.8x)"
                className={`${inputCls} col-span-3`}
              />
              <button
                type="button"
                onClick={() => updateContent("industries", items.filter((_, i) => i !== idx))}
                className="col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={item.description || ""}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, description: e.target.value };
                updateContent("industries", next);
              }}
              placeholder="Sector description..."
              className={inputCls}
            />
          </div>
        ))}
      </div>
    );
  }

  return null;
};
