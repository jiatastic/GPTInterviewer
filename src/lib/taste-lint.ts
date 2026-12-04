import { ResumeData, TasteIssue, TasteReport } from "@/types/resume";

const AI_CLICHES = [
  "spearheaded",
  "leveraged",
  "synergy",
  "synergistic",
  "passionate",
  "results-driven",
  "detail-oriented",
  "cutting-edge",
  "utilized",
  "orchestrated",
  "revolutionized",
  "transformative",
  "game-changing",
  "dynamic",
  "fast-paced",
  "rockstar",
  "guru",
  "ninja",
  "thought leader",
  "proven track record",
  "go-getter",
  "fostered",
  "delved",
  "tapestry",
  "elevated",
  "holistic",
  "seamless",
  "seamlessly",
  "robust",
];

const WEAK_OPENERS = [
  /^responsible for\b/i,
  /^helped (with|to)?\b/i,
  /^worked on\b/i,
  /^assisted (with|in)?\b/i,
  /^duties included\b/i,
  /^tasked with\b/i,
  /^participated in\b/i,
  /^involved in\b/i,
];

const METRIC_REGEX =
  /(\d+(\.\d+)?\s*(%|x|k|m|b|ms|us|s|sec|min|hr|hrs|hours|days|weeks|months|years|yr|gb|tb|kb|\+)|(\$|€|£)\s*\d+|\b\d{2,}\b)/i;

export function runTasteLint(resume: ResumeData, showSummary: boolean): TasteReport {
  const issues: TasteIssue[] = [];
  let totalBullets = 0;
  let bulletsWithMetrics = 0;
  let clicheCount = 0;

  if (showSummary && resume.basics.summary.trim()) {
    const summary = resume.basics.summary.trim();
    if (summary.length > 260) {
      issues.push({
        id: "summary_len",
        severity: "medium",
        category: "length",
        location: "Summary",
        message: `Summary is ${summary.length} characters. Keep it under 240 characters (2 crisp lines max) or hide it altogether.`,
      });
    }
    const found = findCliches(summary);
    if (found.length > 0) {
      clicheCount += found.length;
      issues.push({
        id: "summary_cliche",
        severity: "high",
        category: "cliche",
        location: "Summary",
        message: `AI cliché detected: "${found.join('", "')}". Replace with concrete domain + scope.`,
        excerpt: summary,
      });
    }
  }

  const checkBullets = (
    section: "experience" | "projects",
    itemId: string,
    label: string,
    bullets: string[]
  ) => {
    const nonEmpty = bullets.map((b, i) => ({ text: b.trim(), index: i })).filter((b) => b.text);

    if (section === "experience" && nonEmpty.length > 5) {
      issues.push({
        id: `too_many_${itemId}`,
        severity: "medium",
        category: "structure",
        location: label,
        message: `${nonEmpty.length} bullets under one role dilutes attention. Cut to the 3–4 highest-leverage outcomes.`,
      });
    }

    for (const { text, index } of nonEmpty) {
      totalBullets += 1;
      const hasMetric = METRIC_REGEX.test(text);
      if (hasMetric) bulletsWithMetrics += 1;

      const foundCliches = findCliches(text);
      if (foundCliches.length > 0) {
        clicheCount += foundCliches.length;
        issues.push({
          id: `cliche_${itemId}_${index}`,
          severity: "high",
          category: "cliche",
          location: `${label} · Bullet ${index + 1}`,
          message: `Remove buzzword "${foundCliches[0]}". Use a plain verb (built, cut, shipped, led, redesigned).`,
          excerpt: text,
          target: { section, itemId, bulletIndex: index },
        });
      }

      const weakOpener = WEAK_OPENERS.find((pattern) => pattern.test(text));
      if (weakOpener) {
        issues.push({
          id: `opener_${itemId}_${index}`,
          severity: "high",
          category: "opener",
          location: `${label} · Bullet ${index + 1}`,
          message: `Weak passive opener. Start directly with what you shipped, changed, or owned.`,
          excerpt: text,
          target: { section, itemId, bulletIndex: index },
        });
      }

      if (text.length > 195) {
        issues.push({
          id: `len_${itemId}_${index}`,
          severity: "medium",
          category: "length",
          location: `${label} · Bullet ${index + 1}`,
          message: `Bullet is ${text.length} chars (likely wraps onto 3+ lines). Trim to under 180 chars for a 6-second scan.`,
          excerpt: text,
          target: { section, itemId, bulletIndex: index },
        });
      }

      if (!hasMetric && text.length > 25 && section === "experience") {
        issues.push({
          id: `metric_${itemId}_${index}`,
          severity: "low",
          category: "metrics",
          location: `${label} · Bullet ${index + 1}`,
          message: `No concrete number or scale. Ask the Interviewer to pull out latency, revenue, users, or team size.`,
          excerpt: text,
          target: { section, itemId, bulletIndex: index },
        });
      }
    }
  };

  for (const exp of resume.experience) {
    const label = exp.company || exp.role || "Experience";
    checkBullets("experience", exp.id, label, exp.bullets);
  }

  for (const proj of resume.projects) {
    const label = proj.name || "Project";
    checkBullets("projects", proj.id, label, proj.bullets);
  }

  const metricsRatio = totalBullets > 0 ? Math.round((bulletsWithMetrics / totalBullets) * 100) : 0;

  let score = 100;
  for (const issue of issues) {
    if (issue.severity === "high") score -= 10;
    else if (issue.severity === "medium") score -= 5;
    else score -= 2;
  }
  if (totalBullets > 0 && metricsRatio < 50) {
    score -= 8;
  }
  score = Math.max(25, Math.min(100, score));

  const severityOrder = { high: 0, medium: 1, low: 2 };
  issues.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return {
    score,
    metricsRatio,
    totalBullets,
    clicheCount,
    issues,
  };
}

function findCliches(text: string): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];
  for (const phrase of AI_CLICHES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(lower)) {
      hits.push(phrase);
    }
  }
  return hits;
}
