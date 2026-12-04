"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Plus, X } from "lucide-react";

interface PingItem {
  id: string;
  sender: string;
  badge: string;
  time: string;
  message: string;
  accent: string;
}

const ALL_PINGS: PingItem[] = [
  {
    id: "stripe",
    sender: "Stripe Recruiting",
    badge: "Interview",
    time: "just now",
    message:
      "Saw the 142KB → 48KB checkout cut and +$29M GMV on line 1. Free for an intro call Tuesday?",
    accent: "#1d4ed8",
  },
  {
    id: "ats",
    sender: "Workday ATS Parser",
    badge: "100% pass",
    time: "2m ago",
    message:
      "Parsed cleanly top-to-bottom. All 18 stack tokens and 3 role timelines indexed with zero errors.",
    accent: "#143d1d",
  },
  {
    id: "linear",
    sender: "Linear · Hiring Manager",
    badge: "Direct reply",
    time: "9m ago",
    message:
      "Honestly the cleanest 1-page resume I've opened all week. Sending over the technical screen.",
    accent: "#111318",
  },
  {
    id: "taste",
    sender: "Taste Lint Guardian",
    badge: "Blocked slop",
    time: "14m ago",
    message:
      'Deleted "spearheaded cross-functional synergy" before you exported. You owe me a coffee.',
    accent: "#f42615",
  },
  {
    id: "anthropic",
    sender: "Anthropic · Applied AI",
    badge: "96% match",
    time: "22m ago",
    message:
      "Your tailored JD variant surfaced structured tool calls + 41% token cut right at the top.",
    accent: "#1d4ed8",
  },
];

export function NotificationCascade() {
  const [visible, setVisible] = useState<PingItem[]>(ALL_PINGS.slice(0, 3));
  const [nextCursor, setNextCursor] = useState(3);

  function triggerPing() {
    const template = ALL_PINGS[nextCursor % ALL_PINGS.length];
    const fresh: PingItem = {
      ...template,
      id: `${template.id}-${Date.now()}`,
      time: "just now",
    };
    setVisible((prev) => [fresh, ...prev.slice(0, 3)]);
    setNextCursor((c) => c + 1);
  }

  function dismissPing(id: string) {
    setVisible((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <section className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid grid-cols-1 items-center gap-10 rounded-[32px] border border-[#111318]/10 bg-[#fdfdfb] p-7 sm:p-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf2ff] px-3 py-1 font-tech text-[11px] uppercase tracking-[0.06em] text-[#1d4ed8]">
            <Bell className="h-3 w-3" />
            Recruiter Inbox
          </span>
          <h2 className="font-display mt-4 text-[34px] font-medium leading-[1.04] tracking-[-0.035em] text-[#111318] sm:text-[48px]">
            What happens when your resume stops sounding like ChatGPT.
          </h2>
          <p className="mt-4 text-[16.5px] leading-[1.55] text-[#575b66]">
            Hiring managers spend 6 seconds on page 1. Give them real numbers, crisp monospace tech stacks, and zero fluff.
          </p>

          <button
            type="button"
            onClick={triggerPing}
            className="pressable mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-[13.5px] font-medium text-white hover:bg-[#1d4ed8]"
          >
            <Plus className="h-4 w-4" />
            Simulate another recruiter ping
          </button>
        </div>

        <div className="min-h-[300px] space-y-3">
          <AnimatePresence initial={false}>
            {visible.map((ping) => (
              <motion.div
                key={ping.id}
                layout
                initial={{ opacity: 0, y: -18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                className="group relative rounded-[18px] border border-[#e3e1d8] bg-white p-4 shadow-[0_14px_34px_-22px_rgba(17,19,24,0.2)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: ping.accent }}
                    />
                    <span className="font-display text-[14.5px] font-medium text-[#111318]">
                      {ping.sender}
                    </span>
                    <span className="rounded-full bg-[#f4f3ee] px-2 py-0.5 font-tech text-[10px] text-[#575b66]">
                      {ping.badge}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-tech text-[10.5px] text-[#848894]">
                      {ping.time}
                    </span>
                    <button
                      type="button"
                      onClick={() => dismissPing(ping.id)}
                      aria-label="Dismiss notification"
                      className="cursor-pointer rounded-full p-1 text-[#848894] opacity-60 hover:bg-[#f4f3ee] hover:text-[#111318] hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-[14px] leading-[1.5] text-[#31302e]">
                  {ping.message}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>

          {visible.length === 0 && (
            <div className="flex h-[240px] flex-col items-center justify-center rounded-[18px] border border-dashed border-[#e3e1d8] text-center">
              <p className="font-tech text-[12px] text-[#848894]">
                Inbox Zero.
              </p>
              <button
                type="button"
                onClick={triggerPing}
                className="mt-2 cursor-pointer text-[13px] font-medium text-[#1d4ed8] underline"
              >
                Bring back the recruiters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
