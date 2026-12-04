"use client";

import { useState } from "react";
import { ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoastExample {
  id: string;
  chip: string;
  slop: string;
  badWords: string[];
  recruiterThought: string;
  question: string;
  userAnswer: string;
  fixed: string;
}

const ROAST_EXAMPLES: RoastExample[] = [
  {
    id: "synergy",
    chip: "Checkout fluff",
    slop: "Spearheaded cross-functional synergy to leverage cutting-edge frontend frameworks for a seamless checkout experience.",
    badWords: ["Spearheaded", "synergy", "leverage", "cutting-edge", "seamless"],
    recruiterThought: "5 AI clichés in 1 sentence. Closed tab in 3.8s.",
    question: "Skip the buzzwords — how much smaller did the bundle get, and did conversion move?",
    userAnswer: "Bundle went 142KB → 48KB, mobile conversion jumped +3.8 pts (~$29M GMV).",
    fixed:
      "Redesigned mobile checkout across 18 currencies, cutting bundle size from 142KB to 48KB gzipped and lifting conversion +3.8 pts (+$29M annualized GMV).",
  },
  {
    id: "responsible",
    chip: "Passive opener",
    slop: "Responsible for helping with backend sync performance and worked on making workspace loading faster for teams.",
    badWords: ["Responsible for", "helping with", "worked on"],
    recruiterThought: "Reads like a job description, not what you shipped.",
    question: "What did you build specifically, and what was load time before vs. after?",
    userAnswer: "IndexedDB + delta snapshots. Cold load dropped 2.4s → 310ms for 180K weekly teams.",
    fixed:
      "Re-architected client sync with IndexedDB and delta snapshots, cutting cold workspace load from 2.4s to 310ms across 180K weekly active teams.",
  },
  {
    id: "ai-hype",
    chip: "AI buzzword soup",
    slop: "Utilized dynamic, transformative LLMs to foster robust AI workflows across a fast-paced environment.",
    badWords: ["Utilized", "dynamic", "transformative", "foster", "robust", "fast-paced"],
    recruiterThought: "Says zero concrete things. Did anyone use it?",
    question: "What was the user acceptance rate, and what happened to token cost?",
    userAnswer: "Structured tool calls took acceptance from 19% to 54% and cut token spend 41%.",
    fixed:
      "Built an inline AI diff workflow with structured tool calls, raising suggestion acceptance from 19% to 54% while cutting median token spend by 41%.",
  },
];

export function SlopRoaster() {
  const [selectedId, setSelectedId] = useState<string>("synergy");
  const [step, setStep] = useState<"roast" | "interview" | "fixed">("roast");

  const active =
    ROAST_EXAMPLES.find((item) => item.id === selectedId) || ROAST_EXAMPLES[0];

  function selectExample(id: string) {
    setSelectedId(id);
    setStep("roast");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {ROAST_EXAMPLES.map((item) => {
            const selected = item.id === active.id;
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
        </div>

        {step !== "roast" && (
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

      <div className="rounded-[20px] border border-[#111318]/10 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(17,19,24,0.22)] sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="font-tech text-[11px] uppercase tracking-[0.06em] text-[#f42615]">
            {step === "fixed" ? "BEFORE · KILLED" : `FLAGGED · ${active.badWords.length} CLICHÉS`}
          </span>
          <span className="rounded-full bg-[#ffb4af]/45 px-2.5 py-0.5 font-tech text-[10.5px] text-[#8a140a]">
            {active.recruiterThought}
          </span>
        </div>

        <p
          className={cn(
            "mt-3 text-[16px] leading-[1.55]",
            step === "fixed" ? "text-[#848894] line-through" : "text-[#111318]"
          )}
        >
          {highlightBadWords(active.slop, active.badWords, step === "fixed")}
        </p>

        {step === "roast" && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => setStep("interview")}
              className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1d4ed8] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[#1e40af]"
            >
              Let the Interviewer fix this
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {(step === "interview" || step === "fixed") && (
          <div className="mt-4 space-y-3 border-t border-[#e3e1d8] pt-4">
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
              <div className="rounded-[14px] border border-[#72d184] bg-[#f0faf2] p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-tech text-[10.5px] uppercase tracking-[0.06em] text-[#143d1d]">
                    <Check className="h-3.5 w-3.5" />
                    APPLIED · TASTE 100/100 · 0 CLICHÉS
                  </span>
                </div>
                <p className="mt-1.5 text-[15px] font-medium leading-[1.5] text-[#111318]">
                  {active.fixed}
                </p>
              </div>
            )}
          </div>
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
        className="rounded bg-[#ffb4af]/65 px-1 py-0.5 text-[#8a140a] line-through decoration-[#f42615] decoration-2"
      >
        {part}
      </mark>
    );
  });
}
