"use client";

import { useEffect, useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { ResumeData, ResumeDesign } from "@/types/resume";
import { CraftTemplate } from "@/components/templates/craft-template";
import { MinimalTemplate } from "@/components/templates/minimal-template";
import { SwissTemplate } from "@/components/templates/swiss-template";
import { EditorialTemplate } from "@/components/templates/editorial-template";
import { AtsXraySheet } from "@/components/templates/ats-xray-sheet";

interface ComparisonResumeStageProps {
  beforeData: ResumeData;
  afterData: ResumeData;
  design: ResumeDesign;
  atsMode: boolean;
  splitPercent: number;
  onChangeSplit: (next: number) => void;
  height?: number;
}

export function ComparisonResumeStage({
  beforeData,
  afterData,
  design,
  atsMode,
  splitPercent,
  onChangeSplit,
  height = 490,
}: ComparisonResumeStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [scale, setScale] = useState(0.75);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) {
        setScale(Math.min(1, el.clientWidth / 816));
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function updateFromClientX(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    onChangeSplit(Math.max(0, Math.min(100, Math.round(ratio))));
  }

  function renderResume(data: ResumeData) {
    return (
      <>
        {design.template === "craft" && (
          <CraftTemplate data={data} design={design} />
        )}
        {design.template === "minimal" && (
          <MinimalTemplate data={data} design={design} />
        )}
        {design.template === "swiss" && (
          <SwissTemplate data={data} design={design} />
        )}
        {design.template === "editorial" && (
          <EditorialTemplate data={data} design={design} />
        )}
      </>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if (atsMode) return;
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current || atsMode) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      className="relative overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-[0_20px_50px_-28px_rgba(0,0,0,0.22)] select-none"
      style={{
        height: `${height}px`,
        cursor: atsMode ? "default" : "ew-resize",
      }}
    >
      {atsMode ? (
        <div
          className="origin-top-left"
          style={{ width: "816px", transform: `scale(${scale})` }}
        >
          <AtsXraySheet data={afterData} design={design} />
        </div>
      ) : (
        <>
          <div
            className="pointer-events-none absolute inset-0 origin-top-left"
            style={{ width: "816px", transform: `scale(${scale})` }}
          >
            {renderResume(afterData)}
          </div>

          <div
            className="pointer-events-none absolute inset-0 bg-[#fffafa]"
            style={{
              clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
            }}
          >
            <div
              className="origin-top-left opacity-85"
              style={{ width: "816px", transform: `scale(${scale})` }}
            >
              {renderResume(beforeData)}
            </div>
          </div>

          {splitPercent > 3 && splitPercent < 97 && (
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-[#ff5a00]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-9 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-[#141414] text-white shadow-md">
                <GripVertical className="h-3.5 w-3.5" />
              </div>
              <span className="absolute top-3 right-2.5 rounded-full bg-rose-600 px-2 py-0.5 font-mono text-[9.5px] font-medium whitespace-nowrap text-white shadow-xs">
                AI Slop
              </span>
              <span className="absolute top-3 left-2.5 rounded-full bg-[#141414] px-2 py-0.5 font-mono text-[9.5px] font-medium whitespace-nowrap text-white shadow-xs">
                Interviewed
              </span>
            </div>
          )}
        </>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-white via-white/80 to-transparent" />
    </div>
  );
}
