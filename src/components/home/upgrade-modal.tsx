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
        className="w-full max-w-md rounded-2xl border border-black/[0.08] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#e6f3fe] px-2 py-0.5 text-[12px] font-semibold text-[#0075de]">
              {details.name}
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-[40px] font-bold tracking-[-0.035em] leading-none text-[#191918] tabular-nums">
                {details.price}
              </span>
              <span className="text-[13px] font-medium text-[#78736f]">
                {details.cadence}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-full p-1.5 text-black/45 hover:bg-black/5 hover:text-[#141414]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-black/58">
          {details.tagline}
        </p>

        <ul className="mt-5 space-y-2.5 border-y border-[#f6f5f4] py-4 text-[14px] text-[#31302e]">
          {details.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0075de]" />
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
              className="pressable flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#0075de] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#005bab]"
            >
              Continue to Stripe Checkout
              <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <Link
              href={`/studio?plan=${plan}`}
              onClick={onClose}
              className="pressable flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#0075de] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#005bab]"
            >
              Try full Studio right now (Free + BYOK)
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <div className="flex items-center justify-center gap-1.5 font-mono text-[10.5px] text-black/45">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            {details.stripeEnvUrl
              ? "Secured by Stripe · 14-day no-questions refund"
              : "Set NEXT_PUBLIC_STRIPE_PASS_URL in .env to enable live checkout"}
          </div>
        </div>
      </div>
    </div>
  );
}
