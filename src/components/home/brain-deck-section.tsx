"use client";

import { motion } from "framer-motion";

interface BrainCard {
  num: string;
  title: string;
  body: string;
  bg: string;
  text: string;
  tagBg: string;
  tags: string[];
}

const BRAIN_CARDS: BrainCard[] = [
  {
    num: "01",
    title: "29-Word Cliché Blacklist",
    body: "Trained to treat corporate buzzwords as syntax errors. If it sounds like LinkedIn hustle-bro copy, it never touches your resume.",
    bg: "#ffb4af",
    text: "#4f0900",
    tagBg: "rgba(255,255,255,0.65)",
    tags: ["no 'spearheaded'", "no 'synergy'", "no 'leveraged'", "no 'cutting-edge'"],
  },
  {
    num: "02",
    title: "Truth-Only Metric Interrogator",
    body: "Other AI wrappers hallucinate '$12M ARR' and get you grilled in interviews. We ask sharp follow-ups until YOUR real scale surfaces.",
    bg: "#f8e9be",
    text: "#111318",
    tagBg: "rgba(255,255,255,0.72)",
    tags: ["before vs after", "team size", "p95 latency", "zero fabrication"],
  },
  {
    num: "03",
    title: "6-Second F-Pattern Hierarchy",
    body: "Craft puts Name, Degree, Contact Links, Role/Company, and your monospace Tech Stack right where hiring managers' eyes land first.",
    bg: "#1d4ed8",
    text: "#ffffff",
    tagBg: "rgba(255,255,255,0.16)",
    tags: ["monospace stack", "tabular dates", "1-page fit meter", "Craft default"],
  },
  {
    num: "04",
    title: "Zero-Hostage Vector Export",
    body: "Export selectable PDFs, standalone Read.cv-style HTML webpages, Markdown, and JSON backups with zero watermarks — free forever.",
    bg: "#143d1d",
    text: "#ffffff",
    tagBg: "rgba(114,209,132,0.22)",
    tags: ["⌘P vector PDF", "1-file HTML CV", "ATS X-Ray", "JSON backup"],
  },
];

export function BrainDeckSection() {
  return (
    <section className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="font-tech text-[11px] uppercase tracking-[0.08em] text-[#1d4ed8]">
            Under the hood
          </span>
          <h2 className="font-display mt-3 text-[38px] font-medium leading-[1.03] tracking-[-0.035em] text-[#111318] sm:text-[54px]">
            Inside the Interviewer&apos;s brain.
          </h2>
          <p className="mt-4 text-[17px] leading-[1.55] text-[#575b66]">
            Every rule is built from how Staff engineers, design leads, and hiring managers actually screen resumes — not SEO blog advice from 2014.
          </p>
        </div>

        <div className="space-y-4">
          {BRAIN_CARDS.map((card) => (
            <motion.div
              key={card.num}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="rounded-[26px] p-7 sm:p-8"
              style={{ backgroundColor: card.bg, color: card.text }}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-[26px] font-medium leading-[1.15] tracking-[-0.025em] sm:text-[30px]">
                  {card.title}
                </h3>
                <span className="font-tech text-[22px] opacity-45">
                  {card.num}
                </span>
              </div>
              <p className="mt-3 text-[15.5px] leading-[1.55] opacity-85">
                {card.body}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full px-3 py-1 font-tech text-[11px]"
                    style={{ backgroundColor: card.tagBg }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
