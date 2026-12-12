import { describe, it, expect } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { HeroResultsVisual } from "./HeroResultsVisual";
import { InstantAuditModal } from "./InstantAuditModal";
import { KnowledgeBaseSection } from "./KnowledgeBaseSection";

describe("HeroResultsVisual", () => {
  it("returns null when neither imageUrl nor metric fields are provided", () => {
    const html = renderToString(<HeroResultsVisual />);
    expect(html).toBe("");
  });

  it("generates unique SVG gradient IDs across multiple instances and avoids raw hex colors or animate-pulse", () => {
    const html = renderToString(
      <>
        <HeroResultsVisual
          slideIndex={0}
          metricTitle="Pipeline Attribution"
          metricValue="4.2x"
          stat1Label="Qualified Leads"
          stat1Value="+140"
        />
        <HeroResultsVisual
          slideIndex={1}
          metricTitle="Conversion Lift"
          metricValue="38%"
          stat1Label="CAC Reduction"
          stat1Value="-22%"
        />
      </>,
    );

    const gradientIds = Array.from(
      html.matchAll(/<linearGradient[^>]*id="([^"]+)"/g),
    ).map((m) => m[1]);

    // 2 gradients per instance x 2 instances = 4 unique IDs
    expect(gradientIds.length).toBe(4);
    expect(new Set(gradientIds).size).toBe(4);

    // Ensure CSS variables are used in SVG stops/fills instead of raw hex codes
    expect(html).toContain("var(--nexora-primary)");
    expect(html).toContain("var(--nexora-accent)");
    expect(html).not.toMatch(/stop-color="#|fill="#/);
    expect(html).not.toContain("animate-pulse");
    expect(html).not.toContain("text-slate-400");
    expect(html).toContain("text-slate-300");
  });

  it("renders InstantAuditModal and KnowledgeBaseSection without fake metrics, emerald-, or animate-pulse", () => {
    const modalHtml = renderToString(
      <InstantAuditModal open domain="nexora.digital" onClose={() => {}} />,
    );
    expect(modalHtml).toContain("nexora.digital");
    expect(modalHtml).not.toMatch(/emerald-|animate-pulse|amber-/);
    expect(modalHtml).not.toContain("Recoverable");
    expect(modalHtml).not.toContain("/100");

    const kbHtml = renderToString(
      <KnowledgeBaseSection
        posts={[
          {
            id: "p1",
            title: "B2B Attribution Playbook",
            slug: "b2b-attribution-playbook",
            category: "Analytics",
          },
        ]}
      />,
    );
    expect(kbHtml).toContain("B2B Attribution Playbook");
    expect(kbHtml).not.toMatch(/emerald-|animate-pulse/);
    expect(kbHtml).not.toContain("5 min read");
    expect(kbHtml).not.toContain("every Tuesday");
  });
});
