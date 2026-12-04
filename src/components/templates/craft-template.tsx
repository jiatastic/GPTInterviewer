import { Globe, GraduationCap, Mail, Phone } from "lucide-react";
import { ResumeData, ResumeDesign } from "@/types/resume";
import { ensureUrlProtocol, formatUrlDisplay } from "@/lib/utils";
import { ACCENT_PALETTES, DENSITY_TOKENS } from "./design-tokens";

interface TemplateProps {
  data: ResumeData;
  design: ResumeDesign;
}

export function CraftTemplate({ data, design }: TemplateProps) {
  const palette = ACCENT_PALETTES[design.accent];
  const density = DENSITY_TOKENS[design.density];
  const { basics } = data;

  const hasPerRoleStacks = data.experience.some((e) => Boolean(e.stack?.trim()));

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
      <header className="grid grid-cols-[1fr_auto] items-start gap-8">
        <div className="min-w-0">
          <h1
            className="font-normal tracking-[-0.03em]"
            style={{ fontSize: "42px", lineHeight: 1.06, color: palette.ink }}
          >
            {basics.fullName || "Your Name"}
          </h1>

          {data.education.length > 0 && (
            <div className="mt-3 space-y-1">
              {data.education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5"
                  style={{ fontSize: "12px", color: palette.ink }}
                >
                  <GraduationCap
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: "#1d1d1b" }}
                  />
                  {edu.degree && <span>{edu.degree},</span>}
                  {edu.url ? (
                    <a
                      href={ensureUrlProtocol(edu.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                      style={{ color: palette.accent }}
                    >
                      {edu.school}
                    </a>
                  ) : (
                    <span style={{ color: palette.accent }}>{edu.school}</span>
                  )}
                  {(edu.startDate || edu.endDate) && (
                    <span className="tabular-nums" style={{ color: palette.muted }}>
                      {[edu.startDate, edu.endDate].filter(Boolean).join(" - ")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {data.education.length === 0 && basics.headline && (
            <p className="mt-2.5 text-[13px]" style={{ color: palette.muted }}>
              {basics.headline}
            </p>
          )}

          <div
            className="mt-2.5 max-w-[380px]"
            style={{ borderBottom: `1px solid ${palette.rule}` }}
          />
        </div>

        <div
          className="flex flex-col gap-1.5 pt-1"
          style={{ fontSize: "12px" }}
        >
          {basics.linkedin && (
            <ContactRow
              icon={<LinkedInGlyph />}
              label={formatUrlDisplay(basics.linkedin)}
              href={ensureUrlProtocol(basics.linkedin)}
              accent={palette.accent}
            />
          )}
          {basics.github && (
            <ContactRow
              icon={<GitHubGlyph />}
              label={formatUrlDisplay(basics.github)}
              href={ensureUrlProtocol(basics.github)}
              accent={palette.accent}
            />
          )}
          {basics.website && (
            <ContactRow
              icon={
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#1d1d1b] text-white">
                  <Globe className="h-2.5 w-2.5" />
                </span>
              }
              label={formatUrlDisplay(basics.website)}
              href={ensureUrlProtocol(basics.website)}
              accent={palette.accent}
            />
          )}
          {basics.email && (
            <ContactRow
              icon={
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#1d1d1b] text-white">
                  <Mail className="h-2.5 w-2.5" />
                </span>
              }
              label={basics.email}
              href={`mailto:${basics.email}`}
              accent={palette.accent}
            />
          )}
          {basics.phone && (
            <ContactRow
              icon={
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#1d1d1b] text-white">
                  <Phone className="h-2.5 w-2.5" />
                </span>
              }
              label={basics.phone}
              href={`tel:${basics.phone.replace(/[^\d+]/g, "")}`}
              accent={palette.accent}
            />
          )}
        </div>
      </header>

      <div
        className="flex flex-col"
        style={{ gap: density.itemGap, marginTop: "24px" }}
      >
        {design.showSummary && basics.summary.trim() && (
          <section className="resume-section">
            <p style={{ color: "#3d3c39" }}>{basics.summary.trim()}</p>
          </section>
        )}

        {data.experience.map((exp) => {
          const companyLabel = exp.companyNote
            ? `${exp.company} (${exp.companyNote})`
            : exp.company;

          return (
            <article key={exp.id} className="resume-item">
              <div className="flex flex-wrap items-baseline gap-x-1.5 leading-snug">
                <span
                  className="font-medium"
                  style={{ fontSize: "14px", color: palette.ink }}
                >
                  {exp.role || "Role"}
                  {companyLabel ? "," : ""}
                </span>

                {companyLabel &&
                  (exp.url ? (
                    <a
                      href={ensureUrlProtocol(exp.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline"
                      style={{ fontSize: "14px", color: palette.accent }}
                    >
                      {companyLabel}
                      {exp.location ? "," : ""}
                    </a>
                  ) : (
                    <span
                      className="font-medium"
                      style={{ fontSize: "14px", color: palette.accent }}
                    >
                      {companyLabel}
                      {exp.location ? "," : ""}
                    </span>
                  ))}

                {exp.location && (
                  <span
                    className="font-medium"
                    style={{ fontSize: "14px", color: palette.ink }}
                  >
                    {exp.location}
                  </span>
                )}

                {(exp.startDate || exp.endDate) && (
                  <span
                    className="ml-0.5 tabular-nums"
                    style={{ fontSize: "12px", color: palette.muted }}
                  >
                    {[exp.startDate, exp.endDate].filter(Boolean).join(" - ")}
                  </span>
                )}
              </div>

              {exp.stack && exp.stack.trim() && (
                <div
                  className="mt-1.5 font-mono tracking-[-0.01em]"
                  style={{ fontSize: "11.5px", color: palette.muted }}
                >
                  {exp.stack.trim()}
                </div>
              )}

              {exp.bullets.filter(Boolean).length > 0 && (
                <ul
                  className="mt-2.5 flex flex-col pl-6"
                  style={{ gap: density.bulletGap }}
                >
                  {exp.bullets.filter(Boolean).map((bullet, idx) => (
                    <li
                      key={idx}
                      className="list-disc pl-1 marker:text-[#6e6c66]"
                      style={{ color: "#3d3c39" }}
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}

        {data.projects.length > 0 && (
          <section
            className="resume-section pt-2"
            style={{ borderTop: `1px solid ${palette.rule}` }}
          >
            <div className="flex flex-col" style={{ gap: density.itemGap }}>
              {data.projects.map((proj) => (
                <article key={proj.id} className="resume-item">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 leading-snug">
                    {proj.url ? (
                      <a
                        href={ensureUrlProtocol(proj.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium hover:underline"
                        style={{ fontSize: "14px", color: palette.accent }}
                      >
                        {proj.name}
                      </a>
                    ) : (
                      <span
                        className="font-medium"
                        style={{ fontSize: "14px", color: palette.accent }}
                      >
                        {proj.name}
                      </span>
                    )}
                    {proj.subtitle && (
                      <span
                        className="font-medium"
                        style={{ fontSize: "13.5px", color: palette.ink }}
                      >
                        — {proj.subtitle}
                      </span>
                    )}
                    {proj.date && (
                      <span
                        className="ml-0.5 tabular-nums"
                        style={{ fontSize: "12px", color: palette.muted }}
                      >
                        {proj.date}
                      </span>
                    )}
                  </div>
                  {proj.stack && proj.stack.trim() && (
                    <div
                      className="mt-1 font-mono tracking-[-0.01em]"
                      style={{ fontSize: "11.5px", color: palette.muted }}
                    >
                      {proj.stack.trim()}
                    </div>
                  )}
                  {proj.bullets.filter(Boolean).length > 0 && (
                    <ul
                      className="mt-2 flex flex-col pl-6"
                      style={{ gap: density.bulletGap }}
                    >
                      {proj.bullets.filter(Boolean).map((bullet, idx) => (
                        <li
                          key={idx}
                          className="list-disc pl-1 marker:text-[#6e6c66]"
                          style={{ color: "#3d3c39" }}
                        >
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

        {!hasPerRoleStacks && data.skills.some((g) => g.items.length > 0) && (
          <section
            className="resume-section pt-2.5 font-mono"
            style={{
              borderTop: `1px solid ${palette.rule}`,
              fontSize: "11.5px",
              color: palette.muted,
            }}
          >
            {data.skills
              .filter((g) => g.items.length > 0)
              .map((g) => `${g.category}: ${g.items.join(" / ")}`)
              .join("   ·   ")}
          </section>
        )}
      </div>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  href,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  accent: string;
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      className="inline-flex items-center gap-2 hover:underline"
      style={{ color: accent }}
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}

function LinkedInGlyph() {
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#1d1d1b] font-sans text-[10px] font-bold leading-none text-white">
      in
    </span>
  );
}

function GitHubGlyph() {
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1d1d1b] text-white">
      <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 fill-current" aria-hidden>
        <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
      </svg>
    </span>
  );
}
