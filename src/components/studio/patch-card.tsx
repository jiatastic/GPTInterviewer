"use client";

import { Check, Plus, Sparkles } from "lucide-react";
import { ResumePatch } from "@/types/resume";
import { cn } from "@/lib/utils";

interface PatchCardProps {
  patch: ResumePatch;
  applied: boolean;
  onApply: (patch: ResumePatch) => void;
}

export function PatchCard({ patch, applied, onApply }: PatchCardProps) {
  const label = getPatchLabel(patch);

  return (
    <div
      className={cn(
        "rounded-lg border p-3 text-[12.5px] transition-colors duration-150",
        applied
          ? "border-emerald-200/80 bg-emerald-50/50"
          : "border-[#e4e2da] bg-white"
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#6c6a63]">
          <Sparkles className="h-3 w-3 text-[#141413]" />
          {label}
        </span>
        <button
          type="button"
          disabled={applied}
          onClick={() => onApply(patch)}
          className={cn(
            "pressable inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium",
            applied
              ? "cursor-default bg-emerald-700/10 text-emerald-800"
              : "cursor-pointer bg-[#141413] text-[#faf9f6] hover:bg-[#2a2a28]"
          )}
        >
          {applied ? (
            <>
              <Check className="h-3 w-3" />
              Applied
            </>
          ) : (
            <>
              <Plus className="h-3 w-3" />
              Apply
            </>
          )}
        </button>
      </div>

      {patch.type === "replace_bullet" && (
        <div className="space-y-1.5">
          {patch.before && (
            <p className="rounded bg-rose-50/70 px-2 py-1 text-[#7f5a5a] line-through decoration-rose-300">
              {patch.before}
            </p>
          )}
          <p className="rounded bg-emerald-50/70 px-2 py-1.5 font-medium text-[#141413]">
            {patch.after}
          </p>
        </div>
      )}

      {patch.type === "add_bullet" && (
        <p className="rounded bg-emerald-50/70 px-2 py-1.5 font-medium text-[#141413]">
          + {patch.after}
        </p>
      )}

      {patch.type === "update_summary" && (
        <div className="space-y-1.5">
          {patch.before && (
            <p className="rounded bg-rose-50/70 px-2 py-1 text-[#7f5a5a] line-through decoration-rose-300">
              {patch.before}
            </p>
          )}
          <p className="rounded bg-emerald-50/70 px-2 py-1.5 font-medium text-[#141413]">
            {patch.after}
          </p>
        </div>
      )}

      {patch.type === "add_experience" && (
        <div className="rounded bg-emerald-50/60 px-2.5 py-2 text-[#141413]">
          <div className="font-semibold">
            {patch.item.role} · {patch.item.company}
          </div>
          <ul className="mt-1 space-y-0.5 text-[12px] text-[#3a3935]">
            {patch.item.bullets.map((b, i) => (
              <li key={i}>— {b}</li>
            ))}
          </ul>
        </div>
      )}

      {patch.type === "add_project" && (
        <div className="rounded bg-emerald-50/60 px-2.5 py-2 text-[#141413]">
          <div className="font-semibold">
            {patch.item.name}
            {patch.item.subtitle ? ` — ${patch.item.subtitle}` : ""}
          </div>
          <ul className="mt-1 space-y-0.5 text-[12px] text-[#3a3935]">
            {patch.item.bullets.map((b, i) => (
              <li key={i}>— {b}</li>
            ))}
          </ul>
        </div>
      )}

      {patch.reason && (
        <p className="mt-2 text-[11.5px] leading-snug text-[#6c6a63]">
          {patch.reason}
        </p>
      )}
    </div>
  );
}

function getPatchLabel(patch: ResumePatch): string {
  switch (patch.type) {
    case "replace_bullet":
      return `Rewrite ${patch.section} bullet`;
    case "add_bullet":
      return `Add ${patch.section} bullet`;
    case "update_summary":
      return "Update summary";
    case "add_experience":
      return "Add experience entry";
    case "add_project":
      return "Add project entry";
  }
}
