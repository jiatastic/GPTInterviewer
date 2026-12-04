import { ResumeData, ResumePatch } from "@/types/resume";
import { createId } from "@/lib/utils";

export function applyResumePatch(resume: ResumeData, patch: ResumePatch): ResumeData {
  if (patch.type === "update_summary") {
    return {
      ...resume,
      basics: {
        ...resume.basics,
        summary: patch.after,
      },
    };
  }

  if (patch.type === "add_experience") {
    return {
      ...resume,
      experience: [
        {
          ...patch.item,
          id: createId("exp"),
        },
        ...resume.experience,
      ],
    };
  }

  if (patch.type === "add_project") {
    return {
      ...resume,
      projects: [
        {
          ...patch.item,
          id: createId("proj"),
        },
        ...resume.projects,
      ],
    };
  }

  if (patch.type === "replace_bullet") {
    if (patch.section === "experience") {
      return {
        ...resume,
        experience: resume.experience.map((item) => {
          if (item.id !== patch.itemId) return item;
          const nextBullets = [...item.bullets];
          if (patch.bulletIndex >= 0 && patch.bulletIndex < nextBullets.length) {
            nextBullets[patch.bulletIndex] = patch.after;
          } else {
            nextBullets.push(patch.after);
          }
          return { ...item, bullets: nextBullets };
        }),
      };
    }

    return {
      ...resume,
      projects: resume.projects.map((item) => {
        if (item.id !== patch.itemId) return item;
        const nextBullets = [...item.bullets];
        if (patch.bulletIndex >= 0 && patch.bulletIndex < nextBullets.length) {
          nextBullets[patch.bulletIndex] = patch.after;
        } else {
          nextBullets.push(patch.after);
        }
        return { ...item, bullets: nextBullets };
      }),
    };
  }

  if (patch.type === "add_bullet") {
    if (patch.section === "experience") {
      return {
        ...resume,
        experience: resume.experience.map((item) => {
          if (item.id !== patch.itemId) return item;
          return { ...item, bullets: [...item.bullets.filter(Boolean), patch.after] };
        }),
      };
    }

    return {
      ...resume,
      projects: resume.projects.map((item) => {
        if (item.id !== patch.itemId) return item;
        return { ...item, bullets: [...item.bullets.filter(Boolean), patch.after] };
      }),
    };
  }

  return resume;
}

export function resumeToMarkdown(resume: ResumeData, showSummary: boolean): string {
  const lines: string[] = [];
  const { basics } = resume;

  lines.push(`# ${basics.fullName || "Untitled Resume"}`);
  if (basics.headline) lines.push(`*${basics.headline}*`);

  const contacts = [
    basics.location,
    basics.email,
    basics.phone,
    basics.website,
    basics.linkedin,
    basics.github,
  ].filter(Boolean);
  if (contacts.length > 0) {
    lines.push("");
    lines.push(contacts.join(" | "));
  }

  if (showSummary && basics.summary.trim()) {
    lines.push("", "## Summary", "", basics.summary.trim());
  }

  if (resume.experience.length > 0) {
    lines.push("", "## Experience");
    for (const exp of resume.experience) {
      lines.push(
        "",
        `### ${exp.role} — ${exp.company}`,
        `*${[exp.startDate && `${exp.startDate} – ${exp.endDate || "Present"}`, exp.location].filter(Boolean).join(" | ")}*`
      );
      for (const bullet of exp.bullets.filter(Boolean)) {
        lines.push(`- ${bullet}`);
      }
    }
  }

  if (resume.projects.length > 0) {
    lines.push("", "## Selected Projects");
    for (const proj of resume.projects) {
      lines.push(
        "",
        `### ${proj.name}${proj.subtitle ? ` — ${proj.subtitle}` : ""}`,
        `*${[proj.date, proj.url].filter(Boolean).join(" | ")}*`
      );
      for (const bullet of proj.bullets.filter(Boolean)) {
        lines.push(`- ${bullet}`);
      }
    }
  }

  if (resume.education.length > 0) {
    lines.push("", "## Education");
    for (const edu of resume.education) {
      lines.push(
        "",
        `**${edu.school}** — ${edu.degree} (${[edu.startDate, edu.endDate].filter(Boolean).join(" – ")})`
      );
      if (edu.details) lines.push(edu.details);
    }
  }

  if (resume.skills.length > 0) {
    lines.push("", "## Skills", "");
    for (const group of resume.skills) {
      if (group.items.length > 0) {
        lines.push(`- **${group.category}:** ${group.items.join(", ")}`);
      }
    }
  }

  return lines.join("\n").trim() + "\n";
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
