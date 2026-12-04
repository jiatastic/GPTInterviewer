import { ResumeData, ResumeDesign } from "@/types/resume";

export interface AtsCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export interface AtsTokenBlock {
  tag: "HEADER" | "CONTACT" | "EDUCATION" | "SUMMARY" | "EXPERIENCE" | "PROJECTS" | "SKILLS";
  lines: string[];
}

export interface AtsXrayResult {
  score: number;
  checks: AtsCheck[];
  blocks: AtsTokenBlock[];
  detectedKeywords: string[];
  rawText: string;
}

export function buildAtsXray(resume: ResumeData, design: ResumeDesign): AtsXrayResult {
  const blocks: AtsTokenBlock[] = [];
  const { basics } = resume;

  const headerLines = [basics.fullName, basics.headline].filter(Boolean);
  if (headerLines.length > 0) {
    blocks.push({ tag: "HEADER", lines: headerLines });
  }

  const contactLines = [
    basics.email && `Email: ${basics.email}`,
    basics.phone && `Phone: ${basics.phone}`,
    basics.location && `Location: ${basics.location}`,
    basics.linkedin && `LinkedIn: ${basics.linkedin}`,
    basics.github && `GitHub: ${basics.github}`,
    basics.website && `Website: ${basics.website}`,
  ].filter(Boolean) as string[];
  if (contactLines.length > 0) {
    blocks.push({ tag: "CONTACT", lines: contactLines });
  }

  if (design.template === "craft" && resume.education.length > 0) {
    blocks.push({
      tag: "EDUCATION",
      lines: resume.education.map((edu) =>
        [
          edu.degree,
          edu.school,
          [edu.startDate, edu.endDate].filter(Boolean).join(" - "),
          edu.details,
        ]
          .filter(Boolean)
          .join(" | ")
      ),
    });
  }

  if (design.showSummary && basics.summary.trim()) {
    blocks.push({ tag: "SUMMARY", lines: [basics.summary.trim()] });
  }

  if (resume.experience.length > 0) {
    const expLines: string[] = [];
    for (const exp of resume.experience) {
      const companyText = exp.companyNote
        ? `${exp.company} (${exp.companyNote})`
        : exp.company;
      expLines.push(
        [
          exp.role,
          companyText,
          exp.location,
          [exp.startDate, exp.endDate].filter(Boolean).join(" - "),
        ]
          .filter(Boolean)
          .join(" | ")
      );
      if (exp.stack?.trim()) {
        expLines.push(`Stack: ${exp.stack.trim()}`);
      }
      for (const b of exp.bullets.filter(Boolean)) {
        expLines.push(`- ${b}`);
      }
    }
    blocks.push({ tag: "EXPERIENCE", lines: expLines });
  }

  if (resume.projects.length > 0) {
    const projLines: string[] = [];
    for (const proj of resume.projects) {
      projLines.push(
        [proj.name, proj.subtitle, proj.date, proj.url].filter(Boolean).join(" | ")
      );
      if (proj.stack?.trim()) {
        projLines.push(`Stack: ${proj.stack.trim()}`);
      }
      for (const b of proj.bullets.filter(Boolean)) {
        projLines.push(`- ${b}`);
      }
    }
    blocks.push({ tag: "PROJECTS", lines: projLines });
  }

  if (design.template !== "craft" && resume.education.length > 0) {
    blocks.push({
      tag: "EDUCATION",
      lines: resume.education.map((edu) =>
        [
          edu.school,
          edu.degree,
          [edu.startDate, edu.endDate].filter(Boolean).join(" - "),
          edu.details,
        ]
          .filter(Boolean)
          .join(" | ")
      ),
    });
  }

  const skillGroups = resume.skills.filter((s) => s.items.length > 0);
  if (skillGroups.length > 0) {
    blocks.push({
      tag: "SKILLS",
      lines: skillGroups.map((g) => `${g.category}: ${g.items.join(", ")}`),
    });
  }

  const hasEmail = Boolean(basics.email.trim());
  const hasDates =
    resume.experience.length === 0 ||
    resume.experience.every((e) => Boolean(e.startDate.trim()));
  const hasRoles =
    resume.experience.length > 0 &&
    resume.experience.every((e) => Boolean(e.role.trim() && e.company.trim()));
  const isSingleFlow = design.template !== "editorial";

  const checks: AtsCheck[] = [
    {
      label: "Vector selectable text (no canvas/image trap)",
      passed: true,
      detail: "Exported PDF keeps native text nodes and clickable hyperlinks.",
    },
    {
      label: "Linear top-to-bottom reading order",
      passed: isSingleFlow,
      detail: isSingleFlow
        ? "Single-column reading flow parses cleanly in Workday, Greenhouse, and Lever."
        : "Editorial uses a left section rail — still readable, though Craft/Minimal/Swiss are strictest for legacy ATS.",
    },
    {
      label: "Parseable contact details in body",
      passed: hasEmail,
      detail: hasEmail
        ? `Detected ${basics.email} in top text flow.`
        : "Missing email address in contact header.",
    },
    {
      label: "Explicit role + company + date pairs",
      passed: hasRoles && hasDates,
      detail:
        hasRoles && hasDates
          ? `All ${resume.experience.length} roles carry explicit company, title, and timeline tokens.`
          : "Add company, role, and start dates for every experience entry.",
    },
    {
      label: "Zero skill bars or icon-only ratings",
      passed: true,
      detail: "Skills and per-role tech stacks are plain indexable text.",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  const keywordSet = new Set<string>();
  for (const exp of resume.experience) {
    if (exp.stack) {
      exp.stack
        .split(/[\/,|]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((token) => keywordSet.add(token));
    }
  }
  for (const group of resume.skills) {
    group.items.forEach((item) => keywordSet.add(item));
  }

  const rawText = blocks
    .map((b) => `[${b.tag}]\n${b.lines.join("\n")}`)
    .join("\n\n");

  return {
    score,
    checks,
    blocks,
    detectedKeywords: Array.from(keywordSet).slice(0, 24),
    rawText,
  };
}
