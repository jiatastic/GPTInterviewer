"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileUp,
  ScanText,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { CraftTemplate } from "@/components/templates/craft-template";
import { MinimalTemplate } from "@/components/templates/minimal-template";
import { SwissTemplate } from "@/components/templates/swiss-template";
import { EditorialTemplate } from "@/components/templates/editorial-template";
import { AtsXraySheet } from "@/components/templates/ats-xray-sheet";
import { STARTER_PRESETS } from "@/lib/sample-resumes";
import { runTasteLint } from "@/lib/taste-lint";
import { AccentId, ResumeData, TemplateId } from "@/types/resume";
import { cn } from "@/lib/utils";

type RoleFilter = "all" | "engineering" | "design" | "ml";

interface DemoTransform {
  id: string;
  label: string;
  messyInput: string;
  question: string;
  answer: string;
  resultBullet: string;
  roleIndex: number;
  bulletIndex: number;
}

const DEMO_TRANSFORMS: DemoTransform[] = [
  {
    id: "checkout",
    label: "Checkout rewrite",
    messyInput: "Worked on improving checkout speed and mobile conversion",
    question: "What was the bundle size or latency before vs. after, and how much revenue moved?",
    answer: "Bundle dropped 142KB → 48KB, tax calc 86% faster, mobile conversion +3.8 pts (~$29M GMV).",
    resultBullet:
      "Led the one-click checkout redesign across 18 currencies, cutting bundle size from 142KB to 48KB and lifting mobile conversion +3.8 pts (+$29M GMV).",
    roleIndex: 1,
    bulletIndex: 0,
  },
  {
    id: "sync",
    label: "Client sync engine",
    messyInput: "Responsible for making the workspace load faster for teams",
    question: "What architecture changed, what was the cold load before/after, and how many teams felt it?",
    answer: "IndexedDB + delta snapshots. Load went 2.4s → 310ms for ~180K weekly active teams.",
    resultBullet:
      "Re-architected client sync with IndexedDB and delta snapshots, cutting cold workspace load from 2.4s to 310ms across 180K weekly active teams.",
    roleIndex: 0,
    bulletIndex: 0,
  },
  {
    id: "ai-diff",
    label: "AI diff workflow",
    messyInput: "Leveraged cutting-edge LLMs to create seamless AI workflows",
    question: "Forget 'cutting-edge' — did users actually accept suggestions, and what happened to token cost?",
    answer: "Structured tool calls lifted acceptance 19% → 54% and cut median token spend 41%.",
    resultBullet:
      "Built an inline AI diff workflow with structured tool calls, raising suggestion acceptance from 19% to 54% while cutting median token cost by 41%.",
    roleIndex: 0,
    bulletIndex: 1,
  },
];

const SLOP_RESUME: ResumeData = {
  ...STARTER_PRESETS[0].data,
  experience: [
    {
      ...STARTER_PRESETS[0].data.experience[0],
      bullets: [
        "Spearheaded cross-functional synergy to leverage cutting-edge browser storage technologies, resulting in seamless workspace performance improvements.",
        "Responsible for developing dynamic AI-driven workflows utilizing modern LLMs to foster transformative user engagement across the platform.",
        "Worked on robust TypeScript SDKs and assisted with enterprise webhook infrastructure in a fast-paced environment.",
      ],
    },
    {
      ...STARTER_PRESETS[0].data.experience[1],
      bullets: [
        "Helped with redesigning the global checkout experience to deliver a holistic and seamless customer journey.",
        "Worked on frontend optimization initiatives and collaborated with stakeholders to elevate conversion metrics.",
      ],
    },
    STARTER_PRESETS[0].data.experience[2],
  ],
};

interface GalleryCardItem {
  id: string;
  template: TemplateId;
  accent: AccentId;
  showSummary: boolean;
  category: Exclude<RoleFilter, "all">;
  title: string;
  subtitle: string;
  tag: string;
  data: ResumeData;
}

const GALLERY_CARDS: GalleryCardItem[] = [
  {
    id: "craft-eng",
    template: "craft",
    accent: "cobalt",
    showSummary: false,
    category: "engineering",
    title: "Craft",
    subtitle: "Elena Lin · Staff Software Engineer",
    tag: "signature",
    data: STARTER_PRESETS[0].data,
  },
  {
    id: "editorial-design",
    template: "editorial",
    accent: "obsidian",
    showSummary: true,
    category: "design",
    title: "Editorial",
    subtitle: "Marcus Vance · Staff Product Designer",
    tag: "monograph",
    data: STARTER_PRESETS[1].data,
  },
  {
    id: "swiss-ml",
    template: "swiss",
    accent: "obsidian",
    showSummary: false,
    category: "ml",
    title: "Swiss",
    subtitle: "Daniel Park · ML Systems Engineer",
    tag: "high-density",
    data: STARTER_PRESETS[2].data,
  },
  {
    id: "minimal-eng",
    template: "minimal",
    accent: "slate",
    showSummary: true,
    category: "engineering",
    title: "Minimal",
    subtitle: "Elena Lin · Read.cv Lineage",
    tag: "ats 100%",
    data: STARTER_PRESETS[0].data,
  },
];

export function LandingPage() {
  const [heroQuality, setHeroQuality] = useState<"taste" | "slop">("taste");
  const [heroTemplate, setHeroTemplate] = useState<TemplateId>("craft");
  const [heroAts, setHeroAts] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState<string>("checkout");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [activeSection, setActiveSection] = useState("stage");

  const activeDemo =
    DEMO_TRANSFORMS.find((d) => d.id === activeDemoId) || DEMO_TRANSFORMS[0];

  const heroResume: ResumeData =
    heroQuality === "slop" ? SLOP_RESUME : STARTER_PRESETS[0].data;

  const heroDesign = {
    template: heroTemplate,
    density: "compact" as const,
    accent: (heroTemplate === "craft" ? "cobalt" : "obsidian") as AccentId,
    paperSize: "letter" as const,
    showSummary: heroTemplate === "minimal" || heroTemplate === "editorial",
  };

  const heroLint = runTasteLint(heroResume, heroDesign.showSummary);

  const visibleGallery =
    roleFilter === "all"
      ? GALLERY_CARDS
      : GALLERY_CARDS.filter((c) => c.category === roleFilter);

  return (
    <div className="min-h-screen bg-white text-[#141414]">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[208px] shrink-0 flex-col justify-between border-r border-black/[0.06] bg-white px-5 py-6 md:flex">
          <div className="space-y-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#141414]"
            >
              <BrandMark size={24} />
              <span className="text-[14px] font-semibold tracking-[-0.025em]">
                GPTInterviewer
              </span>
            </Link>

            <nav className="space-y-7">
              <div className="space-y-0.5">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                  Index
                </div>
                {[
                  { id: "stage", label: "Interactive Demo" },
                  { id: "gallery", label: "Templates" },
                  { id: "pricing", label: "Pricing" },
                ].map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => setActiveSection(item.id)}
                      className={cn(
                        "flex items-center justify-between py-1.5 text-[13.5px] transition-colors",
                        active
                          ? "font-medium text-[#141414]"
                          : "text-black/48 hover:text-[#141414]"
                      )}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a00]" />
                      )}
                    </a>
                  );
                })}
              </div>

              <div className="space-y-0.5">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                  Filter Gallery
                </div>
                {(
                  [
                    { id: "all", label: "All roles", count: "04" },
                    { id: "engineering", label: "Engineering", count: "02" },
                    { id: "design", label: "Design", count: "01" },
                    { id: "ml", label: "AI / ML", count: "01" },
                  ] as { id: RoleFilter; label: string; count: string }[]
                ).map((f) => {
                  const selected = roleFilter === f.id;
                  return (
                    <a
                      key={f.id}
                      href="#gallery"
                      onClick={() => {
                        setRoleFilter(f.id);
                        setActiveSection("gallery");
                      }}
                      className={cn(
                        "flex items-center justify-between py-1.5 text-[13px] transition-colors",
                        selected
                          ? "font-medium text-[#141414]"
                          : "text-black/48 hover:text-[#141414]"
                      )}
                    >
                      <span>{f.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[10px] tabular-nums",
                          selected ? "text-[#ff5a00]" : "text-black/30"
                        )}
                      >
                        {f.count}
                      </span>
                    </a>
                  );
                })}
              </div>

              <div className="space-y-0.5">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                  Studio
                </div>
                <Link
                  href="/studio"
                  className="flex items-center justify-between py-1.5 text-[13px] text-black/55 hover:text-[#141414]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    Builder
                    <span className="rounded bg-[#ff5a00]/12 px-1.5 py-0.5 font-mono text-[9px] font-medium text-[#d94c00]">
                      live
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/30" />
                </Link>
                <Link
                  href="/studio?import=1"
                  className="flex items-center justify-between py-1.5 text-[13px] text-black/55 hover:text-[#141414]"
                >
                  <span>Import PDF</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/30" />
                </Link>
              </div>
            </nav>
          </div>

          <div className="space-y-2">
            <Link
              href="/studio"
              className="pressable flex w-full items-center justify-center gap-1.5 rounded-full bg-[#141414] px-4 py-2.5 text-[12.5px] font-medium text-white hover:bg-[#2a2a2a]"
            >
              Open Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <div className="text-center font-mono text-[10px] text-black/35">
              free PDF · zero watermarks
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black/[0.06] bg-white/90 px-5 py-3.5 backdrop-blur-md md:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <BrandMark size={20} />
              <span className="text-[14px] font-semibold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>
            <Link
              href="/studio"
              className="pressable rounded-full bg-[#141414] px-3.5 py-1.5 text-[12px] font-medium text-white"
            >
              Open Studio
            </Link>
          </header>

          <main className="mx-auto max-w-[1160px] px-6 pt-10 pb-24 sm:px-10 lg:px-14 lg:pt-12">
            <section id="stage" className="scroll-mt-8">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <h1 className="text-[38px] font-medium tracking-[-0.045em] leading-[1.02] text-[#141414] sm:text-[54px]">
                    Resumes with taste.
                  </h1>
                  <p className="mt-3 max-w-[500px] text-[15.5px] leading-[1.55] text-black/52">
                    An AI interviewer pulls real numbers out of your work, deletes every cliché, and typesets a 1-page resume that passes ATS at 100%.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    href="/studio?import=1"
                    className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#f4f4f4] px-4 py-2.5 text-[13px] font-medium text-[#141414] hover:bg-[#eaeaea]"
                  >
                    <FileUp className="h-3.5 w-3.5 text-black/55" />
                    Drop PDF
                  </Link>
                  <Link
                    href="/studio"
                    className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#141414] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#2a2a2a]"
                  >
                    Open Studio
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-8 overflow-hidden rounded-3xl border border-black/[0.07] bg-[#f6f6f6]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] bg-white/80 px-5 py-3 backdrop-blur-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-full bg-[#f2f2f2] p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setHeroQuality("slop");
                          setHeroAts(false);
                        }}
                        className={cn(
                          "pressable cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium",
                          heroQuality === "slop"
                            ? "bg-white text-rose-700 shadow-xs"
                            : "text-black/50 hover:text-[#141414]"
                        )}
                      >
                        Before · AI Slop
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroQuality("taste");
                          setHeroAts(false);
                        }}
                        className={cn(
                          "pressable cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium",
                          heroQuality === "taste"
                            ? "bg-[#141414] text-white"
                            : "text-black/50 hover:text-[#141414]"
                        )}
                      >
                        After · Interviewed
                      </button>
                    </div>

                    <span className="hidden h-4 w-px bg-black/[0.08] sm:inline-block" />

                    <div className="inline-flex rounded-full border border-black/[0.06] bg-white p-0.5">
                      {(["craft", "minimal", "swiss", "editorial"] as TemplateId[]).map(
                        (tpl) => {
                          const active = !heroAts && heroTemplate === tpl;
                          return (
                            <button
                              key={tpl}
                              type="button"
                              onClick={() => {
                                setHeroAts(false);
                                setHeroTemplate(tpl);
                              }}
                              className={cn(
                                "pressable cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium capitalize",
                                active
                                  ? "bg-[#141414] text-white"
                                  : "text-black/50 hover:text-[#141414]"
                              )}
                            >
                              {tpl}
                            </button>
                          );
                        }
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setHeroAts((v) => !v)}
                      className={cn(
                        "pressable inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                        heroAts
                          ? "border-[#141414] bg-[#141414] text-white"
                          : "border-black/[0.07] bg-white text-black/60 hover:text-[#141414]"
                      )}
                    >
                      <ScanText className="h-3 w-3" />
                      ATS X-Ray
                    </button>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                    <span className="text-black/45">
                      Taste{" "}
                      <strong
                        className={cn(
                          "font-semibold",
                          heroLint.score >= 85
                            ? "text-emerald-700"
                            : "text-rose-600"
                        )}
                      >
                        {heroLint.score}/100
                      </strong>
                    </span>
                    <span className="text-black/45">
                      Clichés{" "}
                      <strong
                        className={cn(
                          "font-semibold",
                          heroLint.clicheCount === 0
                            ? "text-emerald-700"
                            : "text-rose-600"
                        )}
                      >
                        {heroLint.clicheCount}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[330px_1fr] lg:p-7">
                  <div className="flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-black/45">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a00]" />
                          How the interviewer works
                        </span>
                        <span className="font-mono text-[10px] text-black/35">
                          Click a prompt
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {DEMO_TRANSFORMS.map((demo) => {
                          const selected = demo.id === activeDemo.id;
                          return (
                            <button
                              key={demo.id}
                              type="button"
                              onClick={() => {
                                setActiveDemoId(demo.id);
                                setHeroQuality("taste");
                                setHeroAts(false);
                              }}
                              className={cn(
                                "pressable cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium",
                                selected
                                  ? "bg-[#141414] text-white"
                                  : "bg-white text-black/60 ring-1 ring-black/[0.06] hover:text-[#141414]"
                              )}
                            >
                              {demo.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-2.5 rounded-2xl border border-black/[0.06] bg-white p-4 text-[12.5px] leading-relaxed">
                        <div>
                          <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-black/35">
                            Your rough note
                          </div>
                          <p className="mt-1 text-black/55">
                            “{activeDemo.messyInput}”
                          </p>
                        </div>

                        <div className="border-t border-black/[0.05] pt-2.5">
                          <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#d94c00]">
                            Interviewer asks
                          </div>
                          <p className="mt-1 text-[#141414]">
                            {activeDemo.question}
                          </p>
                        </div>

                        <div className="border-t border-black/[0.05] pt-2.5">
                          <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-black/35">
                            You reply
                          </div>
                          <p className="mt-1 text-black/70">
                            “{activeDemo.answer}”
                          </p>
                        </div>

                        <div className="rounded-xl bg-emerald-50/80 p-2.5">
                          <div className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-emerald-800">
                            <Sparkles className="h-2.5 w-2.5" />
                            1-click resume patch
                          </div>
                          <p className="mt-1 font-medium text-[#141414]">
                            {activeDemo.resultBullet}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/studio?template=${heroTemplate}`}
                      className="pressable flex items-center justify-between rounded-2xl bg-[#141414] px-4 py-3 text-[13px] font-medium text-white hover:bg-[#2a2a2a]"
                    >
                      <span>Try this on your resume</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="relative h-[470px] overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-[0_20px_50px_-28px_rgba(0,0,0,0.22)]">
                    <div
                      className="origin-top-left transition-opacity duration-200"
                      style={{
                        width: "816px",
                        transform: "scale(0.76)",
                      }}
                    >
                      {heroAts ? (
                        <AtsXraySheet data={heroResume} design={heroDesign} />
                      ) : (
                        <>
                          {heroTemplate === "craft" && (
                            <CraftTemplate data={heroResume} design={heroDesign} />
                          )}
                          {heroTemplate === "minimal" && (
                            <MinimalTemplate data={heroResume} design={heroDesign} />
                          )}
                          {heroTemplate === "swiss" && (
                            <SwissTemplate data={heroResume} design={heroDesign} />
                          )}
                          {heroTemplate === "editorial" && (
                            <EditorialTemplate data={heroResume} design={heroDesign} />
                          )}
                        </>
                      )}
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/80 to-transparent" />
                  </div>
                </div>
              </div>
            </section>

            <section id="gallery" className="mt-20 scroll-mt-10">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="text-[15px] font-medium tracking-[-0.015em] text-[#141414]">
                    Template Gallery
                  </h2>
                  <span className="font-mono text-[11px] text-black/35">
                    {String(visibleGallery.length).padStart(2, "0")} shown · vector PDF + standalone HTML
                  </span>
                </div>

                <div className="flex items-center gap-1 md:hidden">
                  {(["all", "engineering", "design", "ml"] as RoleFilter[]).map(
                    (f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setRoleFilter(f)}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] capitalize",
                          roleFilter === f
                            ? "bg-[#141414] text-white"
                            : "bg-[#f4f4f4] text-black/55"
                        )}
                      >
                        {f}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {visibleGallery.map((card) => {
                  const cardDesign = {
                    template: card.template,
                    density: "balanced" as const,
                    accent: card.accent,
                    paperSize: "letter" as const,
                    showSummary: card.showSummary,
                  };
                  return (
                    <Link
                      key={card.id}
                      href={`/studio?template=${card.template}`}
                      className="gallery-card group block rounded-2xl border border-black/[0.06] bg-[#f7f7f7] p-5 pb-4"
                    >
                      <div className="relative h-[330px] overflow-hidden rounded-xl border border-black/[0.06] bg-white shadow-[0_8px_24px_-14px_rgba(0,0,0,0.12)]">
                        <div
                          className="pointer-events-none origin-top-left select-none"
                          style={{
                            width: "816px",
                            transform: "scale(0.56)",
                          }}
                        >
                          {card.template === "craft" && (
                            <CraftTemplate data={card.data} design={cardDesign} />
                          )}
                          {card.template === "minimal" && (
                            <MinimalTemplate data={card.data} design={cardDesign} />
                          )}
                          {card.template === "swiss" && (
                            <SwissTemplate data={card.data} design={cardDesign} />
                          )}
                          {card.template === "editorial" && (
                            <EditorialTemplate data={card.data} design={cardDesign} />
                          )}
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white via-white/75 to-transparent" />
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-3 px-0.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-medium text-[#141414]">
                              {card.title}
                            </span>
                            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.04em] text-black/48 ring-1 ring-black/[0.06]">
                              {card.tag}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] text-black/48">
                            {card.subtitle}
                          </p>
                        </div>

                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#141414] ring-1 ring-black/[0.06] transition-colors group-hover:bg-[#141414] group-hover:text-white">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section id="pricing" className="mt-24 scroll-mt-10">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.08] pb-5">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#ff5a00]">
                    Pricing
                  </div>
                  <h2 className="mt-1.5 text-[28px] font-medium tracking-[-0.035em] text-[#141414]">
                    Free to export. Pay only for hosted AI.
                  </h2>
                </div>
                <p className="max-w-[360px] text-[13px] leading-relaxed text-black/50">
                  No $2.95 trial traps. No watermarked downloads. Export clean vector PDFs forever on Free.
                </p>
              </div>

              <div className="divide-y divide-black/[0.07] border-b border-black/[0.07]">
                <PricingRow
                  name="Free"
                  price="$0"
                  cadence="forever"
                  summary="All 4 templates, unlimited unwatermarked PDF & HTML exports, offline Taste Lint, ATS X-Ray, and BYOK AI."
                  cta="Open Studio"
                  href="/studio"
                />
                <PricingRow
                  name="Job Search Pass"
                  badge="one-time · never renews"
                  price="$39"
                  cadence="90 days"
                  featured
                  summary="Hosted Claude Sonnet & GPT-4.1 Interviewer (no key required), unlimited Master → JD Variants, drag-drop PDF import, 6-sec Recruiter Scan."
                  cta="Get 90-Day Pass"
                  href="/studio?plan=pass"
                />
                <PricingRow
                  name="Pro"
                  price="$12"
                  cadence="/ month"
                  summary="Everything in Pass plus hosted yourname.cv Read.cv-style web profile, cloud sync, and instant 1-click cancel."
                  cta="Start Pro"
                  href="/studio?plan=pro"
                />
              </div>
            </section>

            <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 text-[12px] text-black/45">
              <div className="inline-flex items-center gap-2 text-[#141414]">
                <BrandMark size={16} />
                <span className="font-medium">GPTInterviewer</span>
              </div>
              <div className="flex items-center gap-5 font-mono text-[11px]">
                <Link href="/studio" className="hover:text-[#141414]">
                  Studio
                </Link>
                <Link href="/studio?mode=ats" className="hover:text-[#141414]">
                  ATS X-Ray
                </Link>
                <Link href="/studio?import=1" className="hover:text-[#141414]">
                  Import PDF
                </Link>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

function PricingRow({
  name,
  badge,
  price,
  cadence,
  summary,
  cta,
  href,
  featured,
}: {
  name: string;
  badge?: string;
  price: string;
  cadence: string;
  summary: string;
  cta: string;
  href: string;
  featured?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-4 py-6 md:grid-cols-[200px_140px_1fr_auto]">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-medium text-[#141414]">{name}</span>
          {featured && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a00]" />
          )}
        </div>
        {badge && (
          <div className="mt-0.5 font-mono text-[10px] text-[#d94c00]">
            {badge}
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="text-[28px] font-medium tracking-[-0.03em] text-[#141414] tabular-nums">
          {price}
        </span>
        <span className="font-mono text-[11px] text-black/40">{cadence}</span>
      </div>

      <p className="flex items-start gap-2 text-[13px] leading-relaxed text-black/58">
        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black/40" />
        <span>{summary}</span>
      </p>

      <Link
        href={href}
        className={cn(
          "pressable inline-flex items-center justify-center rounded-full px-4 py-2 text-[12.5px] font-medium whitespace-nowrap",
          featured
            ? "bg-[#141414] text-white hover:bg-[#2a2a2a]"
            : "bg-[#f4f4f4] text-[#141414] hover:bg-[#eaeaea]"
        )}
      >
        {cta}
      </Link>
    </div>
  );
}
