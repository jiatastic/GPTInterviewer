"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const OLD_WAY_STEPS = [
  { n: "01", text: "Open a blank Google Doc and stare at it for 20 min" },
  { n: "02", text: "Fight 2-column margins until 1 bullet spills to page 2" },
  { n: "03", text: "Ask ChatGPT → paste 'spearheaded cross-functional synergy'" },
  { n: "04", text: "Try a resume website → hit a $29.95 download paywall" },
  { n: "05", text: "Workday ATS scrambles your fancy sidebar into gibberish" },
  { n: "06", text: "Save Resume_FINAL_v14_Stripe_REAL.pdf → get ghosted" },
];

const NEW_WAY_STEPS = [
  { n: "01", text: "Talk for 3 minutes — Interviewer pulls out real numbers" },
  { n: "02", text: "Accept 1-click diff patches with zero AI clichés" },
  { n: "03", text: "Flip ATS X-Ray to verify 100% linear machine parse" },
  { n: "04", text: "Export crisp vector PDF + standalone web CV for $0" },
];

export function MazeToggleSection() {
  const [newWay, setNewWay] = useState(false);

  return (
    <section
      id="old-vs-new"
      className="mx-auto max-w-[1160px] scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="flex flex-col items-center text-center">
        <span className="font-tech text-[11px] uppercase tracking-[0.08em] text-[#575b66]">
          Flip the switch
        </span>
        <h2 className="font-display mt-3 text-[38px] font-medium leading-[1.03] tracking-[-0.035em] text-[#111318] sm:text-[58px]">
          {newWay ? "The GPTInterviewer way." : "The old way is a maze."}
        </h2>

        <div className="mt-8 flex items-center gap-4">
          <span
            className={cn(
              "font-display text-[17px] font-medium transition-colors",
              !newWay ? "text-[#111318]" : "text-[#111318]/40"
            )}
          >
            Old way
          </span>

          <button
            type="button"
            role="switch"
            aria-checked={newWay}
            aria-label="Toggle between Old Way and GPTInterviewer Way"
            onClick={() => setNewWay((v) => !v)}
            className={cn(
              "pressable relative inline-flex h-[54px] w-[108px] cursor-pointer items-center rounded-full p-1.5 transition-colors duration-200",
              newWay
                ? "bg-[#1d4ed8] shadow-[0_14px_30px_-10px_rgba(29,78,216,0.6)]"
                : "bg-[#111318]"
            )}
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 460, damping: 28 }}
              className={cn(
                "flex h-[42px] w-[42px] items-center justify-center rounded-full bg-white font-tech text-[11px] font-semibold shadow-md",
                newWay ? "ml-auto text-[#1d4ed8]" : "mr-auto text-[#111318]"
              )}
            >
              {newWay ? "ON" : "OFF"}
            </motion.span>
          </button>

          <span
            className={cn(
              "font-display text-[17px] font-medium transition-colors",
              newWay ? "text-[#1d4ed8]" : "text-[#111318]/40"
            )}
          >
            Our way
          </span>
        </div>
      </div>

      <div
        className={cn(
          "mt-10 overflow-hidden rounded-[32px] border p-6 transition-colors duration-300 sm:p-10",
          newWay
            ? "border-[#1d4ed8]/25 bg-[#edf2ff]"
            : "border-[#111318]/10 bg-[#fdfdfb]"
        )}
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-tech text-[11px] uppercase tracking-[0.06em]",
              newWay
                ? "bg-[#1d4ed8] text-white"
                : "bg-[#ffb4af]/55 text-[#8a140a]"
            )}
          >
            {newWay
              ? "STRAIGHT LINE · 6 MINUTES · 100% ATS"
              : "SPAGHETTI LOOP · 4.5 HOURS · $29.95 PAYWALL"}
          </span>

          {!newWay ? (
            <button
              type="button"
              onClick={() => setNewWay(true)}
              className="pressable cursor-pointer font-tech text-[11.5px] text-[#1d4ed8] underline underline-offset-4"
            >
              Escape the maze →
            </button>
          ) : (
            <Link
              href="/studio"
              className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1e40af]"
            >
              Try it now
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!newWay ? (
            <motion.div
              key="old-maze"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="relative"
            >
              <svg
                viewBox="0 0 960 110"
                className="mb-5 hidden w-full text-[#f42615]/55 md:block"
                fill="none"
                aria-hidden
              >
                <path
                  d="M20 55 C 90 5, 130 105, 210 45 C 280 -5, 310 105, 395 60 C 470 10, 520 105, 610 40 C 685 -5, 740 105, 835 55 C 885 25, 915 80, 945 55"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
              </svg>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {OLD_WAY_STEPS.map((item, idx) => (
                  <div
                    key={item.n}
                    style={{
                      transform:
                        idx % 2 === 0 ? "rotate(-0.6deg)" : "rotate(0.6deg)",
                    }}
                    className="rounded-[18px] border border-[#111318]/10 bg-[#f4f3ee] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-tech text-[11px] text-[#f42615]">
                        DETOUR {item.n}
                      </span>
                      <XCircle className="h-4 w-4 text-[#f42615]/75" />
                    </div>
                    <p className="mt-2 text-[14.5px] leading-[1.45] text-[#111318]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="new-express"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="relative"
            >
              <svg
                viewBox="0 0 960 44"
                className="mb-5 hidden w-full text-[#1d4ed8] md:block"
                fill="none"
                aria-hidden
              >
                <motion.path
                  d="M20 22 L940 22"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                />
                {[20, 326, 633, 940].map((cx) => (
                  <circle key={cx} cx={cx} cy={22} r={6} fill="#1d4ed8" />
                ))}
              </svg>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {NEW_WAY_STEPS.map((item) => (
                  <div
                    key={item.n}
                    className="rounded-[18px] border border-[#1d4ed8]/20 bg-white p-5 shadow-[0_14px_30px_-20px_rgba(29,78,216,0.28)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-tech text-[11px] text-[#1d4ed8]">
                        STEP {item.n}
                      </span>
                      <CheckCircle2 className="h-4 w-4 text-[#143d1d]" />
                    </div>
                    <p className="mt-2.5 text-[15px] font-medium leading-[1.45] text-[#111318]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
