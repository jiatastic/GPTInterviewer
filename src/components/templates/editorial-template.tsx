import { ResumeData, ResumeDesign } from "@/types/resume";
import { ensureUrlProtocol, formatUrlDisplay } from "@/lib/utils";
import { ACCENT_PALETTES, DENSITY_TOKENS } from "./design-tokens";

interface TemplateProps {
  data: ResumeData;
  design: ResumeDesign;
}

export function EditorialTemplate({ data, design }: TemplateProps) {
  const palette = ACCENT_PALETTES[design.accent];
  const density = DENSITY_TOKENS[design.density];
  const { basics } = data;

  const contacts: { label: string; href?: string }[] = [];
  if (basics.email) contacts.push({ label: basics.email, href: `mailto:${basics.email}` });
  if (basics.website) {
    contacts.push({ label: formatUrlDisplay(basics.website), href: ensureUrlProtocol(basics.website) });
  }
  if (basics.linkedin) {
    contacts.push({ label: formatUrlDisplay(basics.linkedin), href: ensureUrlProtocol(basics.linkedin) });
  }
  if (basics.github) {
    contacts.push({ label: formatUrlDisplay(basics.github), href: ensureUrlProtocol(basics.github) });
  }
  if (basics.phone) contacts.push({ label: basics.phone });
  if (basics.location) contacts.push({ label: basics.location });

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
      <header
        className="grid grid-cols-[1fr_auto] items-end gap-6 pb-5"
        style={{ borderBottom: `1px solid ${palette.rule}` }}
      >
        <div>
          <h1
            className="font-serif font-normal tracking-[-0.02em]"
            style={{ fontSize: "34px", lineHeight: 1.05, color: palette.ink }}
          >
            {basics.fullName || "Your Name"}
          </h1>
          {basics.headline && (
            <p
              className="mt-1.5 font-serif italic"
              style={{ fontSize: "15px", color: palette.accent }}
            >
              {basics.headline}
            </p>
          )}
        </div>
        {contacts.length > 0 && (
          <div
            className="flex flex-col items-end gap-0.5 text-right"
            style={{ fontSize: density.metaSize, color: palette.muted }}
          >
            {contacts.slice(0, 4).map((c, idx) =>
              c.href ? (
                <a
                  key={`${c.label}-${idx}`}
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                  style={{ color: palette.muted }}
                >
                  {c.label}
                </a>
              ) : (
                <span key={`${c.label}-${idx}`}>{c.label}</span>
              )
            )}
          </div>
        )}
      </header>

      <div className="flex flex-col" style={{ gap: density.sectionGap, marginTop: density.sectionGap }}>
        {design.showSummary && basics.summary.trim() && (
          <section className="resume-section grid grid-cols-[120px_1fr] gap-6">
            <RailLabel label="Overview" color={palette.accent} />
            <p className="font-serif text-[13.5px] leading-[1.58]" style={{ color: palette.ink }}>
              {basics.summary.trim()}
            </p>
          </section>
        )}

        {data.experience.length > 0 && (
          <section className="resume-section grid grid-cols-[120px_1fr] gap-6">
            <RailLabel label="Experience" color={palette.accent} />
            <div className="flex flex-col" style={{ gap: density.itemGap }}>
              {data.experience.map((exp) => (
                <article key={exp.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <span
                        className="font-serif text-[14.5px] font-medium"
                        style={{ color: palette.ink }}
                      >
                        {exp.company || "Company"}
                      </span>
                      {exp.role && (
                        <span style={{ color: palette.muted }}> — {exp.role}</span>
                      )}
                    </div>
                    <span
                      className="shrink-0 tabular-nums"
                      style={{ fontSize: density.metaSize, color: palette.muted }}
                    >
                      {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                  {exp.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1.5 flex flex-col" style={{ gap: density.bulletGap }}>
                      {exp.bullets.filter(Boolean).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="shrink-0 select-none"
                            style={{ color: palette.accent, opacity: 0.65 }}
                            aria-hidden
                          >
                            —
                          </span>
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
          <section className="resume-section grid grid-cols-[120px_1fr] gap-6">
            <RailLabel label="Selected Work" color={palette.accent} />
            <div className="flex flex-col" style={{ gap: density.itemGap }}>
              {data.projects.map((proj) => (
                <article key={proj.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <span
                        className="font-serif text-[14px] font-medium"
                        style={{ color: palette.ink }}
                      >
                        {proj.name}
                      </span>
                      {proj.subtitle && (
                        <span className="font-serif italic" style={{ color: palette.muted }}>
                          , {proj.subtitle}
                        </span>
                      )}
                    </div>
                    <span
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
                      ) : (
                        proj.date
                      )}
                    </span>
                  </div>
                  {proj.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1 flex flex-col" style={{ gap: density.bulletGap }}>
                      {proj.bullets.filter(Boolean).map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="shrink-0 select-none"
                            style={{ color: palette.accent, opacity: 0.65 }}
                            aria-hidden
                          >
                            —
                          </span>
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
          <section className="resume-section grid grid-cols-[120px_1fr] gap-6">
            <RailLabel label="Education" color={palette.accent} />
            <div className="flex flex-col gap-2">
              {data.education.map((edu) => (
                <div key={edu.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-serif text-[14px] font-medium" style={{ color: palette.ink }}>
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
                    </span>
                  </div>
                  {edu.details && (
                    <p className="mt-0.5" style={{ fontSize: density.metaSize, color: palette.muted }}>
                      {edu.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.some((g) => g.items.length > 0) && (
          <section className="resume-section grid grid-cols-[120px_1fr] gap-6">
            <RailLabel label="Craft & Stack" color={palette.accent} />
            <div className="flex flex-col gap-1">
              {data.skills
                .filter((g) => g.items.length > 0)
                .map((group) => (
                  <p key={group.id}>
                    <span className="font-medium" style={{ color: palette.ink }}>
                      {group.category}:{" "}
                    </span>
                    <span style={{ color: palette.muted }}>{group.items.join(" · ")}</span>
                  </p>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function RailLabel({ label, color }: { label: string; color: string }) {
  return (
    <h2
      className="pt-[2px] font-sans font-medium uppercase tracking-[0.14em]"
      style={{ fontSize: "9.5px", color }}
    >
      {label}
    </h2>
  );
}
