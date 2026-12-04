"use client";

import { useMemo, useState } from "react";
import { Check, CheckCircle2, Copy, ScanText, XCircle } from "lucide-react";
import { ResumeData, ResumeDesign } from "@/types/resume";
import { buildAtsXray } from "@/lib/ats-xray";
import { cn } from "@/lib/utils";

interface AtsXraySheetProps {
  data: ResumeData;
  design: ResumeDesign;
}

export function AtsXraySheet({ data, design }: AtsXraySheetProps) {
  const [copied, setCopied] = useState(false);
  const xray = useMemo(() => buildAtsXray(data, design), [data, design]);

  async function copyPlainText() {
    await navigator.clipboard.writeText(xray.rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="p-9 font-mono text-[12px] leading-relaxed text-[#1d1d1b]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e2da] pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[#6c6a63]">
            <ScanText className="h-3.5 w-3.5 text-emerald-700" />
            ATS X-Ray · Linear Machine Parse Simulation
          </div>
          <p className="mt-1 font-sans text-[12.5px] text-[#5c5a54]">
            Exact top-to-bottom plain-text order extracted by Greenhouse, Lever, and Workday parsers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#7a7870]">
              Parse Score
            </div>
            <div
              className={cn(
                "text-[22px] font-semibold leading-none tabular-nums",
                xray.score >= 80 ? "text-emerald-700" : "text-amber-700"
              )}
            >
              {xray.score}%
            </div>
          </div>
          <button
            type="button"
            onClick={copyPlainText}
            className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#dcdad2] bg-[#faf9f6] px-2.5 py-1.5 font-sans text-[11.5px] font-medium text-[#141413] hover:bg-[#efede7]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy ATS text
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-[#e6e4dd] bg-[#faf9f6] p-3.5 font-sans text-[12px]">
        {xray.checks.map((check) => (
          <div key={check.label} className="flex items-start gap-2">
            {check.passed ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
            ) : (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            )}
            <div>
              <span className="font-medium text-[#141413]">{check.label}</span>
              <span className="text-[#6c6a63]"> — {check.detail}</span>
            </div>
          </div>
        ))}
      </div>

      {xray.detectedKeywords.length > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 text-[10px] uppercase tracking-[0.1em] text-[#7a7870]">
            Indexed Skill & Stack Tokens ({xray.detectedKeywords.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {xray.detectedKeywords.map((kw) => (
              <span
                key={kw}
                className="rounded border border-emerald-200 bg-emerald-50/70 px-1.5 py-0.5 text-[10.5px] text-emerald-900"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-3">
        <div className="text-[10px] uppercase tracking-[0.1em] text-[#7a7870]">
          Parsed Document Stream
        </div>
        {xray.blocks.map((block, idx) => (
          <div
            key={`${block.tag}-${idx}`}
            className="rounded-lg border border-[#eceae2] bg-[#fcfbf8] p-3"
          >
            <div className="mb-1.5 inline-block rounded bg-[#141413] px-1.5 py-0.5 text-[9.5px] tracking-[0.08em] text-[#faf9f6]">
              {block.tag}
            </div>
            <div className="space-y-1 text-[11.5px] text-[#272624]">
              {block.lines.map((line, lineIdx) => (
                <div key={lineIdx} className="whitespace-pre-wrap break-words">
                  {line}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
