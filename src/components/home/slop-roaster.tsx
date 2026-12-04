"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, PenLine, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoastExample {
  id: string;
  chip: string;
  slop: string;
  question: string;
  userAnswer: string;
  fixed: string;
}

const BANNED_PHRASES = [
  "spearheaded",
  "leveraged",
  "leverage",
  "synergy",
  "passionate",
  "results-driven",
  "cutting-edge",
  "utilized",
  "utilizing",
  "orchestrated",
  "revolutionized",
  "transformative",
  "dynamic",
  "fast-paced",
  "foster",
  "fostered",
  "seamless",
  "robust",
  "holistic",
  "responsible for",
  "helped with",
  "helping with",
  "worked on",
  "assisted with",
];

const ROAST_EXAMPLES: RoastExample[] = [
  {
    id: "synergy",
    chip: "Checkout fluff",
    slop: "Spearheaded cross-functional synergy to leverage cutting-edge frontend frameworks for a seamless checkout experience.",
    question:
      "Skip the buzzwords — how much smaller did the bundle get, and did mobile conversion move?",
    userAnswer:
      "Bundle dropped 142KB → 48KB, mobile conversion jumped +3.8 pts (~$29M GMV).",
    fixed:
      "Redesigned mobile checkout across 18 currencies, cutting bundle size from 142KB to 48KB gzipped and lifting conversion +3.8 pts (+$29M annualized GMV).",
  },
  {
    id: "responsible",
    chip: "Passive opener",
    slop: "Responsible for helping with backend sync performance and worked on making workspace loading faster for teams.",
    question:
      "What architecture did you actually ship, and what was cold load before vs. after?",
    userAnswer:
      "IndexedDB + delta snapshots. Cold load dropped 2.4s → 310ms for 180K weekly teams.",
    fixed:
      "Re-architected client sync with IndexedDB and delta snapshots, cutting cold workspace load from 2.4s to 310ms across 180K weekly active teams.",
  },
  {
    id: "ai-hype",
    chip: "AI buzzword soup",
    slop: "Utilized dynamic, transformative LLMs to foster robust AI workflows across a fast-paced environment.",
    question:
      "Forget 'transformative' — what was the user acceptance rate and what happened to token spend?",
    userAnswer:
      "Structured tool calls took acceptance from 19% to 54% and cut token spend 41%.",
    fixed:
      "Built an inline AI diff workflow with structured tool calls, raising suggestion acceptance from 19% to 54% while cutting median token spend by 41%.",
  },
];

const METRIC_RE = /(\d+(\.\d+)?\s*(%|x|k|m|b|ms|s|kb|mb|\+)|(\$|€|£)\s*\d+|\b\d{2,}\b)/i;

export function SlopRoaster() {
  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [selectedId, setSelectedId] = useState<string>("synergy");
  const [step, setStep] = useState<"roast" | "interview" | "fixed">("roast");
  const [customText, setCustomText] = useState(
    "Responsible for leveraging cutting-edge microservices to deliver seamless performance."
  );

  const active =
    ROAST_EXAMPLES.find((item) => item.id === selectedId) || ROAST_EXAMPLES[0];

  const inspectedText = mode === "custom" ? customText : active.slop;

  const hits = useMemo(() => {
    const lower = inspectedText.toLowerCase();
    return BANNED_PHRASES.filter((phrase) => {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "i").test(lower);
    });
  }, [inspectedText]);

  const hasMetric = METRIC_RE.test(inspectedText);
  const isCleanCustom = mode === "custom" && hits.length === 0 && hasMetric && inspectedText.trim().length > 20;

  function selectExample(id: string) {
    setMode("preset");
    setSelectedId(id);
    setStep("roast");
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {ROAST_EXAMPLES.map((item) => {
            const selected = mode === "preset" && item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectExample(item.id)}
                className={cn(
                  "pressable cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-medium",
                  selected
                    ? "bg-[#111318] text-white"
                    : "bg-white/80 text-[#111318] hover:bg-white"
                )}
              >
                {item.chip}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMode("custom");
              setStep("roast");
            }}
            className={cn(
              "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium",
              mode === "custom"
                ? "bg-[#1d4ed8] text-white"
                : "bg-white/80 text-[#1d4ed8] hover:bg-white"
            )}
          >
            <PenLine className="h-3 w-3" />
            Type your own
          </button>
        </div>

        {mode === "preset" && step !== "roast" && (
          <button
            type="button"
            onClick={() => setStep("roast")}
            className="pressable inline-flex cursor-pointer items-center gap-1 font-tech text-[11px] text-[#111318]/65 hover:text-[#111318]"
          >
            <RotateCcw className="h-3 w-3" />
            replay
          </button>
        )}
      </div>

      <div className="relative overflow-hidden rounded-[22px] border border-[#111318]/12 bg-white p-5 shadow-[0_22px_50px_-26px_rgba(17,19,24,0.28)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={cn(
              "font-tech text-[11px] uppercase tracking-[0.06em]",
              step === "fixed" || isCleanCustom
                ? "text-[#143d1d]"
                : "text-[#f42615]"
            )}
          >
            {step === "fixed"
              ? "BEFORE · RETIRED"
              : isCleanCustom
                ? "CLEAN · ZERO CLICHÉS + REAL METRIC"
                : `RED PEN · ${hits.length} CLICHÉ${hits.length === 1 ? "" : "S"}${!hasMetric ? " · NO METRIC" : ""}`}
          </span>

          <motion.span
            key={`${mode}-${step}-${hits.length}-${hasMetric}`}
            initial={{ scale: 0.88, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: -2 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className={cn(
              "rounded-md border px-2.5 py-0.5 font-tech text-[10.5px] uppercase tracking-[0.06em]",
              step === "fixed" || isCleanCustom
                ? "border-[#143d1d]/30 bg-[#f0faf2] text-[#143d1d]"
                : "border-[#f42615]/30 bg-[#ffb4af]/40 text-[#8a140a]"
            )}
          >
            {step === "fixed" || isCleanCustom
              ? "SHORTLISTED ✓"
              : "CLOSED TAB IN 4.1s"}
          </motion.span>
        </div>

        {mode === "custom" ? (
          <div className="mt-3 space-y-3">
            <textarea
              rows={2}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Paste one of your resume bullets here..."
              className="w-full resize-none rounded-[12px] border border-[#e3e1d8] bg-[#fdfdfb] px-3.5 py-2.5 text-[14.5px] leading-[1.5] text-[#111318] focus:border-[#1d4ed8] focus:outline-none"
            />
            <div className="rounded-[12px] bg-[#f4f3ee] px-4 py-3 text-[15px] leading-[1.55] text-[#111318]">
              {highlightBadWords(customText || "Type a bullet above...", hits, false)}
            </div>
            <p className="font-tech text-[11px] text-[#575b66]">
              {isCleanCustom
                ? "Nice! Plain verb + concrete proof. Ready for your Craft resume."
                : !hasMetric
                  ? "Interviewer asks: What was the real number before vs. after (latency, users, revenue, team size)?"
                  : `Interviewer says: Delete "${hits[0]}" — replace with what you actually built or changed.`}
            </p>
          </div>
        ) : (
          <>
            <p
              className={cn(
                "mt-3 text-[16px] leading-[1.55]",
                step === "fixed"
                  ? "text-[#848894] line-through"
                  : "text-[#111318]"
              )}
            >
              {highlightBadWords(active.slop, hits, step === "fixed")}
            </p>

            {step === "roast" && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep("interview")}
                  className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1d4ed8] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[#1e40af]"
                >
                  Interrogate this bullet
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              {(step === "interview" || step === "fixed") && (
                <motion.div
                  key="interview-body"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  className="mt-4 space-y-3 border-t border-[#e3e1d8] pt-4"
                >
                  <div className="rounded-[14px] bg-[#edf2ff] px-4 py-3">
                    <div className="font-tech text-[10px] uppercase tracking-[0.08em] text-[#1d4ed8]">
                      Interviewer asks
                    </div>
                    <p className="mt-1 text-[14.5px] font-medium text-[#111318]">
                      {active.question}
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-[#f4f3ee] px-4 py-3">
                    <div className="font-tech text-[10px] uppercase tracking-[0.08em] text-[#575b66]">
                      You reply in plain English
                    </div>
                    <p className="mt-1 text-[14.5px] text-[#111318]">
                      “{active.userAnswer}”
                    </p>
                  </div>

                  {step === "interview" ? (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setStep("fixed")}
                        className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111318] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[#1d4ed8]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Apply 1-click resume patch
                      </button>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ scale: 0.96, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      className="rounded-[14px] border border-[#72d184] bg-[#f0faf2] p-4"
                    >
                      <span className="inline-flex items-center gap-1.5 font-tech text-[10.5px] uppercase tracking-[0.06em] text-[#143d1d]">
                        <Check className="h-3.5 w-3.5" />
                        APPLIED · TASTE 100/100 · 0 CLICHÉS
                      </span>
                      <p className="mt-1.5 text-[15px] font-medium leading-[1.5] text-[#111318]">
                        {active.fixed}
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}

function highlightBadWords(
  text: string,
  badWords: string[],
  muted: boolean
): React.ReactNode {
  if (muted || badWords.length === 0) return text;

  const escaped = badWords
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isHit = badWords.some((w) => w.toLowerCase() === part.toLowerCase());
    if (!isHit) return <span key={idx}>{part}</span>;
    return (
      <mark
        key={idx}
        className="rounded bg-[#ffb4af]/70 px-1 py-0.5 text-[#8a140a] line-through decoration-[#f42615] decoration-2"
      >
        {part}
      </mark>
    );
  });
}
