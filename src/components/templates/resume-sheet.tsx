"use client";

import { useEffect, useRef, useState } from "react";
import { PreviewMode, ResumeData, ResumeDesign } from "@/types/resume";
import { PAPER_DIMENSIONS } from "./design-tokens";
import { CraftTemplate } from "./craft-template";
import { MinimalTemplate } from "./minimal-template";
import { SwissTemplate } from "./swiss-template";
import { EditorialTemplate } from "./editorial-template";
import { AtsXraySheet } from "./ats-xray-sheet";

interface ResumeSheetProps {
  data: ResumeData;
  design: ResumeDesign;
  previewMode: PreviewMode;
  zoom: number;
  onMeasureHeight?: (heightPx: number, pageHeightPx: number) => void;
}

export function ResumeSheet({
  data,
  design,
  previewMode,
  zoom,
  onMeasureHeight,
}: ResumeSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [transitioning, setTransitioning] = useState(false);
  const prevKeyRef = useRef(`${design.template}:${previewMode}`);

  const dims = PAPER_DIMENSIONS[design.paperSize];

  useEffect(() => {
    const nextKey = `${design.template}:${previewMode}`;
    if (prevKeyRef.current !== nextKey) {
      prevKeyRef.current = nextKey;
      setTransitioning(true);
      const timer = setTimeout(() => setTransitioning(false), 160);
      return () => clearTimeout(timer);
    }
  }, [design.template, previewMode]);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el || !onMeasureHeight || previewMode !== "visual") return;

    const measure = () => {
      onMeasureHeight(el.scrollHeight, dims.heightPx);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [data, design, previewMode, dims.heightPx, onMeasureHeight]);

  return (
    <div
      className="print-scale-reset relative mx-auto"
      style={{
        width: `${dims.widthPx * zoom}px`,
        minHeight: `${dims.heightPx * zoom}px`,
      }}
    >
      <div
        ref={sheetRef}
        className="resume-paper paper-shadow sheet-fade relative bg-white"
        style={{
          width: `${dims.widthPx}px`,
          minHeight: `${dims.heightPx}px`,
          transform: `scale(${zoom})`,
          transformOrigin: "top left",
          opacity: transitioning ? 0.74 : 1,
          filter: transitioning ? "blur(1.5px)" : "none",
        }}
      >
        {previewMode === "ats" ? (
          <AtsXraySheet data={data} design={design} />
        ) : (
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

            <div
              className="no-print pointer-events-none absolute right-0 left-0 flex items-center justify-end pr-2"
              style={{
                top: `${dims.heightPx}px`,
                borderTop: "1px dashed rgba(180, 83, 9, 0.35)",
              }}
            >
              <span className="rounded-b bg-amber-50/90 px-1.5 py-0.5 font-mono text-[9px] text-amber-800">
                Page 1 boundary ({dims.label})
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
