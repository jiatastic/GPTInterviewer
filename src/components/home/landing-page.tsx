"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  FileUp,
  GitBranch,
  MessageSquareText,
  ScanText,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { ScaledResumeFrame } from "@/components/templates/scaled-resume-frame";
import { STARTER_PRESETS } from "@/lib/sample-resumes";
import { runTasteLint } from "@/lib/taste-lint";
import { AccentId, ResumeData, TemplateId } from "@/types/resume";
import { cn } from "@/lib/utils";
import { ComparisonResumeStage } from "./comparison-resume-stage";
import { SelectedPlan, UpgradeModal } from "./upgrade-modal";

type RoleFilter = "all" | "engineering" | "design" | "ml" | "product";

interface DemoTransform {
  id: string;
  label: string;
  messyInput: string;
  question: string;
  answer: string;
  resultBullet: string;
}

const DEMO_TRANSFORMS: DemoTransform[] = [
  {
    id: "checkout",
    label: "Checkout rewrite",
    messyInput: "Worked on improving checkout speed and mobile conversion",
    question:
      "What changed under the hood, what was the before/after latency, and how much revenue moved?",
    answer:
      "Bundle dropped 142KB → 48KB, tax calc 86% faster, mobile conversion +3.8 pts (~$29M GMV).",
    resultBullet:
      "Led the one-click checkout redesign across 18 currencies, cutting bundle size from 142KB to 48KB and lifting mobile conversion +3.8 pts (+$29M GMV).",
  },
  {
    id: "sync",
    label: "Client sync engine",
    messyInput: "Responsible for making the workspace load faster for teams",
    question:
      "What architecture replaced it, what was cold load before/after, and how many active teams felt it?",
    answer:
      "IndexedDB + delta snapshots. Load went 2.4s → 310ms for ~180K weekly active teams.",
    resultBullet:
      "Re-architected client sync with IndexedDB and delta snapshots, cutting cold workspace load from 2.4s to 310ms across 180K weekly active teams.",
  },
  {
    id: "ai-diff",
    label: "AI diff workflow",
    messyInput: "Leveraged cutting-edge LLMs to create seamless AI workflows",
    question:
      "Drop 'cutting-edge' — did users actually accept suggestions, and what happened to token spend?",
    answer:
      "Structured tool calls lifted acceptance 19% → 54% and cut median token spend 41%.",
    resultBullet:
      "Built an inline AI diff workflow with structured tool calls, raising suggestion acceptance from 19% to 54% while cutting median token cost by 41%.",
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
  badge: string;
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
    subtitle: "Elena Lin — Staff Software Engineer",
    badge: "Signature",
    data: STARTER_PRESETS[0].data,
  },
  {
    id: "editorial-design",
    template: "editorial",
    accent: "obsidian",
    showSummary: true,
    category: "design",
    title: "Editorial",
    subtitle: "Marcus Vance — Staff Product Designer",
    badge: "Monograph",
    data: STARTER_PRESETS[1].data,
  },
  {
    id: "swiss-ml",
    template: "swiss",
    accent: "obsidian",
    showSummary: false,
    category: "ml",
    title: "Swiss",
    subtitle: "Daniel Park — ML Systems Engineer",
    badge: "Single-page",
    data: STARTER_PRESETS[2].data,
  },
  {
    id: "minimal-pm",
    template: "minimal",
    accent: "slate",
    showSummary: true,
    category: "product",
    title: "Minimal",
    subtitle: "Claire Sato — Head of Product",
    badge: "100% ATS",
    data: STARTER_PRESETS[3].data,
  },
];

const TARGET_COMPANIES = [
  "Stripe",
  "Linear",
  "Anthropic",
  "OpenAI",
  "Vercel",
  "Figma",
];

export function LandingPage() {
  const [splitPercent, setSplitPercent] = useState(40);
  const [heroTemplate, setHeroTemplate] = useState<TemplateId>("craft");
  const [heroAts, setHeroAts] = useState(false);
  const [activeDemoId, setActiveDemoId] = useState<string>("checkout");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [upgradePlan, setUpgradePlan] = useState<SelectedPlan | null>(null);

  const activeDemo =
    DEMO_TRANSFORMS.find((d) => d.id === activeDemoId) || DEMO_TRANSFORMS[0];

  const heroDesign = {
    template: heroTemplate,
    density: "compact" as const,
    accent: (heroTemplate === "craft" ? "cobalt" : "obsidian") as AccentId,
    paperSize: "letter" as const,
    showSummary: heroTemplate === "minimal" || heroTemplate === "editorial",
  };

  const slopLint = runTasteLint(SLOP_RESUME, heroDesign.showSummary);
  const tasteLint = runTasteLint(
    STARTER_PRESETS[0].data,
    heroDesign.showSummary
  );
  const displayedLint = splitPercent >= 65 ? slopLint : tasteLint;

  const visibleGallery =
    roleFilter === "all"
      ? GALLERY_CARDS
      : GALLERY_CARDS.filter((c) => c.category === roleFilter);

  return (
    <div className="min-h-screen bg-white text-[#191918]">
      <header className="sticky top-0 z-30 border-b border-[#dfdcd9]/60 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-7">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#191918]"
            >
              <BrandMark size={24} />
              <span className="text-[16px] font-bold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <a
                href="#how-it-works"
                className="rounded-[6px] px-3 py-1.5 text-[15px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                Product
              </a>
              <a
                href="#templates"
                className="rounded-[6px] px-3 py-1.5 text-[15px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                Templates
              </a>
              <Link
                href="/studio?mode=ats"
                className="rounded-[6px] px-3 py-1.5 text-[15px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                ATS X-Ray
              </Link>
              <a
                href="#pricing"
                className="rounded-[6px] px-3 py-1.5 text-[15px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                Pricing
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/studio?import=1"
              className="hidden rounded-[6px] px-3 py-1.5 text-[15px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4] sm:inline-flex"
            >
              Import PDF
            </Link>
            <Link
              href="/studio"
              className="pressable inline-flex items-center rounded-[8px] bg-[#0075de] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#005bab]"
            >
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-[1140px] px-5 pt-16 pb-20 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-[780px] text-center">
            <h1 className="text-[42px] font-bold leading-[1.04] tracking-[-0.035em] text-[#191918] sm:text-[64px] sm:leading-[64px] sm:tracking-[-0.132813rem]">
              One studio for resumes with actual taste.
            </h1>

            <p className="mx-auto mt-5 max-w-[600px] text-[18px] font-medium leading-[28px] tracking-[-0.0078125rem] text-[#615d59] sm:text-[20px]">
              An AI interviewer pulls real numbers out of your work, strips every cliché, and typesets a 1-page resume that passes ATS at 100%.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/studio"
                className="pressable inline-flex items-center gap-2 rounded-[8px] bg-[#0075de] px-5 py-3 text-[16px] font-semibold leading-[20px] text-white hover:bg-[#005bab]"
              >
                Build your resume free
              </Link>
              <Link
                href="/studio?import=1"
                className="pressable inline-flex items-center gap-2 rounded-[8px] bg-[#e6f3fe] px-5 py-3 text-[16px] font-semibold leading-[20px] text-[#0075de] hover:bg-[#d8ecfd]"
              >
                <FileUp className="h-4 w-4" />
                Drop existing PDF
              </Link>
            </div>
          </div>

          <div className="mt-12 overflow-hidden rounded-[16px] border border-[#dfdcd9] bg-[#f6f5f4] shadow-[0_24px_60px_-28px_rgba(25,25,24,0.16)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfdcd9]/80 bg-white px-5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-[8px] bg-[#f6f5f4] p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setHeroAts(false);
                      setSplitPercent(100);
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium",
                      !heroAts && splitPercent >= 95
                        ? "bg-white text-[#e32d14] shadow-xs"
                        : "text-[#615d59] hover:text-[#191918]"
                    )}
                  >
                    AI Slop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroAts(false);
                      setSplitPercent(42);
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium",
                      !heroAts && splitPercent > 5 && splitPercent < 95
                        ? "bg-white text-[#191918] shadow-xs"
                        : "text-[#615d59] hover:text-[#191918]"
                    )}
                  >
                    Split Drag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroAts(false);
                      setSplitPercent(0);
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium",
                      !heroAts && splitPercent <= 5
                        ? "bg-[#191918] text-white"
                        : "text-[#615d59] hover:text-[#191918]"
                    )}
                  >
                    Interviewed
                  </button>
                </div>

                <span className="hidden h-5 w-px bg-[#dfdcd9] sm:inline-block" />

                <div className="inline-flex rounded-[8px] border border-[#dfdcd9]/80 bg-white p-0.5">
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
                            "pressable cursor-pointer rounded-[6px] px-2.5 py-1 text-[13px] font-medium capitalize",
                            active
                              ? "bg-[#f6f5f4] font-semibold text-[#191918]"
                              : "text-[#615d59] hover:text-[#191918]"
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
                    "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-[13px] font-medium",
                    heroAts
                      ? "border-[#0075de] bg-[#e6f3fe] text-[#0075de]"
                      : "border-[#dfdcd9] bg-white text-[#494744] hover:bg-[#f6f5f4]"
                  )}
                >
                  <ScanText className="h-3.5 w-3.5" />
                  ATS X-Ray
                </button>
              </div>

              <div className="flex items-center gap-4 text-[13px] font-medium tabular-nums text-[#615d59]">
                <span>
                  Taste{" "}
                  <strong
                    className={cn(
                      "font-semibold",
                      displayedLint.score >= 85
                        ? "text-[#14832b]"
                        : "text-[#e32d14]"
                    )}
                  >
                    {displayedLint.score}/100
                  </strong>
                </span>
                <span>
                  Clichés{" "}
                  <strong
                    className={cn(
                      "font-semibold",
                      displayedLint.clicheCount === 0
                        ? "text-[#14832b]"
                        : "text-[#e32d14]"
                    )}
                  >
                    {displayedLint.clicheCount}
                  </strong>
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              <ComparisonResumeStage
                beforeData={SLOP_RESUME}
                afterData={STARTER_PRESETS[0].data}
                design={heroDesign}
                atsMode={heroAts}
                splitPercent={splitPercent}
                onChangeSplit={setSplitPercent}
                height={520}
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[13px] text-[#78736f]">
                <span>
                  Drag the handle across the page to compare typical AI word salad against an interviewed resume.
                </span>
                <Link
                  href={`/studio?template=${heroTemplate}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#0075de] hover:underline"
                >
                  Open this template in Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-y border-[#dfdcd9]/60 py-6 sm:flex-row">
            <span className="text-[14px] font-medium text-[#78736f]">
              Crafted for builders interviewing at
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
              {TARGET_COMPANIES.map((company) => (
                <span
                  key={company}
                  className="text-[16px] font-bold tracking-[-0.02em] text-[#a39e98]"
                >
                  {company}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-[1140px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="max-w-[700px]">
            <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-[#191918] sm:text-[54px] sm:leading-[56px] sm:tracking-[-0.117188rem]">
              It starts with an interview, not a blank form.
            </h2>
            <p className="mt-4 text-[18px] font-medium leading-[28px] text-[#615d59] sm:text-[20px]">
              Most people already did the hard work — they just forget the numbers when staring at an empty Word doc.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-[16px] bg-[#f6f5f4] p-7 sm:p-9 lg:col-span-2">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.15fr]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#fff5ed] px-2.5 py-1 text-[13px] font-semibold text-[#dd5b00]">
                    <MessageSquareText className="h-3.5 w-3.5" />
                    AI Career Interviewer
                  </span>
                  <h3 className="mt-4 text-[26px] font-bold leading-[32px] tracking-[-0.039rem] text-[#191918]">
                    Turn rough notes into undeniable proof.
                  </h3>
                  <p className="mt-3 text-[16px] leading-[24px] text-[#615d59]">
                    Explain what you built in plain English or Chinese. The interviewer asks 1–2 razor-sharp follow-ups and emits one-click diff patches — banning 29 AI clichés and never fabricating metrics.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {DEMO_TRANSFORMS.map((demo) => {
                      const active = demo.id === activeDemo.id;
                      return (
                        <button
                          key={demo.id}
                          type="button"
                          onClick={() => setActiveDemoId(demo.id)}
                          className={cn(
                            "pressable cursor-pointer rounded-[8px] px-3 py-1.5 text-[13px] font-semibold",
                            active
                              ? "bg-[#191918] text-white"
                              : "bg-white text-[#494744] ring-1 ring-[#dfdcd9] hover:text-[#191918]"
                          )}
                        >
                          {demo.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 rounded-[14px] border border-[#dfdcd9]/90 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(25,25,24,0.12)]">
                  <div>
                    <div className="text-[12px] font-semibold text-[#78736f]">
                      Your rough note
                    </div>
                    <p className="mt-1 text-[15px] text-[#615d59]">
                      “{activeDemo.messyInput}”
                    </p>
                  </div>

                  <div className="border-t border-[#f6f5f4] pt-3">
                    <div className="text-[12px] font-semibold text-[#0075de]">
                      Interviewer follow-up
                    </div>
                    <p className="mt-1 text-[15px] font-medium text-[#191918]">
                      {activeDemo.question}
                    </p>
                  </div>

                  <div className="border-t border-[#f6f5f4] pt-3">
                    <div className="text-[12px] font-semibold text-[#78736f]">
                      Your answer
                    </div>
                    <p className="mt-1 text-[15px] text-[#31302e]">
                      “{activeDemo.answer}”
                    </p>
                  </div>

                  <div className="rounded-[10px] bg-[#f0faf2] p-3.5 ring-1 ring-[#d0f4d8]">
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#14832b]">
                      <Sparkles className="h-3.5 w-3.5" />
                      1-click resume patch
                    </div>
                    <p className="mt-1 text-[14.5px] font-semibold leading-[22px] text-[#191918]">
                      {activeDemo.resultBullet}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[16px] bg-[#f6f5f4] p-7 sm:p-9">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#f2f9ff] px-2.5 py-1 text-[13px] font-semibold text-[#0075de]">
                  <ScanText className="h-3.5 w-3.5" />
                  ATS X-Ray
                </span>
                <h3 className="mt-4 text-[26px] font-bold leading-[32px] tracking-[-0.039rem] text-[#191918]">
                  See what Workday and Greenhouse actually parse.
                </h3>
                <p className="mt-2.5 text-[16px] leading-[24px] text-[#615d59]">
                  Flip one toggle to inspect the exact linear text order and indexed skill tokens. High taste and 100% ATS readability are no longer a tradeoff.
                </p>
              </div>

              <div className="mt-6 space-y-2.5 rounded-[12px] border border-[#dfdcd9]/90 bg-white p-4 font-mono text-[12px]">
                <div className="flex items-center justify-between border-b border-[#f6f5f4] pb-2.5">
                  <span className="text-[#78736f]">LINEAR PARSE CHECK</span>
                  <span className="font-semibold text-[#14832b]">100% PASS</span>
                </div>
                {[
                  "Vector selectable text nodes",
                  "Single-column top-to-bottom reading order",
                  "Explicit Role + Company + Date tokens",
                  "Zero skill bars or icon-only ratings",
                ].map((line) => (
                  <div
                    key={line}
                    className="flex items-center gap-2 font-sans text-[13.5px] text-[#31302e]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14832b]" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[16px] bg-[#f6f5f4] p-7 sm:p-9">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#f8f5fc] px-2.5 py-1 text-[13px] font-semibold text-[#7237ae]">
                  <GitBranch className="h-3.5 w-3.5" />
                  Master Vault → JD Variants
                </span>
                <h3 className="mt-4 text-[26px] font-bold leading-[32px] tracking-[-0.039rem] text-[#191918]">
                  One Master Resume. Infinite tailored forks.
                </h3>
                <p className="mt-2.5 text-[16px] leading-[24px] text-[#615d59]">
                  Paste any Job Description to fork a company-specific resume variant with auto-named PDFs — while keeping your Master Resume clean.
                </p>
              </div>

              <div className="mt-6 space-y-2 rounded-[12px] border border-[#dfdcd9]/90 bg-white p-4">
                {[
                  {
                    name: "Master Resume",
                    meta: "Source of truth · all roles",
                    badge: "master",
                    accent: "bg-[#f6f5f4] text-[#494744]",
                  },
                  {
                    name: "Linear · Staff Frontend",
                    meta: "elena-lin-linear-staff-fe.pdf",
                    badge: "94% fit",
                    accent: "bg-[#f0faf2] text-[#14832b]",
                  },
                  {
                    name: "Stripe · Core Checkout",
                    meta: "elena-lin-stripe-checkout.pdf",
                    badge: "91% fit",
                    accent: "bg-[#f2f9ff] text-[#0075de]",
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[#f6f5f4] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-semibold text-[#191918]">
                        {row.name}
                      </div>
                      <div className="truncate font-mono text-[11.5px] text-[#78736f]">
                        {row.meta}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-[6px] px-2 py-0.5 font-mono text-[11px] font-semibold",
                        row.accent
                      )}
                    >
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="templates"
          className="mx-auto max-w-[1140px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[640px]">
              <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-[#191918] sm:text-[54px] sm:leading-[56px] sm:tracking-[-0.117188rem]">
                Four templates. Zero skill bars.
              </h2>
              <p className="mt-4 text-[18px] font-medium leading-[28px] text-[#615d59] sm:text-[20px]">
                Every template exports as a real vector PDF and a standalone Read.cv-style HTML webpage.
              </p>
            </div>

            <div className="inline-flex flex-wrap gap-1.5 rounded-[10px] bg-[#f6f5f4] p-1">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "engineering", label: "Engineering" },
                  { id: "design", label: "Design" },
                  { id: "ml", label: "AI / ML" },
                  { id: "product", label: "Product" },
                ] as { id: RoleFilter; label: string }[]
              ).map((tab) => {
                const active = roleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleFilter(tab.id)}
                    className={cn(
                      "pressable cursor-pointer rounded-[8px] px-3 py-1.5 text-[14px] font-medium",
                      active
                        ? "bg-white font-semibold text-[#191918] shadow-xs"
                        : "text-[#615d59] hover:text-[#191918]"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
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
                  className="gallery-card group block rounded-[16px] bg-[#f6f5f4] p-6 pb-5"
                >
                  <ScaledResumeFrame
                    data={card.data}
                    design={cardDesign}
                    maxHeight={350}
                    className="rounded-[12px] border border-[#dfdcd9]/80 bg-white shadow-[0_8px_24px_-14px_rgba(25,25,24,0.12)]"
                  />

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[18px] font-bold tracking-[-0.015em] text-[#191918]">
                          {card.title}
                        </span>
                        <span className="rounded-[6px] bg-white px-2 py-0.5 text-[12px] font-semibold text-[#615d59] ring-1 ring-[#dfdcd9]/80">
                          {card.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[14px] text-[#615d59]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-white text-[#191918] ring-1 ring-[#dfdcd9]/90 transition-colors group-hover:bg-[#0075de] group-hover:text-white group-hover:ring-[#0075de]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-5 py-12 text-center sm:px-8 sm:py-20">
          <blockquote className="font-serif text-[26px] leading-[1.35] text-[#191918] sm:text-[34px]">
            “Other resume builders let you type for an hour, then lock your PDF behind a $29.95/month trap. We give you unlimited clean PDFs for free — and earn your upgrade with an AI interviewer that never fakes a single metric.”
          </blockquote>
          <div className="mt-5 text-[14px] font-semibold text-[#78736f]">
            The GPTInterviewer Taste Constitution
          </div>
        </section>

        <section
          id="pricing"
          className="mx-auto max-w-[1140px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-[660px] text-center">
            <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-[#191918] sm:text-[54px] sm:leading-[56px] sm:tracking-[-0.117188rem]">
              Simple pricing. Zero export traps.
            </h2>
            <p className="mt-4 text-[18px] font-medium leading-[28px] text-[#615d59] sm:text-[20px]">
              Export unlimited vector PDFs on Free forever. Pay only when you want hosted AI interviewing and unlimited JD variants.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <NotionPricingCard
              name="Free"
              price="$0"
              cadence="forever"
              description="Full typographic studio with zero watermarks and BYOK AI."
              cta="Get started free"
              href="/studio"
              features={[
                "All 4 templates (Craft, Minimal, Swiss, Editorial)",
                "Unlimited vector PDF, Markdown & HTML web exports",
                "Real-time offline Taste Lint & ATS X-Ray",
                "Bring your own OpenAI / OpenRouter key",
              ]}
            />

            <NotionPricingCard
              name="Job Search Pass"
              badge="Most popular"
              price="$39"
              cadence="one-time · 90 days"
              featured
              description="Built for an active search. Pay once, never auto-renews."
              cta="Get 90-Day Pass"
              onSelect={() => setUpgradePlan("pass")}
              features={[
                "Hosted Claude Sonnet & GPT-4.1 Interviewer",
                "Unlimited Master Vault → JD Variants",
                "Drag-and-drop PDF parsing & 6-sec Recruiter Scan",
                "Zero recurring subscription anxiety",
              ]}
            />

            <NotionPricingCard
              name="Pro"
              price="$12"
              cadence="per month"
              description="For builders keeping a living vault and public Read.cv-style web CV."
              cta="Start Pro"
              onSelect={() => setUpgradePlan("pro")}
              features={[
                "Everything in Job Search Pass",
                "Hosted yourname.cv web profile (dark & light)",
                "Cloud sync across devices & version diffs",
                "Cancel in 1 click anytime",
              ]}
            />
          </div>
        </section>

        <section className="mx-auto max-w-[1140px] px-5 pt-10 pb-24 sm:px-8">
          <div className="rounded-[20px] bg-[#f6f5f4] px-6 py-16 text-center sm:px-12">
            <h2 className="mx-auto max-w-[660px] text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-[#191918] sm:text-[54px] sm:leading-[56px] sm:tracking-[-0.117188rem]">
              Build a resume you&apos;re proud to send.
            </h2>
            <p className="mx-auto mt-4 max-w-[500px] text-[18px] font-medium leading-[28px] text-[#615d59]">
              Drop your old PDF or start fresh with the AI interviewer in under two minutes.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/studio"
                className="pressable inline-flex items-center gap-2 rounded-[8px] bg-[#0075de] px-5 py-3 text-[16px] font-semibold text-white hover:bg-[#005bab]"
              >
                Build your resume free
              </Link>
              <Link
                href="/studio?import=1"
                className="pressable inline-flex items-center gap-2 rounded-[8px] bg-white px-5 py-3 text-[16px] font-semibold text-[#191918] ring-1 ring-[#dfdcd9] hover:bg-[#f9f9f8]"
              >
                Drop existing PDF
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfdcd9]/70 bg-white">
        <div className="mx-auto grid max-w-[1140px] grid-cols-2 gap-8 px-5 py-14 sm:px-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#191918]"
            >
              <BrandMark size={20} />
              <span className="text-[15px] font-bold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>
            <p className="mt-3 text-[14px] leading-[20px] text-[#78736f]">
              Interview-first AI resume studio with Silicon Valley typography and 100% ATS clarity.
            </p>
          </div>

          <div>
            <div className="text-[14px] font-semibold text-[#191918]">
              Product
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#615d59]">
              <li>
                <Link href="/studio" className="hover:text-[#191918] hover:underline">
                  Resume Studio
                </Link>
              </li>
              <li>
                <Link href="/studio?import=1" className="hover:text-[#191918] hover:underline">
                  PDF Import
                </Link>
              </li>
              <li>
                <Link href="/studio?mode=ats" className="hover:text-[#191918] hover:underline">
                  ATS X-Ray
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[14px] font-semibold text-[#191918]">
              Templates
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#615d59]">
              <li>
                <Link href="/studio?template=craft" className="hover:text-[#191918] hover:underline">
                  Craft (Builder)
                </Link>
              </li>
              <li>
                <Link href="/studio?template=minimal" className="hover:text-[#191918] hover:underline">
                  Minimal
                </Link>
              </li>
              <li>
                <Link href="/studio?template=swiss" className="hover:text-[#191918] hover:underline">
                  Swiss Single-Page
                </Link>
              </li>
              <li>
                <Link href="/studio?template=editorial" className="hover:text-[#191918] hover:underline">
                  Editorial Serif
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[14px] font-semibold text-[#191918]">
              Pricing
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#615d59]">
              <li>
                <a href="#pricing" className="hover:text-[#191918] hover:underline">
                  Free Forever ($0)
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setUpgradePlan("pass")}
                  className="cursor-pointer hover:text-[#191918] hover:underline"
                >
                  90-Day Pass ($39)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setUpgradePlan("pro")}
                  className="cursor-pointer hover:text-[#191918] hover:underline"
                >
                  Pro ($12/mo)
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      <UpgradeModal
        plan={upgradePlan}
        onClose={() => setUpgradePlan(null)}
      />
    </div>
  );
}

function NotionPricingCard({
  name,
  badge,
  price,
  cadence,
  description,
  features,
  cta,
  href,
  onSelect,
  featured,
}: {
  name: string;
  badge?: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  cta: string;
  href?: string;
  onSelect?: () => void;
  featured?: boolean;
}) {
  const buttonClass = cn(
    "pressable mt-8 flex w-full cursor-pointer items-center justify-center rounded-[8px] px-4 py-2.5 text-[15px] font-semibold",
    featured
      ? "bg-[#0075de] text-white hover:bg-[#005bab]"
      : "bg-white text-[#191918] ring-1 ring-[#dfdcd9] hover:bg-[#f9f9f8]"
  );

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[16px] p-7",
        featured
          ? "bg-white ring-2 ring-[#0075de] shadow-[0_18px_40px_-22px_rgba(0,117,222,0.28)]"
          : "bg-[#f6f5f4]"
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#191918]">
            {name}
          </h3>
          {badge && (
            <span className="rounded-[6px] bg-[#e6f3fe] px-2.5 py-0.5 text-[12px] font-semibold text-[#0075de]">
              {badge}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-[42px] font-bold leading-none tracking-[-0.03em] text-[#191918] tabular-nums">
            {price}
          </span>
          <span className="text-[14px] font-medium text-[#78736f]">
            {cadence}
          </span>
        </div>

        <p className="mt-3 text-[15px] leading-[22px] text-[#615d59]">
          {description}
        </p>

        <ul className="mt-6 space-y-2.5 text-[14.5px] leading-[20px] text-[#31302e]">
          {features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5">
              <Check
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  featured ? "text-[#0075de]" : "text-[#191918]"
                )}
              />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {href ? (
        <Link href={href} className={buttonClass}>
          {cta}
        </Link>
      ) : (
        <button type="button" onClick={onSelect} className={buttonClass}>
          {cta}
        </button>
      )}
    </div>
  );
}
