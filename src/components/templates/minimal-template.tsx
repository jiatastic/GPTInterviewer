import { ResumeData, ResumeDesign } from "@/types/resume";
import { ensureUrlProtocol, formatUrlDisplay } from "@/lib/utils";
import { ACCENT_PALETTES, DENSITY_TOKENS } from "./design-tokens";

interface TemplateProps {
  data: ResumeData;
  design: ResumeDesign;
}

export function MinimalTemplate({ data, design }: TemplateProps) {
  const palette = ACCENT_PALETTES[design.accent];
  const density = DENSITY_TOKENS[design.density];
  const { basics } = data;

  const contacts: { label: string; href?: string }[] = [];
  if (basics.location) contacts.push({ label: basics.location });
  if (basics.email) contacts.push({ label: basics.email, href: `mailto:${basics.email}` });
  if (basics.phone) contacts.push({ label: basics.phone });
  if (basics.website) {
    contacts.push({ label: formatUrlDisplay(basics.website), href: ensureUrlProtocol(basics.website) });
  }
  if (basics.github) {
    contacts.push({ label: formatUrlDisplay(basics.github), href: ensureUrlProtocol(basics.github) });
  }
  if (basics.linkedin) {
    contacts.push({ label: formatUrlDisplay(basics.linkedin), href: ensureUrlProtocol(basics.linkedin) });
  }

  return (
    <div
      className="font-sans"
      style={{
        padding: `${density.pagePaddingY} ${density.pagePaddingX}`,
        color: palette.ink,
        fontSize: density.bodySize,
        lineHeight: density.bodyLeading,
      }}
    >
      <header style={{ paddingBottom: density.sectionGap, borderBottom: `1px solid ${palette.rule}` }}>
        <h1
          className="font-semibold tracking-[-0.03em]"
          style={{ fontSize: "26px", lineHeight: 1.15, color: palette.ink }}
        >
          {basics.fullName || "Your Name"}
        </h1>
        {basics.headline && (
          <p
            className="mt-1 font-normal"
            style={{ fontSize: "13.5px", color: palette.accent, opacity: 0.9 }}
          >
            {basics.headline}
          </p>
        )}
        {contacts.length > 0 && (
          <div
            className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1"
            style={{ fontSize: density.metaSize, color: palette.muted }}
          >
            {contacts.map((c, idx) => (
              <span key={`${c.label}-${idx}`} className="inline-flex items-center gap-2.5">
                {idx > 0 && (
                  <span style={{ color: palette.rule }} aria-hidden>
                    /
                  </span>
                )}
                {c.href ? (
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                    style={{ color: palette.muted }}
                  >
                    {c.label}
                  </a>
                ) : (
                  <span>{c.label}</span>
                )}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="flex flex-col" style={{ gap: density.sectionGap, marginTop: density.sectionGap }}>
        {design.showSummary && basics.summary.trim() && (
          <section className="resume-section">
            <p style={{ color: palette.ink }}>{basics.summary.trim()}</p>
          </section>
        )}

        {data.experience.length > 0 && (
          <section className="resume-section">
            <h2
              className="font-semibold uppercase tracking-[0.12em]"
              style={{ fontSize: "10px", color: palette.accent, marginBottom: "10px" }}
            >
              Experience
            </h2>
            <div className="flex flex-col" style={{ gap: density.itemGap }}>
              {data.experience.map((exp) => (
                <article key={exp.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-semibold" style={{ color: palette.ink }}>
                        {exp.role || "Role"}
                      </span>
                      {exp.company && (
                        <>
                          <span style={{ color: palette.muted }}> at </span>
                          <span className="font-medium" style={{ color: palette.ink }}>
                            {exp.company}
                          </span>
                        </>
                      )}
                    </div>
                    <div
                      className="shrink-0 tabular-nums"
                      style={{ fontSize: density.metaSize, color: palette.muted }}
                    >
                      {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </div>
                  </div>
                  {exp.bullets.filter(Boolean).length > 0 && (
                    <ul
                      className="mt-1.5 flex flex-col"
                      style={{ gap: density.bulletGap }}
                    >
                      {exp.bullets.filter(Boolean).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="mt-[0.58em] h-[3.5px] w-[3.5px] shrink-0 rounded-full"
                            style={{ backgroundColor: palette.muted, opacity: 0.7 }}
                            aria-hidden
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section className="resume-section">
            <h2
              className="font-semibold uppercase tracking-[0.12em]"
              style={{ fontSize: "10px", color: palette.accent, marginBottom: "10px" }}
            >
              Selected Projects
            </h2>
            <div className="flex flex-col" style={{ gap: density.itemGap }}>
              {data.projects.map((proj) => (
                <article key={proj.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-semibold" style={{ color: palette.ink }}>
                        {proj.name || "Project"}
                      </span>
                      {proj.subtitle && (
                        <span style={{ color: palette.muted }}> — {proj.subtitle}</span>
                      )}
                    </div>
                    <div
                      className="shrink-0 tabular-nums"
                      style={{ fontSize: density.metaSize, color: palette.muted }}
                    >
                      {proj.url ? (
                        <a
                          href={ensureUrlProtocol(proj.url)}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline"
                          style={{ color: palette.muted }}
                        >
                          {formatUrlDisplay(proj.url)}
                        </a>
                      ) : null}
                      {proj.url && proj.date ? " · " : ""}
                      {proj.date}
                    </div>
                  </div>
                  {proj.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1.5 flex flex-col" style={{ gap: density.bulletGap }}>
                      {proj.bullets.filter(Boolean).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="mt-[0.58em] h-[3.5px] w-[3.5px] shrink-0 rounded-full"
                            style={{ backgroundColor: palette.muted, opacity: 0.7 }}
                            aria-hidden
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section className="resume-section">
            <h2
              className="font-semibold uppercase tracking-[0.12em]"
              style={{ fontSize: "10px", color: palette.accent, marginBottom: "8px" }}
            >
              Education
            </h2>
            <div className="flex flex-col" style={{ gap: "8px" }}>
              {data.education.map((edu) => (
                <div key={edu.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-semibold" style={{ color: palette.ink }}>
                        {edu.school}
                      </span>
                      {edu.degree && (
                        <span style={{ color: palette.muted }}> — {edu.degree}</span>
                      )}
                    </div>
                    <span
                      className="shrink-0 tabular-nums"
                      style={{ fontSize: density.metaSize, color: palette.muted }}
                    >
                      {[edu.startDate, edu.endDate].filter(Boolean).join(" – ")}
                      {edu.location ? ` · ${edu.location}` : ""}
                    </span>
                  </div>
                  {edu.details && (
                    <p
                      className="mt-0.5"
                      style={{ fontSize: density.metaSize, color: palette.muted }}
                    >
                      {edu.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.some((g) => g.items.length > 0) && (
          <section className="resume-section">
            <h2
              className="font-semibold uppercase tracking-[0.12em]"
              style={{ fontSize: "10px", color: palette.accent, marginBottom: "8px" }}
            >
              Skills
            </h2>
            <div className="flex flex-col gap-1">
              {data.skills
                .filter((g) => g.items.length > 0)
                .map((group) => (
                  <div key={group.id} className="flex items-baseline gap-2">
                    <span
                      className="w-28 shrink-0 font-medium"
                      style={{ fontSize: density.metaSize, color: palette.muted }}
                    >
                      {group.category}
                    </span>
                    <span style={{ color: palette.ink }}>{group.items.join(", ")}</span>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
