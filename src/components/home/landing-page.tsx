"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  FileText,
  FileUp,
  Globe,
  ScanText,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { ScaledResumeFrame } from "@/components/templates/scaled-resume-frame";
import { STARTER_PRESETS } from "@/lib/sample-resumes";
import { runTasteLint } from "@/lib/taste-lint";
import { AccentId, ResumeData, TemplateId } from "@/types/resume";
import { cn } from "@/lib/utils";
import { ComparisonResumeStage } from "./comparison-resume-stage";
import { SlopRoaster } from "./slop-roaster";
import { NotificationCascade } from "./notification-cascade";
import { MazeToggleSection } from "./maze-toggle-section";
import { BrainDeckSection } from "./brain-deck-section";
import { SelectedPlan, UpgradeModal } from "./upgrade-modal";

type RoleFilter = "all" | "engineering" | "design" | "ml" | "product";

const TICKER_ROW_1 = [
  'typing "spearheaded cross-functional synergy"',
  "paying $29.95/mo just to unlock a PDF",
  'putting "Python: 85%" on a skill bar',
  "saving Resume_FINAL_v14_REAL.pdf",
  "multi-column sidebars breaking Workday ATS",
];

const TICKER_ROW_2 = [
  "forgetting the real numbers you shipped",
  'starting every bullet with "Responsible for..."',
  "hallucinated $12M revenue from generic AI",
  "fighting Google Docs margins at 1am",
  "getting filtered out in 6 seconds flat",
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

interface VariantDemo {
  id: string;
  label: string;
  score: string;
  filename: string;
  focus: string;
  keywords: string[];
  highlightedBullet: string;
}

const VARIANT_DEMOS: VariantDemo[] = [
  {
    id: "linear",
    label: "Linear · Staff FE",
    score: "94% fit",
    filename: "elena-lin-linear-staff-fe.pdf",
    focus:
      "Emphasizes local-first sync engine, p95 latency budget, and zero-dependency craft.",
    keywords: ["IndexedDB", "Local-first Sync", "50ms p95", "TypeScript SDK"],
    highlightedBullet:
      "Re-architected client sync with IndexedDB and delta snapshots, cutting cold workspace load from 2.4s to 310ms across 180K weekly teams.",
  },
  {
    id: "stripe",
    label: "Stripe · Core Checkout",
    score: "91% fit",
    filename: "elena-lin-stripe-checkout.pdf",
    focus:
      "Leads with 18-currency conversion lift, 48KB bundle cut, and inline fraud verification.",
    keywords: ["Checkout Conversion", "Multi-Currency", "48KB Gzip", "$29M GMV"],
    highlightedBullet:
      "Led one-click checkout redesign across 18 currencies, lifting mobile conversion +3.8 pts (+$29M annualized GMV) while shrinking bundle 66%.",
  },
  {
    id: "anthropic",
    label: "Anthropic · Applied AI",
    score: "96% fit",
    filename: "elena-lin-anthropic-applied-ai.pdf",
    focus:
      "Surfaces structured tool calls, eval harnesses, and 41% token-cost reduction first.",
    keywords: [
      "Structured Tool Calls",
      "Eval Harnesses",
      "54% Accept Rate",
      "-41% Token Cost",
    ],
    highlightedBullet:
      "Built inline AI diff review with structured tool calls, lifting suggestion acceptance from 19% to 54% while cutting median token spend by 41%.",
  },
];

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
    accent: "cobalt",
    showSummary: true,
    category: "product",
    title: "Minimal",
    subtitle: "Claire Sato — Head of Product",
    badge: "100% ATS",
    data: STARTER_PRESETS[3].data,
  },
];

export function LandingPage() {
  const [splitPercent, setSplitPercent] = useState(40);
  const [heroTemplate, setHeroTemplate] = useState<TemplateId>("craft");
  const [heroAts, setHeroAts] = useState(false);

  const [step2Template, setStep2Template] = useState<TemplateId>("craft");
  const [step2Ats, setStep2Ats] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string>("linear");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [upgradePlan, setUpgradePlan] = useState<SelectedPlan | null>(null);

  const heroDesign = {
    template: heroTemplate,
    density: "compact" as const,
    accent: (heroTemplate === "craft" ? "cobalt" : "obsidian") as AccentId,
    paperSize: "letter" as const,
    showSummary: heroTemplate === "minimal" || heroTemplate === "editorial",
  };

  const step2Design = {
    template: step2Template,
    density: "compact" as const,
    accent: (step2Template === "craft" ? "cobalt" : "obsidian") as AccentId,
    paperSize: "letter" as const,
    showSummary: step2Template === "minimal" || step2Template === "editorial",
  };

  const slopLint = runTasteLint(SLOP_RESUME, heroDesign.showSummary);
  const tasteLint = runTasteLint(
    STARTER_PRESETS[0].data,
    heroDesign.showSummary
  );
  const displayedLint = splitPercent >= 65 ? slopLint : tasteLint;

  const activeVariant =
    VARIANT_DEMOS.find((v) => v.id === activeVariantId) || VARIANT_DEMOS[0];

  const visibleGallery =
    roleFilter === "all"
      ? GALLERY_CARDS
      : GALLERY_CARDS.filter((c) => c.category === roleFilter);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#fcf5e2] text-[#111318]">
      <div className="sticky top-4 z-40 mx-auto max-w-[960px] px-4">
        <header className="flex h-[56px] items-center justify-between rounded-full border border-[#111318]/10 bg-[#fdfdfb]/90 px-3 pl-4 shadow-[0_12px_32px_-16px_rgba(17,19,24,0.18)] backdrop-blur-md">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#111318]"
          >
            <BrandMark size={22} />
            <span className="font-display text-[15px] font-semibold tracking-[-0.025em]">
              GPTInterviewer
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <a
              href="#how-it-works"
              className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#111318]/75 transition-colors hover:bg-[#111318]/5 hover:text-[#111318]"
            >
              How it works
            </a>
            <a
              href="#old-vs-new"
              className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#111318]/75 transition-colors hover:bg-[#111318]/5 hover:text-[#111318]"
            >
              Old vs New
            </a>
            <a
              href="#templates"
              className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#111318]/75 transition-colors hover:bg-[#111318]/5 hover:text-[#111318]"
            >
              Templates
            </a>
            <a
              href="#pricing"
              className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#111318]/75 transition-colors hover:bg-[#111318]/5 hover:text-[#111318]"
            >
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/studio?import=1"
              className="hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-[#111318]/75 hover:bg-[#111318]/5 hover:text-[#111318] sm:inline-flex"
            >
              Drop PDF
            </Link>
            <Link
              href="/studio"
              className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1d4ed8]"
            >
              Hire Interviewer
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>
      </div>

      <main>
        <section className="relative mx-auto max-w-[1160px] px-5 pt-14 pb-16 sm:px-8 sm:pt-20">
          <div className="pointer-events-none relative mx-auto max-w-[920px] text-center">
            <motion.div
              drag
              dragSnapToOrigin
              whileHover={{ scale: 1.07, rotate: -6 }}
              whileTap={{ scale: 0.96, cursor: "grabbing" }}
              className="pointer-events-auto absolute -top-2 left-0 hidden cursor-grab rounded-full border border-[#111318]/15 bg-[#f8e9be] px-3.5 py-1.5 font-tech text-[11px] font-medium text-[#111318] shadow-sm select-none lg:inline-flex"
              style={{ rotate: -5 }}
              title="Drag me!"
            >
              0 AI CLICHÉS ✦
            </motion.div>

            <motion.div
              drag
              dragSnapToOrigin
              whileHover={{ scale: 1.07, rotate: 6 }}
              whileTap={{ scale: 0.96, cursor: "grabbing" }}
              className="pointer-events-auto absolute top-4 right-0 hidden cursor-grab rounded-full border border-[#1d4ed8]/25 bg-[#1d4ed8] px-3.5 py-1.5 font-tech text-[11px] text-white shadow-sm select-none lg:inline-flex"
              style={{ rotate: 4 }}
              title="Drag me!"
            >
              100% ATS PASS
            </motion.div>

            <motion.div
              drag
              dragSnapToOrigin
              whileHover={{ scale: 1.07, rotate: 4 }}
              whileTap={{ scale: 0.96, cursor: "grabbing" }}
              className="pointer-events-auto absolute bottom-2 left-6 hidden cursor-grab rounded-full border border-[#143d1d]/25 bg-[#143d1d] px-3.5 py-1.5 font-tech text-[11px] text-[#72d184] shadow-sm select-none lg:inline-flex"
              style={{ rotate: 3 }}
              title="Drag me!"
            >
              FREE VECTOR PDF
            </motion.div>

            <motion.div
              drag
              dragSnapToOrigin
              whileHover={{ scale: 1.07, rotate: -5 }}
              whileTap={{ scale: 0.96, cursor: "grabbing" }}
              className="pointer-events-auto absolute right-6 bottom-0 hidden cursor-grab rounded-full border border-[#f42615]/25 bg-[#ffb4af] px-3.5 py-1.5 font-tech text-[11px] text-[#8a140a] shadow-sm select-none lg:inline-flex"
              style={{ rotate: -4 }}
              title="Drag me!"
            >
              NO $29.95 TRAP
            </motion.div>

            <h1 className="font-display pointer-events-auto mx-auto max-w-[820px] text-[44px] font-medium leading-[0.98] tracking-[-0.04em] text-[#111318] [text-wrap:balance] sm:text-[68px] lg:text-[84px]">
              The way you build resumes is about to change forever
              <span className="animate-blink ml-1 font-tech text-[#1d4ed8]">
                _
              </span>
            </h1>

            <p className="pointer-events-auto mx-auto mt-5 max-w-[540px] text-[18px] leading-[1.55] text-[#111318]/65">
              Meet the AI career interviewer that pulls real numbers out of your work, roasts every cliché, and typesets a 1-page resume with unmistakable taste.
            </p>

            <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/studio"
                className="pressable inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-6 py-3.5 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(29,78,216,0.55)] hover:bg-[#1e40af]"
              >
                Start interviewing — free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/studio?import=1"
                className="pressable inline-flex items-center gap-2 rounded-full border border-[#111318]/15 bg-white px-6 py-3.5 text-[15px] font-medium text-[#111318] hover:border-[#111318]/35"
              >
                <FileUp className="h-4 w-4" />
                Drop existing PDF
              </Link>
            </div>
          </div>

          <div className="mt-12 rounded-[30px] border-[3px] border-[#111318] bg-[#1e1f24] p-3 shadow-[0_32px_70px_-28px_rgba(17,19,24,0.45)] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#f42615]" />
                <span className="h-3 w-3 rounded-full bg-[#eebf12]" />
                <span className="h-3 w-3 rounded-full bg-[#72d184]" />
                <span className="ml-2 font-tech text-[11px] uppercase tracking-[0.08em] text-white/55">
                  STUDIO MONITOR · v2.0
                </span>
              </div>

              <div className="inline-flex flex-wrap rounded-full bg-white/10 p-1">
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
                          "pressable cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium capitalize",
                          active
                            ? "bg-white text-[#111318]"
                            : "text-white/70 hover:text-white"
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
                    "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium",
                    heroAts
                      ? "bg-[#1d4ed8] text-white"
                      : "text-white/70 hover:text-white"
                  )}
                >
                  <ScanText className="h-3.5 w-3.5" />
                  ATS X-Ray
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full bg-white/10 p-1">
                  {[
                    { label: "Slop", pct: 100 },
                    { label: "Split", pct: 40 },
                    { label: "Taste", pct: 0 },
                  ].map((mode) => {
                    const active =
                      !heroAts &&
                      ((mode.pct === 100 && splitPercent >= 95) ||
                        (mode.pct === 0 && splitPercent <= 5) ||
                        (mode.pct === 40 &&
                          splitPercent > 5 &&
                          splitPercent < 95));
                    return (
                      <button
                        key={mode.label}
                        type="button"
                        onClick={() => {
                          setHeroAts(false);
                          setSplitPercent(mode.pct);
                        }}
                        className={cn(
                          "pressable cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium",
                          active
                            ? "bg-[#1d4ed8] text-white"
                            : "text-white/65 hover:text-white"
                        )}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden rounded-full bg-white/10 px-2.5 py-1 font-tech text-[10.5px] tabular-nums text-white sm:inline-flex">
                  {displayedLint.score}/100
                </span>
              </div>
            </div>

            <ComparisonResumeStage
              beforeData={SLOP_RESUME}
              afterData={STARTER_PRESETS[0].data}
              design={heroDesign}
              atsMode={heroAts}
              splitPercent={splitPercent}
              onChangeSplit={setSplitPercent}
              height={520}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 font-tech text-[11px] text-white/60">
              <span>← drag the cobalt slider across the glass</span>
              <Link
                href={`/studio?template=${heroTemplate}`}
                className="inline-flex items-center gap-1 text-[#93c5fd] hover:text-white"
              >
                LAUNCH FULL STUDIO →
              </Link>
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <a
              href="#truth"
              className="animate-float-slow inline-flex items-center gap-1.5 font-tech text-[11.5px] uppercase tracking-[0.08em] text-[#111318]/55 hover:text-[#111318]"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              scroll down
            </a>
          </div>
        </section>

        <section
          id="truth"
          className="border-y border-[#111318]/10 bg-[#fdfdfb] py-24 sm:py-32"
        >
          <div className="mx-auto max-w-[960px] px-5 text-center sm:px-8">
            <h2 className="font-display text-[38px] font-medium leading-[1.1] tracking-[-0.035em] text-[#111318] sm:text-[62px]">
              Writing a resume is easy.
              <br />
              <span className="text-[#111318]/45">Knowing </span>
              <span className="relative mx-1 inline-block border-2 border-[#1d4ed8] bg-[#edf2ff]/80 px-3.5 py-0.5 text-[#1d4ed8]">
                what gets interviews
                <span className="absolute -top-1.5 -left-1.5 h-2.5 w-2.5 border-2 border-[#1d4ed8] bg-white" />
                <span className="absolute -top-1.5 -right-1.5 h-2.5 w-2.5 border-2 border-[#1d4ed8] bg-white" />
                <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border-2 border-[#1d4ed8] bg-white" />
                <span className="absolute -right-1.5 -bottom-1.5 h-2.5 w-2.5 border-2 border-[#1d4ed8] bg-white" />
                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded bg-[#1d4ed8] px-1.5 py-0.5 font-tech text-[9.5px] tracking-normal whitespace-nowrap text-white">
                  364 × 68
                </span>
              </span>{" "}
              <span className="text-[#111318]/45">is hard.</span>
            </h2>

            <p className="mt-14 text-[20px] text-[#575b66] sm:text-[22px]">
              Good offers don&apos;t come from
            </p>
          </div>

          <div className="marquee-wrap mt-6 space-y-3 overflow-hidden py-2">
            <div className="animate-marquee-left gap-3">
              {[...TICKER_ROW_1, ...TICKER_ROW_1].map((item, idx) => (
                <span
                  key={`r1-${idx}`}
                  className="mx-1.5 inline-flex items-center gap-2 rounded-full border border-[#111318]/12 bg-[#fcf5e2] px-5 py-2.5 font-tech text-[13.5px] whitespace-nowrap text-[#111318]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#f42615]" />
                  {item}
                </span>
              ))}
            </div>
            <div className="animate-marquee-right gap-3">
              {[...TICKER_ROW_2, ...TICKER_ROW_2].map((item, idx) => (
                <span
                  key={`r2-${idx}`}
                  className="mx-1.5 inline-flex items-center gap-2 rounded-full border border-[#111318]/10 bg-[#f4f3ee] px-5 py-2.5 font-tech text-[13.5px] whitespace-nowrap text-[#575b66]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#111318]/35" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-[720px] px-5 text-center">
            <p className="font-display text-[24px] font-medium tracking-[-0.025em] text-[#111318] sm:text-[32px]">
              That&apos;s called resume theater.
              <br />
              <span className="text-[#575b66]">
                And recruiters spot it in 6 seconds.
              </span>
            </p>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-[1180px] scroll-mt-20 px-4 py-20 sm:px-8 sm:py-28"
        >
          <div className="mb-10 text-center">
            <span className="font-tech text-[11px] uppercase tracking-[0.08em] text-[#1d4ed8]">
              Scroll through the filing cabinet
            </span>
            <h2 className="font-display mt-2 text-[36px] font-medium leading-[1.03] tracking-[-0.035em] text-[#111318] sm:text-[54px]">
              Three steps. Zero resume theater.
            </h2>
          </div>

          <div className="space-y-8">
            <div className="md:sticky md:top-[84px] md:z-10">
              <div className="inline-flex items-center rounded-t-[18px] bg-[#f8e9be] px-5 py-2 font-tech text-[11.5px] uppercase tracking-[0.08em] text-[#111318]">
                01 · Interview
              </div>
              <div className="rounded-[28px] rounded-tl-none border border-[#111318]/10 bg-[#f8e9be] p-7 text-[#111318] shadow-[0_24px_60px_-30px_rgba(17,19,24,0.22)] sm:p-11">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.92fr_1.18fr]">
                  <div>
                    <h3 className="font-display text-[34px] font-medium leading-[1.03] tracking-[-0.035em] sm:text-[48px]">
                      First, we interview the real work out of you.
                    </h3>
                    <div className="mt-5 space-y-1.5 text-[17.5px] leading-[1.5] text-[#111318]/75">
                      <p>Type or click a messy bullet on the right.</p>
                      <p>Watch the red pen strike every buzzword.</p>
                      <p>Answer 1 question. Get a 100/100 diff.</p>
                    </div>
                  </div>
                  <SlopRoaster />
                </div>
              </div>
            </div>

            <div className="md:sticky md:top-[112px] md:z-20">
              <div className="flex md:justify-center">
                <div className="inline-flex items-center rounded-t-[18px] bg-[#1d4ed8] px-5 py-2 font-tech text-[11.5px] uppercase tracking-[0.08em] text-[#edf2ff]">
                  02 · Typeset & X-Ray
                </div>
              </div>
              <div className="rounded-[28px] border border-[#1d4ed8] bg-[#1d4ed8] p-7 text-white shadow-[0_28px_64px_-28px_rgba(29,78,216,0.5)] sm:p-11">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.92fr_1.18fr]">
                  <div>
                    <h3 className="font-display text-[34px] font-medium leading-[1.03] tracking-[-0.035em] text-white sm:text-[48px]">
                      Editorial taste. Zero ATS guesswork.
                    </h3>
                    <p className="mt-4 text-[17px] leading-[1.55] text-white/80">
                      Flip between 4 recruiter-approved templates and{" "}
                      <strong className="font-medium text-white">
                        ATS Robot Vision
                      </strong>{" "}
                      to see the exact linear text stream Greenhouse and Workday read.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {(["craft", "minimal", "swiss", "editorial"] as TemplateId[]).map(
                        (tpl) => {
                          const active = !step2Ats && step2Template === tpl;
                          return (
                            <button
                              key={tpl}
                              type="button"
                              onClick={() => {
                                setStep2Ats(false);
                                setStep2Template(tpl);
                              }}
                              className={cn(
                                "pressable cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium capitalize",
                                active
                                  ? "bg-white text-[#1d4ed8]"
                                  : "bg-white/14 text-white hover:bg-white/22"
                              )}
                            >
                              {tpl}
                            </button>
                          );
                        }
                      )}
                      <button
                        type="button"
                        onClick={() => setStep2Ats((v) => !v)}
                        className={cn(
                          "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium",
                          step2Ats
                            ? "bg-[#111318] text-white"
                            : "bg-white/14 text-white hover:bg-white/22"
                        )}
                      >
                        <ScanText className="h-3.5 w-3.5" />
                        {step2Ats ? "ATS Vision ON" : "Flip ATS X-Ray"}
                      </button>
                    </div>

                    <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 font-tech text-[11px] text-[#c7d7fe]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#72d184]" />
                      VECTOR TEXT · LINEAR FLOW · 100% ATS PASS
                    </div>
                  </div>

                  <div className="rounded-[20px] bg-white/12 p-3 ring-1 ring-white/20">
                    <ScaledResumeFrame
                      data={STARTER_PRESETS[0].data}
                      design={step2Design}
                      mode={step2Ats ? "ats" : "visual"}
                      maxHeight={400}
                      className="rounded-[14px] bg-white shadow-2xl"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="md:sticky md:top-[140px] md:z-30">
              <div className="flex md:justify-end">
                <div className="inline-flex items-center rounded-t-[18px] bg-[#143d1d] px-5 py-2 font-tech text-[11.5px] uppercase tracking-[0.08em] text-[#72d184]">
                  03 · Tailor & Ship
                </div>
              </div>
              <div className="rounded-[28px] rounded-tr-none border border-[#143d1d] bg-[#143d1d] p-7 text-white shadow-[0_32px_70px_-28px_rgba(10,38,16,0.55)] sm:p-11">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.15fr]">
                  <div>
                    <h3 className="font-display text-[34px] font-medium leading-[1.03] tracking-[-0.035em] text-white sm:text-[48px]">
                      One Master Resume. Infinite tailored forks.
                    </h3>
                    <div className="mt-5 space-y-1 text-[17.5px] leading-[1.55] text-[#d5ecd9]">
                      <p>Paste a JD.</p>
                      <p>Fork a named variant.</p>
                      <p>Export vector PDF + standalone Read.cv-style webpage.</p>
                      <p className="font-medium text-[#72d184]">Ready to ship.</p>
                    </div>

                    <div className="mt-7 flex flex-wrap gap-2">
                      {VARIANT_DEMOS.map((v) => {
                        const active = v.id === activeVariant.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setActiveVariantId(v.id)}
                            className={cn(
                              "pressable cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium",
                              active
                                ? "bg-[#72d184] text-[#0a2610]"
                                : "bg-white/10 text-white hover:bg-white/18"
                            )}
                          >
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-[22px] border border-white/12 bg-[#0d2b14] p-6 shadow-2xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                      <div>
                        <div className="font-display text-[20px] font-medium text-white">
                          {activeVariant.label}
                        </div>
                        <div className="mt-0.5 font-tech text-[11.5px] text-[#72d184]">
                          {activeVariant.filename}
                        </div>
                      </div>
                      <span className="rounded-full bg-[#72d184]/20 px-3 py-1 font-tech text-[12px] text-[#72d184]">
                        {activeVariant.score}
                      </span>
                    </div>

                    <p className="mt-4 text-[14px] leading-relaxed text-white/75">
                      {activeVariant.focus}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {activeVariant.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-full border border-white/15 bg-white/6 px-2.5 py-0.5 font-tech text-[11px] text-[#d5ecd9]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 rounded-[14px] bg-white p-4 text-[#111318]">
                      <div className="font-tech text-[10px] uppercase tracking-[0.08em] text-[#1d4ed8]">
                        Top tailored bullet
                      </div>
                      <p className="mt-1.5 text-[14px] font-medium leading-[1.5]">
                        {activeVariant.highlightedBullet}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-4 font-tech text-[11px] text-white/65">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-[#72d184]" />
                        Auto-named vector PDF
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-[#72d184]" />
                        1-file HTML web CV
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <NotificationCascade />

        <MazeToggleSection />

        <BrainDeckSection />

        <section
          id="templates"
          className="mx-auto max-w-[1160px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-tech text-[11px] uppercase tracking-[0.08em] text-[#1d4ed8]">
                Template Playground
              </span>
              <h2 className="font-display mt-2 text-[36px] font-medium leading-[1.04] tracking-[-0.035em] text-[#111318] sm:text-[52px]">
                Four templates. Zero skill bars.
              </h2>
            </div>

            <div className="inline-flex flex-wrap gap-1 rounded-full bg-white/85 p-1 ring-1 ring-[#111318]/10">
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
                      "pressable cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium",
                      active
                        ? "bg-[#111318] text-white"
                        : "text-[#111318]/65 hover:text-[#111318]"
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
                  className="gallery-card group block rounded-[24px] border border-[#111318]/8 bg-[#fdfdfb] p-5"
                >
                  <ScaledResumeFrame
                    data={card.data}
                    design={cardDesign}
                    maxHeight={350}
                    className="rounded-[14px] border border-[#e3e1d8] bg-white shadow-[0_8px_24px_-14px_rgba(17,19,24,0.12)]"
                  />

                  <div className="mt-4 flex items-center justify-between gap-3 px-1">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-[19px] font-medium tracking-[-0.02em] text-[#111318]">
                          {card.title}
                        </span>
                        <span className="rounded-full bg-[#edf2ff] px-2.5 py-0.5 font-tech text-[10px] uppercase text-[#1d4ed8]">
                          {card.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[14px] text-[#575b66]">
                        {card.subtitle}
                      </p>
                    </div>

                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f3ee] text-[#111318] transition-colors group-hover:bg-[#1d4ed8] group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section
          id="pricing"
          className="border-t border-[#111318]/8 bg-[#fdfdfb] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
            <div className="mx-auto max-w-[660px] text-center">
              <span className="font-tech text-[11px] uppercase tracking-[0.08em] text-[#1d4ed8]">
                Anti-Trap Pricing
              </span>
              <h2 className="font-display mt-2 text-[36px] font-medium leading-[1.04] tracking-[-0.035em] text-[#111318] sm:text-[54px]">
                Free to export. Pay only for hosted AI.
              </h2>
              <p className="mt-3 text-[17px] leading-[1.55] text-[#575b66]">
                Other sites hold your PDF hostage after 45 minutes of typing. Export unlimited clean vector PDFs forever on Free.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
              <PricingCard
                name="Free"
                price="$0"
                cadence="forever"
                description="Full typographic studio, zero watermarks, bring your own AI key."
                cta="Start free in Studio"
                href="/studio"
                features={[
                  "All 4 templates (Craft, Minimal, Swiss, Editorial)",
                  "Unlimited vector PDF, Markdown & HTML web exports",
                  "Offline Taste Lint & ATS X-Ray",
                  "BYOK OpenAI / OpenRouter / DeepSeek support",
                ]}
              />

              <PricingCard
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

              <PricingCard
                name="Pro"
                price="$12"
                cadence="/ month"
                description="For builders keeping a living vault & public Read.cv-style web CV."
                cta="Start Pro"
                onSelect={() => setUpgradePlan("pro")}
                features={[
                  "Everything in Job Search Pass",
                  "Hosted yourname.cv web profile (dark & light)",
                  "Cloud sync across devices & version history",
                  "Cancel in 1 click anytime",
                ]}
              />
            </div>

            <div className="mt-20 rounded-[32px] bg-[#111318] px-6 py-16 text-center text-white sm:px-12">
              <h2 className="font-display mx-auto max-w-[680px] text-[36px] font-medium leading-[1.03] tracking-[-0.035em] sm:text-[54px]">
                Hire your AI resume strategist today.
              </h2>
              <p className="mx-auto mt-4 max-w-[460px] text-[17px] text-white/70">
                Drop your old PDF or start fresh in under two minutes.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/studio"
                  className="pressable inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-6 py-3.5 text-[15px] font-medium text-white hover:bg-[#2563eb]"
                >
                  Open Resume Studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/studio?import=1"
                  className="pressable inline-flex items-center gap-2 rounded-full bg-white/12 px-6 py-3.5 text-[15px] font-medium text-white hover:bg-white/20"
                >
                  Drop existing PDF
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3e1d8] bg-[#fdfdfb]">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-[#575b66] sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display font-semibold text-[#111318]"
          >
            <BrandMark size={18} />
            GPTInterviewer
          </Link>
          <div className="flex items-center gap-6 font-tech text-[11.5px]">
            <Link href="/studio" className="hover:text-[#111318]">
              Studio
            </Link>
            <Link href="/studio?mode=ats" className="hover:text-[#111318]">
              ATS X-Ray
            </Link>
            <Link href="/studio?import=1" className="hover:text-[#111318]">
              Import PDF
            </Link>
            <a href="#pricing" className="hover:text-[#111318]">
              Pricing
            </a>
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

function PricingCard({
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
    "pressable mt-8 flex w-full cursor-pointer items-center justify-center rounded-full px-5 py-3 text-[14.5px] font-medium",
    featured
      ? "bg-[#1d4ed8] text-white hover:bg-[#2563eb]"
      : "bg-[#111318] text-white hover:bg-[#1d4ed8]"
  );

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[24px] p-7",
        featured
          ? "bg-[#0f172a] text-white shadow-[0_24px_54px_-24px_rgba(15,23,42,0.5)]"
          : "border border-[#e3e1d8] bg-[#f4f3ee] text-[#111318]"
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[21px] font-medium tracking-[-0.02em]">
            {name}
          </h3>
          {badge && (
            <span className="rounded-full bg-[#1d4ed8] px-3 py-0.5 font-tech text-[10px] uppercase tracking-[0.06em] text-white">
              {badge}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-[46px] font-medium leading-none tracking-[-0.04em] tabular-nums">
            {price}
          </span>
          <span
            className={cn(
              "font-tech text-[12px]",
              featured ? "text-white/60" : "text-[#575b66]"
            )}
          >
            {cadence}
          </span>
        </div>

        <p
          className={cn(
            "mt-3 text-[14.5px] leading-[1.5]",
            featured ? "text-white/75" : "text-[#575b66]"
          )}
        >
          {description}
        </p>

        <ul
          className={cn(
            "mt-6 space-y-2.5 text-[14px] leading-[1.45]",
            featured ? "text-white/85" : "text-[#111318]"
          )}
        >
          {features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5">
              <Check
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  featured ? "text-[#72d184]" : "text-[#1d4ed8]"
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
