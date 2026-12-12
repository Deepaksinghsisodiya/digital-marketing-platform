#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const srcRoot = join(root, "src");
const isStrict = process.env.NODE_ENV === "production" || process.env.CI === "true";

const forbidden = [
  { label: "TODO_REAL_VALUE", pattern: /TODO_REAL_VALUE/ },
  { label: "Sample content", pattern: /Sample content/i },
  { label: "Lorem ipsum", pattern: /Lorem ipsum/i },
  { label: "localhost:3000", pattern: /localhost:3000/i },
  { label: "example.com", pattern: /example\.com/i },
];

const allowedLine = (line, filePath) => {
  const normalized = filePath.replaceAll("\\", "/");
  if (normalized.endsWith("src/lib/site-url.ts") && line.includes("DEV_FALLBACK_URL")) return true;
  if (normalized.endsWith("src/components/blocks/BookingEmbed.tsx") && line.includes("example.com")) return true;
  if (line.includes(".replace(/^Sample content") || line.includes('includes("example.com")')) return true;
  return false;
};

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (entry === "node_modules" || entry === ".next") continue;
      walk(full);
    } else if (/\.(tsx?|jsx?|mjs|json|mdx?)$/.test(entry)) {
      files.push(full);
    }
  }
};

if (statSafe(srcRoot)) {
  walk(srcRoot);
}

function statSafe(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

const findings = [];
for (const file of files) {
  const content = readFileSync(file, "utf8");
  content.split(/\r?\n/).forEach((line, index) => {
    for (const rule of forbidden) {
      if (rule.pattern.test(line) && !allowedLine(line, file)) {
        findings.push({
          file: relative(root, file),
          line: index + 1,
          rule: rule.label,
          text: line.trim().slice(0, 160),
        });
      }
    }
  });
}

if (isStrict) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!siteUrl) {
    findings.push({
      file: "environment",
      line: 0,
      rule: "NEXT_PUBLIC_SITE_URL",
      text: "NEXT_PUBLIC_SITE_URL is required for production builds.",
    });
  } else if (/localhost|127\.0\.0\.1/i.test(siteUrl)) {
    findings.push({
      file: "environment",
      line: 0,
      rule: "NEXT_PUBLIC_SITE_URL",
      text: "NEXT_PUBLIC_SITE_URL must not contain localhost in production.",
    });
  }
}

if (findings.length > 0) {
  const prefix = isStrict ? "ERROR" : "WARNING";
  console.error(`[${prefix}] Found ${findings.length} placeholder/localhost issue(s):`);
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} [${finding.rule}] ${finding.text}`);
  }
  if (isStrict) process.exit(1);
} else {
  console.log("Placeholder check passed: no unfilled content or localhost values found.");
}
