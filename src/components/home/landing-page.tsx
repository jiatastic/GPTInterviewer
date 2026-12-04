"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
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
        <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-7">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#000000]"
            >
              <BrandMark size={22} />
              <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>

            <nav className="hidden items-center gap-0.5 md:flex">
              <a
                href="#how-it-works"
                className="rounded-[6px] px-3 py-1.5 text-[14px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                Product
              </a>
              <a
                href="#templates"
                className="rounded-[6px] px-3 py-1.5 text-[14px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                Templates
              </a>
              <Link
                href="/studio?mode=ats"
                className="rounded-[6px] px-3 py-1.5 text-[14px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                ATS X-Ray
              </Link>
              <a
                href="#pricing"
                className="rounded-[6px] px-3 py-1.5 text-[14px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4]"
              >
                Pricing
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/studio?import=1"
              className="hidden rounded-[6px] px-3 py-1.5 text-[14px] font-medium text-[#191918] transition-colors hover:bg-[#f6f5f4] sm:inline-flex"
            >
              Import PDF
            </Link>
            <Link
              href="/studio"
              className="pressable inline-flex h-[34px] items-center rounded-[8px] bg-[#000000] px-3.5 text-[13.5px] font-medium text-white hover:bg-[#31302e]"
            >
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-[1160px] px-5 pt-16 pb-16 sm:px-8 sm:pt-24">
          <div className="mx-auto max-w-[820px] text-center">
            <h1 className="font-display text-[42px] font-medium leading-[1.03] tracking-[-0.04em] text-[#000000] [text-wrap:balance] sm:text-[64px] md:text-[80px]">
              A sharper brain for your resume.
            </h1>

            <p className="mx-auto mt-5 max-w-[540px] text-[18px] font-normal leading-[26px] text-[#615d59]">
              GPTInterviewer asks the questions hiring managers care about, deletes every cliché, and typesets a 1-page resume that passes ATS.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/studio"
                className="pressable inline-flex h-[44px] items-center rounded-[8px] bg-[#000000] px-5 text-[15px] font-medium text-white hover:bg-[#31302e]"
              >
                Build your resume free
              </Link>
              <Link
                href="/studio?import=1"
                className="pressable inline-flex h-[44px] items-center rounded-[8px] bg-[#f6f5f4] px-5 text-[15px] font-medium text-[#000000] hover:bg-[#dfdcd9]"
              >
                Drop existing PDF
              </Link>
            </div>
          </div>

          <div className="mt-14 rounded-[20px] bg-[#f6f5f4] p-4 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-[8px] bg-white/70 p-0.5 ring-1 ring-[#dfdcd9]/60">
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
                            "pressable cursor-pointer rounded-[6px] px-3 py-1 text-[13px] font-medium capitalize",
                            active
                              ? "bg-white text-[#000000] shadow-xs"
                              : "text-[#615d59] hover:text-[#000000]"
                          )}
                        >
                          {tpl}
                        </button>
                      );
                    }
                  )}
                  <button
                    type="button"
                    onClick={() => setHeroAts((v) => !v)}
                    className={cn(
                      "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3 py-1 text-[13px] font-medium",
                      heroAts
                        ? "bg-white text-[#000000] shadow-xs"
                        : "text-[#615d59] hover:text-[#000000]"
                    )}
                  >
                    <ScanText className="h-3.5 w-3.5" />
                    ATS X-Ray
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-[8px] bg-white/70 p-0.5 ring-1 ring-[#dfdcd9]/60">
                  <button
                    type="button"
                    onClick={() => {
                      setHeroAts(false);
                      setSplitPercent(100);
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-2.5 py-1 text-[12.5px] font-medium",
                      !heroAts && splitPercent >= 95
                        ? "bg-white text-[#000000] shadow-xs"
                        : "text-[#615d59] hover:text-[#000000]"
                    )}
                  >
                    AI Slop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroAts(false);
                      setSplitPercent(40);
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-2.5 py-1 text-[12.5px] font-medium",
                      !heroAts && splitPercent > 5 && splitPercent < 95
                        ? "bg-white text-[#000000] shadow-xs"
                        : "text-[#615d59] hover:text-[#000000]"
                    )}
                  >
                    Split
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroAts(false);
                      setSplitPercent(0);
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-2.5 py-1 text-[12.5px] font-medium",
                      !heroAts && splitPercent <= 5
                        ? "bg-white text-[#000000] shadow-xs"
                        : "text-[#615d59] hover:text-[#000000]"
                    )}
                  >
                    Interviewed
                  </button>
                </div>

                <div className="hidden items-center gap-3 font-mono text-[11.5px] tabular-nums text-[#615d59] sm:flex">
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
                    {displayedLint.clicheCount} clichés
                  </span>
                </div>
              </div>
            </div>

            <ComparisonResumeStage
              beforeData={SLOP_RESUME}
              afterData={STARTER_PRESETS[0].data}
              design={heroDesign}
              atsMode={heroAts}
              splitPercent={splitPercent}
              onChangeSplit={setSplitPercent}
              height={540}
            />

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[13px] text-[#78736f]">
              <span>
                Drag the line to compare generic AI fluff against an interviewed resume.
              </span>
              <Link
                href={`/studio?template=${heroTemplate}`}
                className="inline-flex items-center gap-1 font-medium text-[#191918] hover:underline"
              >
                Open in Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-y border-[#dfdcd9]/60 py-6 sm:flex-row">
            <span className="text-[14px] font-normal text-[#78736f]">
              Built for candidates interviewing at
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
              {TARGET_COMPANIES.map((company) => (
                <span
                  key={company}
                  className="font-display text-[16px] font-medium tracking-[-0.02em] text-[#a39e98]"
                >
                  {company}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-[1160px] scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="max-w-[680px]">
            <h2 className="font-display text-[34px] font-medium leading-[1.05] tracking-[-0.035em] text-[#000000] [text-wrap:balance] md:text-[44px] lg:text-[54px]">
              It starts with an interview…
            </h2>
            <p className="mt-4 text-[18px] font-normal leading-[26px] text-[#615d59]">
              Most people already did the hard work — they just forget the numbers when staring at an empty doc.
            </p>
          </div>

          <div className="mt-10 rounded-[20px] bg-[#f6f5f4] p-7 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <h3 className="font-display text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-[#191918]">
                  Turn rough notes into undeniable proof.
                </h3>
                <p className="mt-3 text-[16px] font-normal leading-[24px] text-[#615d59]">
                  Explain what you built in plain English or Chinese. The interviewer asks 1–2 sharp follow-ups and emits one-click diff patches — banning 29 AI clichés and never fabricating metrics.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {DEMO_TRANSFORMS.map((demo) => {
                    const active = demo.id === activeDemo.id;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => setActiveDemoId(demo.id)}
                        className={cn(
                          "pressable cursor-pointer rounded-[8px] px-3.5 py-1.5 text-[13.5px] font-medium",
                          active
                            ? "bg-[#000000] text-white"
                            : "bg-white text-[#494744] ring-1 ring-[#dfdcd9] hover:text-[#000000]"
                        )}
                      >
                        {demo.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 rounded-[14px] border border-[#dfdcd9] bg-white p-5">
                <div>
                  <div className="text-[12px] font-medium text-[#78736f]">
                    Your rough note
                  </div>
                  <p className="mt-1 text-[15px] leading-[22px] text-[#615d59]">
                    “{activeDemo.messyInput}”
                  </p>
                </div>

                <div className="border-t border-[#f6f5f4] pt-3">
                  <div className="text-[12px] font-medium text-[#191918]">
                    Interviewer asks
                  </div>
                  <p className="mt-1 text-[15px] font-medium leading-[22px] text-[#000000]">
                    {activeDemo.question}
                  </p>
                </div>

                <div className="border-t border-[#f6f5f4] pt-3">
                  <div className="text-[12px] font-medium text-[#78736f]">
                    You reply
                  </div>
                  <p className="mt-1 text-[15px] leading-[22px] text-[#31302e]">
                    “{activeDemo.answer}”
                  </p>
                </div>

                <div className="rounded-[10px] border border-[#dfdcd9] bg-[#f9f9f8] p-3.5">
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14832b]">
                    <Sparkles className="h-3.5 w-3.5" />
                    1-click resume patch
                  </div>
                  <p className="mt-1 text-[14.5px] font-medium leading-[22px] text-[#000000]">
                    {activeDemo.resultBullet}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-[20px] bg-[#f6f5f4] p-7 sm:p-9">
              <div>
                <h3 className="font-display text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-[#191918]">
                  ATS X-Ray built in.
                </h3>
                <p className="mt-2.5 text-[16px] font-normal leading-[24px] text-[#615d59]">
                  Flip one toggle to inspect the exact linear text order and indexed tokens extracted by Greenhouse, Lever, and Workday.
                </p>
              </div>

              <div className="mt-6 space-y-2.5 rounded-[14px] border border-[#dfdcd9] bg-white p-4">
                <div className="flex items-center justify-between border-b border-[#f6f5f4] pb-2.5 font-mono text-[11.5px]">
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
                    className="flex items-center gap-2.5 text-[14px] text-[#31302e]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14832b]" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[20px] bg-[#f6f5f4] p-7 sm:p-9">
              <div>
                <h3 className="font-display text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-[#191918]">
                  All your versions, in one place.
                </h3>
                <p className="mt-2.5 text-[16px] font-normal leading-[24px] text-[#615d59]">
                  Keep one clean Master Resume. Paste a Job Description to fork named company variants with auto-named PDFs.
                </p>
              </div>

              <div className="mt-6 space-y-2 rounded-[14px] border border-[#dfdcd9] bg-white p-4">
                {[
                  {
                    name: "Master Resume",
                    meta: "Source of truth · all roles",
                    badge: "master",
                  },
                  {
                    name: "Linear · Staff Frontend",
                    meta: "elena-lin-linear-staff-fe.pdf",
                    badge: "94% fit",
                  },
                  {
                    name: "Stripe · Core Checkout",
                    meta: "elena-lin-stripe-checkout.pdf",
                    badge: "91% fit",
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[#f6f5f4] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium text-[#191918]">
                        {row.name}
                      </div>
                      <div className="truncate font-mono text-[11.5px] text-[#78736f]">
                        {row.meta}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[6px] bg-[#f6f5f4] px-2 py-0.5 font-mono text-[11px] font-medium text-[#494744]">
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
          className="mx-auto max-w-[1160px] scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[640px]">
              <h2 className="font-display text-[34px] font-medium leading-[1.05] tracking-[-0.035em] text-[#000000] [text-wrap:balance] md:text-[44px] lg:text-[54px]">
                Four templates. Zero skill bars.
              </h2>
              <p className="mt-4 text-[18px] font-normal leading-[26px] text-[#615d59]">
                Every template exports as a crisp vector PDF and a standalone Read.cv-style HTML webpage.
              </p>
            </div>

            <div className="inline-flex flex-wrap gap-1 rounded-[8px] bg-[#f6f5f4] p-1">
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
                      "pressable cursor-pointer rounded-[6px] px-3 py-1.5 text-[13.5px] font-medium",
                      active
                        ? "bg-white text-[#000000] shadow-xs"
                        : "text-[#615d59] hover:text-[#000000]"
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
                  className="gallery-card group block rounded-[20px] bg-[#f6f5f4] p-6 pb-5"
                >
                  <ScaledResumeFrame
                    data={card.data}
                    design={cardDesign}
                    maxHeight={350}
                    className="rounded-[12px] border border-[#dfdcd9] bg-white shadow-[0_8px_24px_-14px_rgba(25,25,24,0.12)]"
                  />

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-[18px] font-medium tracking-[-0.02em] text-[#191918]">
                          {card.title}
                        </span>
                        <span className="rounded-[6px] bg-white px-2 py-0.5 text-[12px] font-medium text-[#615d59] ring-1 ring-[#dfdcd9]">
                          {card.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[14px] text-[#615d59]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-white text-[#191918] ring-1 ring-[#dfdcd9] transition-colors group-hover:bg-[#000000] group-hover:text-white group-hover:ring-[#000000]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[820px] px-5 py-14 text-center sm:px-8 sm:py-20">
          <blockquote className="font-serif text-[26px] leading-[1.35] text-[#191918] sm:text-[34px]">
            “Other resume builders let you type for an hour, then lock your PDF behind a $29.95/month trap. We give you unlimited clean PDFs for free — and earn your upgrade with an AI interviewer that never fakes a single metric.”
          </blockquote>
          <div className="mt-5 text-[14px] font-medium text-[#78736f]">
            The GPTInterviewer Taste Constitution
          </div>
        </section>

        <section
          id="pricing"
          className="mx-auto max-w-[1160px] scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="mx-auto max-w-[660px] text-center">
            <h2 className="font-display text-[34px] font-medium leading-[1.05] tracking-[-0.035em] text-[#000000] [text-wrap:balance] md:text-[44px] lg:text-[54px]">
              Free to export. Pay only for hosted AI.
            </h2>
            <p className="mt-4 text-[18px] font-normal leading-[26px] text-[#615d59]">
              Export unlimited vector PDFs on Free forever. Upgrade only when you want hosted interviewing and unlimited JD variants.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
            <NotionPricingCard
              name="Free"
              price="$0"
              cadence="forever"
              description="Full typographic studio with zero watermarks and BYOK AI."
              cta="Get started free"
              href="/studio"
              features={[
                "All 4 templates (Craft, Minimal, Swiss, Editorial)",
                "Unlimited vector PDF, Markdown & HTML exports",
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

        <section className="mx-auto max-w-[1160px] px-5 pt-8 pb-24 sm:px-8">
          <div className="rounded-[20px] bg-[#f6f5f4] px-6 py-20 text-center sm:px-12">
            <h2 className="font-display mx-auto max-w-[660px] text-[34px] font-medium leading-[1.05] tracking-[-0.035em] text-[#000000] [text-wrap:balance] md:text-[44px] lg:text-[54px]">
              Build a resume you&apos;re proud to send.
            </h2>
            <p className="mx-auto mt-4 max-w-[480px] text-[18px] font-normal leading-[26px] text-[#615d59]">
              Drop your old PDF or start fresh with the AI interviewer in under two minutes.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/studio"
                className="pressable inline-flex h-[44px] items-center rounded-[8px] bg-[#000000] px-5 text-[15px] font-medium text-white hover:bg-[#31302e]"
              >
                Build your resume free
              </Link>
              <Link
                href="/studio?import=1"
                className="pressable inline-flex h-[44px] items-center rounded-[8px] bg-white px-5 text-[15px] font-medium text-[#000000] ring-1 ring-[#dfdcd9] hover:bg-[#f9f9f8]"
              >
                Drop existing PDF
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfdcd9]/70 bg-white">
        <div className="mx-auto grid max-w-[1160px] grid-cols-2 gap-8 px-5 py-14 sm:px-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#000000]"
            >
              <BrandMark size={20} />
              <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>
            <p className="mt-3 text-[14px] leading-[20px] text-[#78736f]">
              Interview-first AI resume studio with Silicon Valley typography and 100% ATS clarity.
            </p>
          </div>

          <div>
            <div className="text-[14px] font-medium text-[#191918]">
              Product
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#615d59]">
              <li>
                <Link href="/studio" className="hover:text-[#000000] hover:underline">
                  Resume Studio
                </Link>
              </li>
              <li>
                <Link href="/studio?import=1" className="hover:text-[#000000] hover:underline">
                  PDF Import
                </Link>
              </li>
              <li>
                <Link href="/studio?mode=ats" className="hover:text-[#000000] hover:underline">
                  ATS X-Ray
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[14px] font-medium text-[#191918]">
              Templates
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#615d59]">
              <li>
                <Link href="/studio?template=craft" className="hover:text-[#000000] hover:underline">
                  Craft (Builder)
                </Link>
              </li>
              <li>
                <Link href="/studio?template=minimal" className="hover:text-[#000000] hover:underline">
                  Minimal
                </Link>
              </li>
              <li>
                <Link href="/studio?template=swiss" className="hover:text-[#000000] hover:underline">
                  Swiss Single-Page
                </Link>
              </li>
              <li>
                <Link href="/studio?template=editorial" className="hover:text-[#000000] hover:underline">
                  Editorial Serif
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[14px] font-medium text-[#191918]">
              Pricing
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#615d59]">
              <li>
                <a href="#pricing" className="hover:text-[#000000] hover:underline">
                  Free Forever ($0)
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setUpgradePlan("pass")}
                  className="cursor-pointer hover:text-[#000000] hover:underline"
                >
                  90-Day Pass ($39)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setUpgradePlan("pro")}
                  className="cursor-pointer hover:text-[#000000] hover:underline"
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
    "pressable mt-8 flex h-[42px] w-full cursor-pointer items-center justify-center rounded-[8px] px-4 text-[14.5px] font-medium",
    featured
      ? "bg-white text-[#000000] hover:bg-[#f6f5f4]"
      : "bg-[#000000] text-white hover:bg-[#31302e]"
  );

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[20px] p-7",
        featured
          ? "bg-[#191918] text-white shadow-[0_22px_50px_-24px_rgba(25,25,24,0.45)]"
          : "bg-[#f6f5f4] text-[#191918]"
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[20px] font-medium tracking-[-0.02em]">
            {name}
          </h3>
          {badge && (
            <span className="rounded-[6px] bg-white/12 px-2.5 py-0.5 text-[12px] font-medium text-white">
              {badge}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-[44px] font-medium leading-none tracking-[-0.04em] tabular-nums">
            {price}
          </span>
          <span
            className={cn(
              "text-[14px] font-normal",
              featured ? "text-white/60" : "text-[#78736f]"
            )}
          >
            {cadence}
          </span>
        </div>

        <p
          className={cn(
            "mt-3 text-[15px] leading-[22px]",
            featured ? "text-white/75" : "text-[#615d59]"
          )}
        >
          {description}
        </p>

        <ul
          className={cn(
            "mt-6 space-y-2.5 text-[14.5px] leading-[20px]",
            featured ? "text-white/85" : "text-[#31302e]"
          )}
        >
          {features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5">
              <Check
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  featured ? "text-white" : "text-[#191918]"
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
