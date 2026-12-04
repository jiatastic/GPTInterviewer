import { ResumeData, ResumeDesign } from "@/types/resume";
import { ensureUrlProtocol, formatUrlDisplay } from "@/lib/utils";
import { ACCENT_PALETTES, DENSITY_TOKENS } from "./design-tokens";

interface TemplateProps {
  data: ResumeData;
  design: ResumeDesign;
}

export function SwissTemplate({ data, design }: TemplateProps) {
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
      <header className="text-center">
        <h1
          className="font-bold uppercase tracking-[0.04em]"
          style={{ fontSize: "22px", lineHeight: 1.15, color: palette.ink }}
        >
          {basics.fullName || "Your Name"}
        </h1>
        {basics.headline && (
          <p className="mt-1 font-medium" style={{ fontSize: "12.5px", color: palette.accent }}>
            {basics.headline}
          </p>
        )}
        {contacts.length > 0 && (
          <div
            className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-mono"
            style={{ fontSize: "10.5px", color: palette.muted }}
          >
            {contacts.map((c, idx) => (
              <span key={`${c.label}-${idx}`} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden>|</span>}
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
            <SwissHeading label="Profile" accent={palette.accent} />
            <p className="mt-1.5" style={{ color: palette.ink }}>
              {basics.summary.trim()}
            </p>
          </section>
        )}

        {data.experience.length > 0 && (
          <section className="resume-section">
            <SwissHeading label="Experience" accent={palette.accent} />
            <div className="mt-2 flex flex-col" style={{ gap: density.itemGap }}>
              {data.experience.map((exp) => (
                <article key={exp.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-bold" style={{ color: palette.ink }}>
                      {exp.company || "Company"}
                    </span>
                    <span
                      className="shrink-0 font-mono tabular-nums"
                      style={{ fontSize: "10.5px", color: palette.muted }}
                    >
                      {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="italic" style={{ color: palette.muted, fontSize: density.metaSize }}>
                      {exp.role}
                    </span>
                    {exp.location && (
                      <span style={{ fontSize: density.metaSize, color: palette.muted }}>
                        {exp.location}
                      </span>
                    )}
                  </div>
                  {exp.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1 flex flex-col pl-4" style={{ gap: density.bulletGap }}>
                      {exp.bullets.filter(Boolean).map((bullet, idx) => (
                        <li key={idx} className="list-disc pl-0.5 marker:text-neutral-400">
                          {bullet}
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
            <SwissHeading label="Projects" accent={palette.accent} />
            <div className="mt-2 flex flex-col" style={{ gap: density.itemGap }}>
              {data.projects.map((proj) => (
                <article key={proj.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-bold" style={{ color: palette.ink }}>
                        {proj.name}
                      </span>
                      {proj.subtitle && (
                        <span className="italic" style={{ color: palette.muted }}>
                          {" "}
                          | {proj.subtitle}
                        </span>
                      )}
                    </div>
                    <span
                      className="shrink-0 font-mono tabular-nums"
                      style={{ fontSize: "10.5px", color: palette.muted }}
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
                    </span>
                  </div>
                  {proj.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1 flex flex-col pl-4" style={{ gap: density.bulletGap }}>
                      {proj.bullets.filter(Boolean).map((bullet, idx) => (
                        <li key={idx} className="list-disc pl-0.5 marker:text-neutral-400">
                          {bullet}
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
            <SwissHeading label="Education" accent={palette.accent} />
            <div className="mt-2 flex flex-col gap-2">
              {data.education.map((edu) => (
                <div key={edu.id} className="resume-item">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-bold" style={{ color: palette.ink }}>
                      {edu.school}
                    </span>
                    <span
                      className="shrink-0 font-mono tabular-nums"
                      style={{ fontSize: "10.5px", color: palette.muted }}
                    >
                      {[edu.startDate, edu.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="italic" style={{ fontSize: density.metaSize, color: palette.muted }}>
                      {edu.degree}
                    </span>
                    {edu.location && (
                      <span style={{ fontSize: density.metaSize, color: palette.muted }}>
                        {edu.location}
                      </span>
                    )}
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
          <section className="resume-section">
            <SwissHeading label="Technical Skills" accent={palette.accent} />
            <div className="mt-1.5 flex flex-col gap-1">
              {data.skills
                .filter((g) => g.items.length > 0)
                .map((group) => (
                  <p key={group.id}>
                    <span className="font-bold" style={{ color: palette.ink }}>
                      {group.category}:{" "}
                    </span>
                    <span style={{ color: palette.ink }}>{group.items.join(", ")}</span>
                  </p>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function SwissHeading({ label, accent }: { label: string; accent: string }) {
  return (
    <h2
      className="pb-1 font-bold uppercase tracking-[0.1em]"
      style={{
        fontSize: "10.5px",
        color: accent,
        borderBottom: `1px solid ${accent}`,
      }}
    >
      {label}
    </h2>
  );
}
