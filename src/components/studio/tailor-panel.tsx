"use client";

import { useState } from "react";
import {
  Check,
  Crosshair,
  GitBranchPlus,
  Loader2,
  Scissors,
  Sparkles,
} from "lucide-react";
import {
  AiSettings,
  JdTailorResult,
  ResumeData,
  ResumePatch,
} from "@/types/resume";
import { AiRequestError, postAi } from "@/lib/ai-client";
import { applyResumePatch } from "@/lib/export";
import { PatchCard } from "./patch-card";

interface TailorPanelProps {
  masterResume: ResumeData;
  activeResume: ResumeData;
  isOnMaster: boolean;
  aiSettings: AiSettings;
  onApplyPatch: (patch: ResumePatch) => void;
  onSaveAsVariant: (input: {
    name: string;
    company?: string;
    role?: string;
    matchScore?: number;
    jobDescription: string;
    data: ResumeData;
  }) => void;
  onRequireApiKey: () => void;
}

export function TailorPanel({
  masterResume,
  activeResume,
  isOnMaster,
  aiSettings,
  onApplyPatch,
  onSaveAsVariant,
  onRequireApiKey,
}: TailorPanelProps) {
  const [jd, setJd] = useState("");
  const [variantName, setVariantName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JdTailorResult | null>(null);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedVariant, setSavedVariant] = useState(false);

  async function runTailor() {
    if (jd.trim().length < 20 || loading) return;
    setError(null);
    setLoading(true);
    setAppliedIds([]);
    setSavedVariant(false);

    try {
      const data = await postAi<JdTailorResult>(
        "/api/ai/tailor",
        { resume: masterResume, jobDescription: jd.trim() },
        aiSettings
      );
      setResult(data);
      const suggested = [data.suggestedCompany, data.suggestedRole]
        .filter(Boolean)
        .join(" · ");
      if (suggested) {
        setVariantName(suggested);
      } else if (!variantName.trim()) {
        setVariantName("Tailored Variant");
      }
    } catch (err) {
      if (err instanceof AiRequestError && err.code === "MISSING_API_KEY") {
        setError("Add an OpenAI or OpenRouter API key to tailor against a JD.");
        onRequireApiKey();
      } else {
        setError(err instanceof Error ? err.message : "Failed to tailor resume.");
      }
    } finally {
      setLoading(false);
    }
  }

  function applyOne(patch: ResumePatch) {
    onApplyPatch(patch);
    setAppliedIds((prev) => [...prev, patch.id]);
  }

  function applyAll() {
    if (!result) return;
    for (const patch of result.patches) {
      if (!appliedIds.includes(patch.id)) {
        onApplyPatch(patch);
      }
    }
    setAppliedIds(result.patches.map((p) => p.id));
  }

  function handleSaveVariant() {
    if (!result) return;
    let derived: ResumeData = JSON.parse(
      JSON.stringify(isOnMaster ? masterResume : activeResume)
    );
    for (const patch of result.patches) {
      derived = applyResumePatch(derived, patch);
    }
    onSaveAsVariant({
      name: variantName.trim() || "Tailored Variant",
      company: result.suggestedCompany,
      role: result.suggestedRole,
      matchScore: result.matchScore,
      jobDescription: jd.trim(),
      data: derived,
    });
    setSavedVariant(true);
  }

  return (
    <div className="thin-scrollbar flex h-full flex-col overflow-y-auto px-4 py-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-black/50">
          <Crosshair className="h-3 w-3" />
          Master Vault → JD Variant
        </div>
        <p className="text-[12.5px] leading-relaxed text-black/50">
          Paste a Job Description. We tailor strictly from your Master Resume without fabricating skills, then let you fork a named JD Variant while keeping Master untouched.
        </p>
      </div>

      <div className="mt-3 space-y-2">
        <textarea
          rows={6}
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste the full Job Description here..."
          className="w-full resize-y rounded-xl border border-black/[0.1] bg-white p-3 text-[12.5px] leading-relaxed text-[#141414] placeholder:text-black/35 focus:border-[#141413] focus:outline-none"
        />
        <button
          type="button"
          disabled={jd.trim().length < 20 || loading}
          onClick={runTailor}
          className="pressable inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#141414] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analyzing JD & drafting truthful diffs...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Tailor from Master Resume
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-5 space-y-4 pb-6">
          <div className="rounded-xl border border-black/[0.08] bg-white p-3.5">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-black/50">
                Estimated Fit
              </span>
              <span className="font-mono text-[22px] font-semibold tabular-nums text-[#141414]">
                {result.matchScore}
                <span className="text-[12px] font-normal text-black/40">/100</span>
              </span>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#272624]">
              {result.verdict}
            </p>

            <div className="mt-3 flex items-center gap-2 border-t border-black/[0.06] pt-3">
              <input
                type="text"
                value={variantName}
                onChange={(e) => {
                  setVariantName(e.target.value);
                  setSavedVariant(false);
                }}
                placeholder="Variant name (e.g. Linear · Staff FE)"
                className="min-w-0 flex-1 rounded-md border border-black/[0.1] bg-[#fafafa] px-2.5 py-1.5 text-[12px] text-[#141414] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveVariant}
                className="pressable inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[#0b74de] px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#0961ba]"
              >
                {savedVariant ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Forked
                  </>
                ) : (
                  <>
                    <GitBranchPlus className="h-3.5 w-3.5" />
                    Fork JD Variant
                  </>
                )}
              </button>
            </div>
          </div>

          {result.missingKeywords.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.1em] text-black/50">
                Missing / Under-emphasized Signal
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {result.missingKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-black/[0.08] bg-white px-2 py-0.5 font-mono text-[11px] text-[#3a3935]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.cutSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-black/50">
                <Scissors className="h-3 w-3" />
                Consider Cutting for This Role
              </h3>
              <ul className="space-y-1 text-[12px] text-[#4c4a44]">
                {result.cutSuggestions.map((item, idx) => (
                  <li key={idx} className="rounded-md bg-[#f4f4f4] px-2.5 py-1.5">
                    — {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.patches.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.1em] text-black/50">
                  Proposed Rewrites ({result.patches.length})
                </h3>
                {appliedIds.length < result.patches.length && (
                  <button
                    type="button"
                    onClick={applyAll}
                    className="pressable cursor-pointer text-[11.5px] font-medium text-[#141414] underline underline-offset-2"
                  >
                    Apply to active
                  </button>
                )}
              </div>
              {result.patches.map((patch) => (
                <PatchCard
                  key={patch.id}
                  patch={patch}
                  applied={appliedIds.includes(patch.id)}
                  onApply={applyOne}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
