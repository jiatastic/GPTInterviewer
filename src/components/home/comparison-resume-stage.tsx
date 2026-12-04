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
  height = 540,
}: ComparisonResumeStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [scale, setScale] = useState(0.75);
  const [transitioning, setTransitioning] = useState(false);
  const prevKeyRef = useRef(`${design.template}:${atsMode}`);

  useEffect(() => {
    const nextKey = `${design.template}:${atsMode}`;
    if (prevKeyRef.current !== nextKey) {
      prevKeyRef.current = nextKey;
      setTransitioning(true);
      const timer = setTimeout(() => setTransitioning(false), 160);
      return () => clearTimeout(timer);
    }
  }, [design.template, atsMode]);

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
      className="sheet-fade relative overflow-hidden rounded-[18px] border border-[#111318]/10 bg-white shadow-[0_24px_60px_-24px_rgba(17,19,24,0.24)] select-none"
      style={{
        height: `${height}px`,
        cursor: atsMode ? "default" : "ew-resize",
        opacity: transitioning ? 0.78 : 1,
        filter: transitioning ? "blur(1.5px)" : "none",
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
            className="pointer-events-none absolute inset-0 bg-[#f9f9f8]"
            style={{
              clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
            }}
          >
            <div
              className="origin-top-left opacity-80"
              style={{ width: "816px", transform: `scale(${scale})` }}
            >
              {renderResume(beforeData)}
            </div>
          </div>

          {splitPercent > 3 && splitPercent < 97 && (
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] bg-[#1d4ed8]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-10 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#1d4ed8] text-white shadow-lg">
                <GripVertical className="h-4 w-4" />
              </div>
              <span className="absolute top-3 right-3 rounded-full bg-[#f42615] px-2.5 py-0.5 font-tech text-[10px] uppercase tracking-[0.06em] whitespace-nowrap text-white shadow-sm">
                AI Slop
              </span>
              <span className="absolute top-3 left-3 rounded-full bg-[#1d4ed8] px-2.5 py-0.5 font-tech text-[10px] uppercase tracking-[0.06em] whitespace-nowrap text-white shadow-sm">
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
