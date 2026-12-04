"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FileUp,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AiSettings, ResumeData } from "@/types/resume";
import { AiRequestError, postAi } from "@/lib/ai-client";
import { cn, createId } from "@/lib/utils";

interface EditorPanelProps {
  resume: ResumeData;
  onChange: (next: ResumeData) => void;
  aiSettings: AiSettings;
  onRequireApiKey: () => void;
  onOpenImport: () => void;
}

type SectionKey = "basics" | "experience" | "projects" | "education" | "skills";

interface SharpenState {
  key: string;
  loading: boolean;
  variants: { angle: string; text: string }[];
  missingProofQuestion?: string;
  error?: string;
}

export function EditorPanel({
  resume,
  onChange,
  aiSettings,
  onRequireApiKey,
  onOpenImport,
}: EditorPanelProps) {
  const [openSection, setOpenSection] = useState<SectionKey>("experience");
  const [sharpen, setSharpen] = useState<SharpenState | null>(null);

  function updateBasics<K extends keyof ResumeData["basics"]>(
    field: K,
    value: ResumeData["basics"][K]
  ) {
    onChange({
      ...resume,
      basics: { ...resume.basics, [field]: value },
    });
  }

  function moveItem<T>(list: T[], index: number, delta: number): T[] {
    const target = index + delta;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    return copy;
  }

  async function handleSharpenBullet(
    key: string,
    bullet: string,
    context: { company?: string; role?: string }
  ) {
    if (!bullet.trim()) return;
    setSharpen({ key, loading: true, variants: [] });
    try {
      const data = await postAi<{
        variants: { angle: string; text: string }[];
        missingProofQuestion?: string;
      }>(
        "/api/ai/sharpen",
        { bullet, company: context.company, role: context.role },
        aiSettings
      );
      setSharpen({
        key,
        loading: false,
        variants: data.variants,
        missingProofQuestion: data.missingProofQuestion,
      });
    } catch (err) {
      if (err instanceof AiRequestError && err.code === "MISSING_API_KEY") {
        setSharpen(null);
        onRequireApiKey();
      } else {
        setSharpen({
          key,
          loading: false,
          variants: [],
          error: err instanceof Error ? err.message : "Failed to sharpen.",
        });
      }
    }
  }

  return (
    <div className="thin-scrollbar h-full overflow-y-auto px-4 py-3 pb-10">
      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-black/[0.07] bg-white px-3 py-2">
        <span className="text-[12px] text-black/50">
          Have an existing PDF resume or LinkedIn?
        </span>
        <button
          type="button"
          onClick={onOpenImport}
          className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-black/[0.1] bg-[#fafafa] px-2.5 py-1 text-[11.5px] font-medium text-[#141414] hover:bg-[#f2f2f2]"
        >
          <FileUp className="h-3.5 w-3.5" />
          Import PDF / text
        </button>
      </div>

      <div className="space-y-2">
        <AccordionSection
          title="Basics & Summary"
          isOpen={openSection === "basics"}
          onToggle={() => setOpenSection(openSection === "basics" ? "experience" : "basics")}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <Field
              label="Full name"
              value={resume.basics.fullName}
              onChange={(v) => updateBasics("fullName", v)}
              placeholder="Elena Lin"
            />
            <Field
              label="Location"
              value={resume.basics.location}
              onChange={(v) => updateBasics("location", v)}
              placeholder="San Francisco, CA"
            />
            <div className="col-span-2">
              <Field
                label="Headline"
                value={resume.basics.headline}
                onChange={(v) => updateBasics("headline", v)}
                placeholder="Staff Product Engineer — Web Systems & Applied AI"
              />
            </div>
            <Field
              label="Email"
              value={resume.basics.email}
              onChange={(v) => updateBasics("email", v)}
              placeholder="you@domain.com"
            />
            <Field
              label="Phone"
              value={resume.basics.phone}
              onChange={(v) => updateBasics("phone", v)}
              placeholder="(415) 555-0192"
            />
            <Field
              label="Website"
              value={resume.basics.website}
              onChange={(v) => updateBasics("website", v)}
              placeholder="yourdomain.dev"
            />
            <Field
              label="GitHub"
              value={resume.basics.github}
              onChange={(v) => updateBasics("github", v)}
              placeholder="github.com/handle"
            />
            <div className="col-span-2">
              <Field
                label="LinkedIn"
                value={resume.basics.linkedin}
                onChange={(v) => updateBasics("linkedin", v)}
                placeholder="linkedin.com/in/handle"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-black/45">
                Summary (keep under 240 chars)
              </label>
              <textarea
                rows={3}
                value={resume.basics.summary}
                onChange={(e) => updateBasics("summary", e.target.value)}
                placeholder="2 crisp lines summarizing domain, scope, and signature proof."
                className="w-full rounded-lg border border-black/[0.08] bg-[#fafafa] px-2.5 py-2 text-[12.5px] leading-relaxed text-[#141414] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </AccordionSection>

        <AccordionSection
          title={`Experience (${resume.experience.length})`}
          isOpen={openSection === "experience"}
          onToggle={() =>
            setOpenSection(openSection === "experience" ? "projects" : "experience")
          }
          action={
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenSection("experience");
                onChange({
                  ...resume,
                  experience: [
                    {
                      id: createId("exp"),
                      company: "",
                      role: "",
                      location: "",
                      startDate: "",
                      endDate: "Present",
                      bullets: [""],
                    },
                    ...resume.experience,
                  ],
                });
              }}
              className="pressable inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#141414] hover:bg-black/5"
            >
              <Plus className="h-3 w-3" />
              Add role
            </button>
          }
        >
          <div className="space-y-3">
            {resume.experience.map((exp, expIdx) => (
              <div
                key={exp.id}
                className="rounded-lg border border-black/[0.06] bg-[#fafafa] p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-medium text-black/50">
                    {exp.company || exp.role || `Role ${expIdx + 1}`}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <IconButton
                      disabled={expIdx === 0}
                      onClick={() =>
                        onChange({
                          ...resume,
                          experience: moveItem(resume.experience, expIdx, -1),
                        })
                      }
                      label="Move up"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </IconButton>
                    <IconButton
                      disabled={expIdx === resume.experience.length - 1}
                      onClick={() =>
                        onChange({
                          ...resume,
                          experience: moveItem(resume.experience, expIdx, 1),
                        })
                      }
                      label="Move down"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </IconButton>
                    <IconButton
                      onClick={() =>
                        onChange({
                          ...resume,
                          experience: resume.experience.filter((item) => item.id !== exp.id),
                        })
                      }
                      label="Delete role"
                      danger
                    >
                      <Trash2 className="h-3 w-3" />
                    </IconButton>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Field
                    label="Company"
                    value={exp.company}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, company: v } : item
                        ),
                      })
                    }
                  />
                  <Field
                    label="Role"
                    value={exp.role}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, role: v } : item
                        ),
                      })
                    }
                  />
                  <Field
                    label="Start"
                    value={exp.startDate}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, startDate: v } : item
                        ),
                      })
                    }
                    placeholder="2023"
                  />
                  <Field
                    label="End"
                    value={exp.endDate}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, endDate: v } : item
                        ),
                      })
                    }
                    placeholder="Present"
                  />
                  <Field
                    label="Location"
                    value={exp.location}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, location: v } : item
                        ),
                      })
                    }
                    placeholder="San Francisco, CA"
                  />
                  <Field
                    label="Company URL"
                    value={exp.url || ""}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, url: v } : item
                        ),
                      })
                    }
                    placeholder="company.com"
                  />
                  <div className="col-span-2">
                    <Field
                      label="Tech Stack (shown in monospace under role)"
                      value={exp.stack || ""}
                      onChange={(v) =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id ? { ...item, stack: v } : item
                          ),
                        })
                      }
                      placeholder="TypeScript(React)/NodeJS/PostgreSQL/AWS"
                    />
                  </div>
                  <div className="col-span-2">
                    <Field
                      label="Company Note (optional, e.g. Acquired by...)"
                      value={exp.companyNote || ""}
                      onChange={(v) =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id ? { ...item, companyNote: v } : item
                          ),
                        })
                      }
                      placeholder="Acquired by L'Oréal on Mar 2018"
                    />
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-black/45">
                      Bullets
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id
                              ? { ...item, bullets: [...item.bullets, ""] }
                              : item
                          ),
                        })
                      }
                      className="pressable inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#141414] hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      Add bullet
                    </button>
                  </div>

                  {exp.bullets.map((bullet, bIdx) => {
                    const sharpenKey = `exp:${exp.id}:${bIdx}`;
                    const isSharpening = sharpen?.key === sharpenKey;

                    return (
                      <div key={bIdx} className="space-y-1.5">
                        <div className="flex items-start gap-1.5">
                          <textarea
                            rows={2}
                            value={bullet}
                            onChange={(e) =>
                              onChange({
                                ...resume,
                                experience: resume.experience.map((item) => {
                                  if (item.id !== exp.id) return item;
                                  const next = [...item.bullets];
                                  next[bIdx] = e.target.value;
                                  return { ...item, bullets: next };
                                }),
                              })
                            }
                            placeholder="Shipped X using Y, improving Z..."
                            className="w-full rounded-md border border-black/[0.08] bg-white px-2.5 py-1.5 text-[12px] leading-relaxed text-[#141414] focus:border-[#141413] focus:outline-none"
                          />
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              title="Sharpen bullet with AI (zero clichés)"
                              onClick={() =>
                                handleSharpenBullet(sharpenKey, bullet, {
                                  company: exp.company,
                                  role: exp.role,
                                })
                              }
                              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-black/[0.08] bg-white text-[#141414] hover:border-[#141413]"
                            >
                              {isSharpening && sharpen.loading ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              title="Remove bullet"
                              onClick={() =>
                                onChange({
                                  ...resume,
                                  experience: resume.experience.map((item) =>
                                    item.id === exp.id
                                      ? {
                                          ...item,
                                          bullets: item.bullets.filter((_, idx) => idx !== bIdx),
                                        }
                                      : item
                                  ),
                                })
                              }
                              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-black/40 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {isSharpening && !sharpen.loading && (
                          <SharpenDrawer
                            state={sharpen}
                            onClose={() => setSharpen(null)}
                            onPick={(text) => {
                              onChange({
                                ...resume,
                                experience: resume.experience.map((item) => {
                                  if (item.id !== exp.id) return item;
                                  const next = [...item.bullets];
                                  next[bIdx] = text;
                                  return { ...item, bullets: next };
                                }),
                              });
                              setSharpen(null);
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>

        <AccordionSection
          title={`Projects (${resume.projects.length})`}
          isOpen={openSection === "projects"}
          onToggle={() =>
            setOpenSection(openSection === "projects" ? "education" : "projects")
          }
          action={
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenSection("projects");
                onChange({
                  ...resume,
                  projects: [
                    ...resume.projects,
                    {
                      id: createId("proj"),
                      name: "",
                      subtitle: "",
                      date: "",
                      url: "",
                      bullets: [""],
                    },
                  ],
                });
              }}
              className="pressable inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#141414] hover:bg-black/5"
            >
              <Plus className="h-3 w-3" />
              Add project
            </button>
          }
        >
          <div className="space-y-3">
            {resume.projects.map((proj, pIdx) => (
              <div
                key={proj.id}
                className="rounded-lg border border-black/[0.06] bg-[#fafafa] p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-medium text-black/50">
                    {proj.name || `Project ${pIdx + 1}`}
                  </span>
                  <IconButton
                    onClick={() =>
                      onChange({
                        ...resume,
                        projects: resume.projects.filter((p) => p.id !== proj.id),
                      })
                    }
                    label="Delete project"
                    danger
                  >
                    <Trash2 className="h-3 w-3" />
                  </IconButton>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Field
                    label="Name"
                    value={proj.name}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, name: v } : p
                        ),
                      })
                    }
                  />
                  <Field
                    label="Year"
                    value={proj.date}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, date: v } : p
                        ),
                      })
                    }
                  />
                  <Field
                    label="Subtitle"
                    value={proj.subtitle}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, subtitle: v } : p
                        ),
                      })
                    }
                  />
                  <Field
                    label="URL"
                    value={proj.url}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, url: v } : p
                        ),
                      })
                    }
                  />
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {proj.bullets.map((bullet, bIdx) => (
                    <textarea
                      key={bIdx}
                      rows={2}
                      value={bullet}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          projects: resume.projects.map((p) => {
                            if (p.id !== proj.id) return p;
                            const next = [...p.bullets];
                            next[bIdx] = e.target.value;
                            return { ...p, bullets: next };
                          }),
                        })
                      }
                      placeholder="What makes this project worth clicking?"
                      className="w-full rounded-md border border-black/[0.08] bg-white px-2.5 py-1.5 text-[12px] leading-relaxed text-[#141414] focus:border-[#141413] focus:outline-none"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, bullets: [...p.bullets, ""] } : p
                        ),
                      })
                    }
                    className="pressable inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#141414] hover:underline"
                  >
                    <Plus className="h-3 w-3" />
                    Add bullet
                  </button>
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>

        <AccordionSection
          title={`Education (${resume.education.length})`}
          isOpen={openSection === "education"}
          onToggle={() =>
            setOpenSection(openSection === "education" ? "skills" : "education")
          }
          action={
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenSection("education");
                onChange({
                  ...resume,
                  education: [
                    ...resume.education,
                    {
                      id: createId("edu"),
                      school: "",
                      degree: "",
                      location: "",
                      startDate: "",
                      endDate: "",
                      details: "",
                    },
                  ],
                });
              }}
              className="pressable inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#141414] hover:bg-black/5"
            >
              <Plus className="h-3 w-3" />
              Add school
            </button>
          }
        >
          <div className="space-y-3">
            {resume.education.map((edu) => (
              <div
                key={edu.id}
                className="rounded-lg border border-black/[0.06] bg-[#fafafa] p-3"
              >
                <div className="mb-2 flex justify-end">
                  <IconButton
                    onClick={() =>
                      onChange({
                        ...resume,
                        education: resume.education.filter((e) => e.id !== edu.id),
                      })
                    }
                    label="Delete education"
                    danger
                  >
                    <Trash2 className="h-3 w-3" />
                  </IconButton>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Field
                    label="School"
                    value={edu.school}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((e) =>
                          e.id === edu.id ? { ...e, school: v } : e
                        ),
                      })
                    }
                  />
                  <Field
                    label="School URL"
                    value={edu.url || ""}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((e) =>
                          e.id === edu.id ? { ...e, url: v } : e
                        ),
                      })
                    }
                    placeholder="uwaterloo.ca"
                  />
                  <div className="col-span-2">
                    <Field
                      label="Degree"
                      value={edu.degree}
                      onChange={(v) =>
                        onChange({
                          ...resume,
                          education: resume.education.map((e) =>
                            e.id === edu.id ? { ...e, degree: v } : e
                          ),
                        })
                      }
                    />
                  </div>
                  <Field
                    label="Start"
                    value={edu.startDate}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((e) =>
                          e.id === edu.id ? { ...e, startDate: v } : e
                        ),
                      })
                    }
                  />
                  <Field
                    label="End"
                    value={edu.endDate}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((e) =>
                          e.id === edu.id ? { ...e, endDate: v } : e
                        ),
                      })
                    }
                  />
                  <div className="col-span-2">
                    <Field
                      label="Details (GPA, honors, coursework)"
                      value={edu.details}
                      onChange={(v) =>
                        onChange({
                          ...resume,
                          education: resume.education.map((e) =>
                            e.id === edu.id ? { ...e, details: v } : e
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>

        <AccordionSection
          title={`Skills (${resume.skills.length})`}
          isOpen={openSection === "skills"}
          onToggle={() =>
            setOpenSection(openSection === "skills" ? "basics" : "skills")
          }
          action={
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenSection("skills");
                onChange({
                  ...resume,
                  skills: [
                    ...resume.skills,
                    { id: createId("sk"), category: "Tools", items: [] },
                  ],
                });
              }}
              className="pressable inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#141414] hover:bg-black/5"
            >
              <Plus className="h-3 w-3" />
              Add group
            </button>
          }
        >
          <div className="space-y-2.5">
            {resume.skills.map((group) => (
              <div
                key={group.id}
                className="flex items-start gap-2 rounded-lg border border-black/[0.06] bg-[#fafafa] p-2.5"
              >
                <div className="grid flex-1 grid-cols-[110px_1fr] gap-2">
                  <Field
                    label="Category"
                    value={group.category}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        skills: resume.skills.map((s) =>
                          s.id === group.id ? { ...s, category: v } : s
                        ),
                      })
                    }
                  />
                  <Field
                    label="Comma-separated"
                    value={group.items.join(", ")}
                    onChange={(v) =>
                      onChange({
                        ...resume,
                        skills: resume.skills.map((s) =>
                          s.id === group.id
                            ? {
                                ...s,
                                items: v
                                  .split(",")
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              }
                            : s
                        ),
                      })
                    }
                  />
                </div>
                <IconButton
                  onClick={() =>
                    onChange({
                      ...resume,
                      skills: resume.skills.filter((s) => s.id !== group.id),
                    })
                  }
                  label="Delete group"
                  danger
                >
                  <Trash2 className="h-3 w-3" />
                </IconButton>
              </div>
            ))}
          </div>
        </AccordionSection>
      </div>
    </div>
  );
}

function AccordionSection({
  title,
  isOpen,
  onToggle,
  action,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-black/[0.07] bg-white">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
        className="flex cursor-pointer items-center justify-between px-3.5 py-2.5 select-none"
      >
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#141414]">
          {isOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-black/50" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-black/50" />
          )}
          {title}
        </div>
        {action}
      </div>
      {isOpen && <div className="border-t border-black/[0.06] px-3.5 py-3">{children}</div>}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-black/45">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-black/[0.08] bg-white px-2.5 py-1.5 text-[12px] text-[#141414] placeholder:text-[#a8a59c] focus:border-[#141413] focus:outline-none"
      />
    </label>
  );
}

function IconButton({
  children,
  onClick,
  label,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "pressable inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded disabled:cursor-not-allowed disabled:opacity-30",
        danger
          ? "text-black/40 hover:bg-rose-50 hover:text-rose-700"
          : "text-black/50 hover:bg-black/5 hover:text-[#141414]"
      )}
    >
      {children}
    </button>
  );
}

function SharpenDrawer({
  state,
  onPick,
  onClose,
}: {
  state: SharpenState;
  onPick: (text: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="rounded-lg border border-[#d7d4ca] bg-white p-2.5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-black/50">
          Pick a sharper rewrite
        </span>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded p-0.5 text-black/40 hover:text-[#141414]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {state.error ? (
        <p className="text-[12px] text-rose-700">{state.error}</p>
      ) : (
        <div className="space-y-1.5">
          {state.variants.map((v, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onPick(v.text)}
              className="pressable block w-full cursor-pointer rounded-md border border-[#eceae2] bg-[#fafafa] p-2 text-left hover:border-[#141413] hover:bg-white"
            >
              <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-black/45">
                {v.angle}
              </span>
              <p className="mt-0.5 text-[12px] leading-snug text-[#141414]">
                {v.text}
              </p>
            </button>
          ))}
          {state.missingProofQuestion && (
            <p className="pt-1 font-mono text-[10.5px] text-amber-800">
              To make this 2x stronger: {state.missingProofQuestion}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
