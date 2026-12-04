import { ResumeData, ResumeDesign } from "@/types/resume";
import { ACCENT_PALETTES } from "@/components/templates/design-tokens";
import { ensureUrlProtocol, formatUrlDisplay } from "@/lib/utils";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildStandaloneWebResumeHtml(
  resume: ResumeData,
  design: ResumeDesign
): string {
  const palette = ACCENT_PALETTES[design.accent];
  const { basics } = resume;
  const fullName = basics.fullName || "Resume";
  const pageTitle = basics.headline
    ? `${fullName} — ${basics.headline}`
    : fullName;

  const contacts: { label: string; href: string }[] = [];
  if (basics.linkedin) {
    contacts.push({
      label: formatUrlDisplay(basics.linkedin),
      href: ensureUrlProtocol(basics.linkedin),
    });
  }
  if (basics.github) {
    contacts.push({
      label: formatUrlDisplay(basics.github),
      href: ensureUrlProtocol(basics.github),
    });
  }
  if (basics.website) {
    contacts.push({
      label: formatUrlDisplay(basics.website),
      href: ensureUrlProtocol(basics.website),
    });
  }
  if (basics.email) {
    contacts.push({
      label: basics.email,
      href: `mailto:${basics.email}`,
    });
  }
  if (basics.phone) {
    contacts.push({
      label: basics.phone,
      href: `tel:${basics.phone.replace(/[^\d+]/g, "")}`,
    });
  }

  const educationHtml = resume.education
    .map((edu) => {
      const schoolHtml = edu.url
        ? `<a href="${escapeHtml(ensureUrlProtocol(edu.url))}" target="_blank" rel="noreferrer">${escapeHtml(edu.school)}</a>`
        : `<span class="accent">${escapeHtml(edu.school)}</span>`;
      const dates = [edu.startDate, edu.endDate].filter(Boolean).join(" – ");
      return `<div class="edu-line">${edu.degree ? `${escapeHtml(edu.degree)}, ` : ""}${schoolHtml}${dates ? ` <span class="muted">${escapeHtml(dates)}</span>` : ""}</div>`;
    })
    .join("");

  const experienceHtml = resume.experience
    .map((exp) => {
      const companyText = exp.companyNote
        ? `${exp.company} (${exp.companyNote})`
        : exp.company;
      const companyHtml = exp.url
        ? `<a href="${escapeHtml(ensureUrlProtocol(exp.url))}" target="_blank" rel="noreferrer">${escapeHtml(companyText)}</a>`
        : `<span class="accent">${escapeHtml(companyText)}</span>`;
      const dates = [exp.startDate, exp.endDate].filter(Boolean).join(" – ");
      const stackHtml = exp.stack?.trim()
        ? `<div class="stack">${escapeHtml(exp.stack.trim())}</div>`
        : "";
      const bulletsHtml = exp.bullets
        .filter(Boolean)
        .map((b) => `<li>${escapeHtml(b)}</li>`)
        .join("");

      return `
        <article class="role">
          <div class="role-head">
            <span class="role-title">${escapeHtml(exp.role)}${companyText ? "," : ""}</span>
            ${companyText ? `${companyHtml}${exp.location ? "," : ""}` : ""}
            ${exp.location ? `<span class="role-loc">${escapeHtml(exp.location)}</span>` : ""}
            ${dates ? `<span class="role-date">${escapeHtml(dates)}</span>` : ""}
          </div>
          ${stackHtml}
          ${bulletsHtml ? `<ul>${bulletsHtml}</ul>` : ""}
        </article>`;
    })
    .join("\n");

  const projectsHtml =
    resume.projects.length > 0
      ? `
      <section class="section">
        <div class="section-label">Selected Work</div>
        ${resume.projects
          .map((proj) => {
            const nameHtml = proj.url
              ? `<a href="${escapeHtml(ensureUrlProtocol(proj.url))}" target="_blank" rel="noreferrer">${escapeHtml(proj.name)}</a>`
              : `<span class="accent">${escapeHtml(proj.name)}</span>`;
            const stackHtml = proj.stack?.trim()
              ? `<div class="stack">${escapeHtml(proj.stack.trim())}</div>`
              : "";
            const bulletsHtml = proj.bullets
              .filter(Boolean)
              .map((b) => `<li>${escapeHtml(b)}</li>`)
              .join("");
            return `
              <article class="role">
                <div class="role-head">
                  ${nameHtml}
                  ${proj.subtitle ? `<span class="role-loc">— ${escapeHtml(proj.subtitle)}</span>` : ""}
                  ${proj.date ? `<span class="role-date">${escapeHtml(proj.date)}</span>` : ""}
                </div>
                ${stackHtml}
                ${bulletsHtml ? `<ul>${bulletsHtml}</ul>` : ""}
              </article>`;
          })
          .join("\n")}
      </section>`
      : "";

  const summaryHtml =
    design.showSummary && basics.summary.trim()
      ? `<p class="summary">${escapeHtml(basics.summary.trim())}</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(basics.summary || basics.headline || fullName)}" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(basics.summary || basics.headline || fullName)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400&family=Newsreader:ital,wght@0,400;1,400&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #faf9f6;
      --paper: #ffffff;
      --ink: #141413;
      --body: #3d3c39;
      --muted: #6c6a63;
      --rule: #e6e4dd;
      --accent: ${palette.accent};
    }
    @media (prefers-color-scheme: dark) {
      :root[data-theme="auto"] {
        --bg: #111110;
        --paper: #171716;
        --ink: #f3f2ee;
        --body: #c9c7c0;
        --muted: #8f8d85;
        --rule: #2a2a27;
        --accent: ${design.accent === "obsidian" ? "#f3f2ee" : "#58a6ff"};
      }
    }
    :root[data-theme="dark"] {
      --bg: #111110;
      --paper: #171716;
      --ink: #f3f2ee;
      --body: #c9c7c0;
      --muted: #8f8d85;
      --rule: #2a2a27;
      --accent: ${design.accent === "obsidian" ? "#f3f2ee" : "#58a6ff"};
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 14.5px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      padding: 40px 20px 80px;
    }
    .toolbar {
      max-width: 760px;
      margin: 0 auto 18px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .btn {
      font-family: "JetBrains Mono", monospace;
      font-size: 11px;
      color: var(--muted);
      background: transparent;
      border: 1px solid var(--rule);
      border-radius: 6px;
      padding: 5px 10px;
      cursor: pointer;
    }
    .btn:hover { color: var(--ink); border-color: var(--muted); }
    main {
      max-width: 760px;
      margin: 0 auto;
      background: var(--paper);
      border: 1px solid var(--rule);
      border-radius: 12px;
      padding: 52px 56px;
    }
    header {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 28px;
      align-items: start;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--rule);
    }
    h1 {
      margin: 0;
      font-family: ${design.template === "editorial" ? '"Newsreader", Georgia, serif' : '"Inter", sans-serif'};
      font-weight: 400;
      font-size: 42px;
      letter-spacing: -0.03em;
      line-height: 1.06;
    }
    .edu-line {
      margin-top: 12px;
      font-size: 13px;
      color: var(--body);
    }
    .contacts {
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 13px;
      text-align: right;
    }
    a, .accent {
      color: var(--accent);
      text-decoration: none;
    }
    a:hover { text-decoration: underline; }
    .muted { color: var(--muted); font-variant-numeric: tabular-nums; }
    .summary {
      margin: 24px 0 0;
      color: var(--body);
    }
    .roles {
      margin-top: 28px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .role-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 6px;
      font-size: 15px;
      font-weight: 500;
    }
    .role-date {
      font-size: 12.5px;
      font-weight: 400;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      margin-left: 2px;
    }
    .stack {
      margin-top: 5px;
      font-family: "JetBrains Mono", monospace;
      font-size: 12px;
      color: var(--muted);
    }
    ul {
      margin: 10px 0 0;
      padding-left: 22px;
      color: var(--body);
    }
    li { margin-bottom: 5px; }
    .section {
      margin-top: 28px;
      padding-top: 24px;
      border-top: 1px solid var(--rule);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .section-label {
      font-family: "JetBrains Mono", monospace;
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--muted);
    }
    @media (max-width: 640px) {
      main { padding: 32px 24px; }
      header { grid-template-columns: 1fr; gap: 16px; }
      .contacts { text-align: left; }
      h1 { font-size: 34px; }
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      main { border: none; border-radius: 0; padding: 32px 40px; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="btn" onclick="window.print()">Print / PDF</button>
    <button class="btn" onclick="toggleTheme()">Theme</button>
  </div>
  <main>
    <header>
      <div>
        <h1>${escapeHtml(fullName)}</h1>
        ${educationHtml}
      </div>
      <div class="contacts">
        ${contacts
          .map(
            (c) =>
              `<a href="${escapeHtml(c.href)}"${c.href.startsWith("http") ? ' target="_blank" rel="noreferrer"' : ""}>${escapeHtml(c.label)}</a>`
          )
          .join("\n        ")}
      </div>
    </header>
    ${summaryHtml}
    <div class="roles">
      ${experienceHtml}
    </div>
    ${projectsHtml}
  </main>
  <script>
    document.documentElement.dataset.theme = "auto";
    function toggleTheme() {
      const cur = document.documentElement.dataset.theme;
      document.documentElement.dataset.theme = cur === "dark" ? "light" : "dark";
    }
  </script>
</body>
</html>
`;
}
