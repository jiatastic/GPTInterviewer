"use client";

import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, X } from "lucide-react";

export type SelectedPlan = "pass" | "pro";

interface UpgradeModalProps {
  plan: SelectedPlan | null;
  onClose: () => void;
}

const PLAN_DETAILS: Record<
  SelectedPlan,
  {
    name: string;
    price: string;
    cadence: string;
    tagline: string;
    stripeEnvUrl?: string;
    highlights: string[];
  }
> = {
  pass: {
    name: "Job Search Pass",
    price: "$39",
    cadence: "one-time · 90 days · never auto-renews",
    tagline:
      "Built for an active job hunt. Pay once, get 90 days of hosted AI interviewing and unlimited JD variants, zero recurring billing.",
    stripeEnvUrl: process.env.NEXT_PUBLIC_STRIPE_PASS_URL,
    highlights: [
      "Hosted Claude Sonnet & GPT-4.1 Interviewer (no API key needed)",
      "Unlimited Master Vault → JD Variants with auto-named PDFs",
      "Drag-and-drop PDF parsing + 6-second Recruiter Scan",
      "All 4 editorial templates + standalone Read.cv-style HTML",
    ],
  },
  pro: {
    name: "GPTInterviewer Pro",
    price: "$12",
    cadence: "per month · cancel in 1 click",
    tagline:
      "For builders maintaining a living career vault, cloud sync, and a public Read.cv-style web profile.",
    stripeEnvUrl: process.env.NEXT_PUBLIC_STRIPE_PRO_URL,
    highlights: [
      "Everything included in Job Search Pass",
      "Hosted yourname.cv public web resume with dark/light mode",
      "Cross-device cloud vault & version history",
      "Priority access to new templates & voice interview mode",
    ],
  },
};

export function UpgradeModal({ plan, onClose }: UpgradeModalProps) {
  if (!plan) return null;
  const details = PLAN_DETAILS[plan];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[22px] border border-[#e3e1d8] bg-[#fdfdfb] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#edf2ff] px-3 py-0.5 font-tech text-[11px] uppercase tracking-[0.05em] text-[#1d4ed8]">
              {details.name}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-[42px] font-medium tracking-[-0.04em] leading-none text-[#111318] tabular-nums">
                {details.price}
              </span>
              <span className="text-[13px] font-normal text-[#575b66]">
                {details.cadence}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-full p-1.5 text-[#78736f] hover:bg-[#f6f5f4] hover:text-[#191918]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-[14px] leading-[22px] text-[#615d59]">
          {details.tagline}
        </p>

        <ul className="mt-5 space-y-2.5 border-y border-[#e3e1d8] py-4 text-[14px] text-[#111318]">
          {details.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 space-y-2.5">
          {details.stripeEnvUrl ? (
            <a
              href={details.stripeEnvUrl}
              target="_blank"
              rel="noreferrer"
              className="pressable flex w-full items-center justify-center gap-2 rounded-full bg-[#1d4ed8] px-5 py-3 text-[15px] font-medium text-white hover:bg-[#1e40af]"
            >
              Continue to Stripe Checkout
              <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <Link
              href={`/studio?plan=${plan}`}
              onClick={onClose}
              className="pressable flex w-full items-center justify-center gap-2 rounded-full bg-[#1d4ed8] px-5 py-3 text-[15px] font-medium text-white hover:bg-[#1e40af]"
            >
              Try full Studio right now (Free + BYOK)
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <div className="flex items-center justify-center gap-1.5 font-mono text-[11px] text-[#78736f]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#14832b]" />
            {details.stripeEnvUrl
              ? "Secured by Stripe · 14-day no-questions refund"
              : "Set NEXT_PUBLIC_STRIPE_PASS_URL in .env to enable live checkout"}
          </div>
        </div>
      </div>
    </div>
  );
}
