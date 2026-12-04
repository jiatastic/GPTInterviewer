"use client";

import { useEffect, useRef, useState } from "react";
import { ResumeData, ResumeDesign } from "@/types/resume";
import { CraftTemplate } from "./craft-template";
import { MinimalTemplate } from "./minimal-template";
import { SwissTemplate } from "./swiss-template";
import { EditorialTemplate } from "./editorial-template";
import { AtsXraySheet } from "./ats-xray-sheet";

interface ScaledResumeFrameProps {
  data: ResumeData;
  design: ResumeDesign;
  mode?: "visual" | "ats";
  maxHeight?: number;
  baseWidth?: number;
  fadeBottom?: boolean;
  className?: string;
}

export function ScaledResumeFrame({
  data,
  design,
  mode = "visual",
  maxHeight = 360,
  baseWidth = 816,
  fadeBottom = true,
  className,
}: ScaledResumeFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(Math.min(1, width / baseWidth));
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [baseWidth]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        height: `${maxHeight}px`,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        className="pointer-events-none origin-top-left select-none"
        style={{
          width: `${baseWidth}px`,
          transform: `scale(${scale})`,
        }}
      >
        {mode === "ats" ? (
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
          </>
        )}
      </div>
      {fadeBottom && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/80 to-transparent" />
      )}
    </div>
  );
}
