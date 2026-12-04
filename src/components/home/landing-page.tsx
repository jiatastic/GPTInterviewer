"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, FileUp, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { CraftTemplate } from "@/components/templates/craft-template";
import { MinimalTemplate } from "@/components/templates/minimal-template";
import { SwissTemplate } from "@/components/templates/swiss-template";
import { EditorialTemplate } from "@/components/templates/editorial-template";
import { STARTER_PRESETS } from "@/lib/sample-resumes";
import { AccentId, TemplateId } from "@/types/resume";
import { cn } from "@/lib/utils";

interface GalleryItem {
  id: TemplateId;
  name: string;
  vibe: string;
  tag: string;
  accent: AccentId;
  showSummary: boolean;
  presetIndex: number;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "craft",
    name: "Craft",
    vibe: "Silicon Valley builder · per-role stack",
    tag: "signature",
    accent: "cobalt",
    showSummary: false,
    presetIndex: 0,
  },
  {
    id: "minimal",
    name: "Minimal",
    vibe: "Quiet Swiss sans · Read.cv lineage",
    tag: "ats 100%",
    accent: "obsidian",
    showSummary: true,
    presetIndex: 0,
  },
  {
    id: "swiss",
    name: "Swiss",
    vibe: "High-density single page · quant & eng",
    tag: "compact",
    accent: "obsidian",
    showSummary: false,
    presetIndex: 2,
  },
  {
    id: "editorial",
    name: "Editorial",
    vibe: "Newsreader serif · design & leadership",
    tag: "monograph",
    accent: "obsidian",
    showSummary: true,
    presetIndex: 1,
  },
];

const NAV_ITEMS = [
  { id: "templates", label: "Templates" },
  { id: "workflow", label: "How it works" },
  { id: "compare", label: "No AI slop" },
  { id: "pricing", label: "Pricing", badge: "no trap" },
];

export function LandingPage() {
  const [activeNav, setActiveNav] = useState("templates");

  return (
    <div className="min-h-screen bg-white text-[#141414]">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[216px] shrink-0 flex-col justify-between border-r border-black/[0.06] bg-white px-5 py-6 md:flex">
          <div className="space-y-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#141414]"
            >
              <BrandMark size={24} />
              <span className="text-[14px] font-semibold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>

            <nav aria-label="Browse" className="space-y-6">
              <div className="space-y-1">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                  Browse
                </div>
                {NAV_ITEMS.map((item) => {
                  const isActive = activeNav === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => setActiveNav(item.id)}
                      className={cn(
                        "group flex items-center justify-between rounded-lg py-1.5 text-[13.5px] transition-colors",
                        isActive
                          ? "font-medium text-[#141414]"
                          : "text-black/50 hover:text-[#141414]"
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        {item.label}
                        {item.badge && (
                          <span className="rounded bg-[#f3f3f3] px-1.5 py-0.5 font-mono text-[9px] text-black/55">
                            {item.badge}
                          </span>
                        )}
                      </span>
                      {isActive && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#ff5a00]"
                          aria-hidden
                        />
                      )}
                    </a>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                  Workspace
                </div>
                <Link
                  href="/studio"
                  className="flex items-center justify-between py-1.5 text-[13.5px] text-black/60 hover:text-[#141414]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    Resume Studio
                    <span className="rounded bg-[#ff5a00]/12 px-1.5 py-0.5 font-mono text-[9px] font-medium text-[#d94c00]">
                      new
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/35" />
                </Link>
                <Link
                  href="/studio?import=1"
                  className="flex items-center justify-between py-1.5 text-[13.5px] text-black/60 hover:text-[#141414]"
                >
                  <span>Import PDF</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/35" />
                </Link>
                <Link
                  href="/studio?mode=ats"
                  className="flex items-center justify-between py-1.5 text-[13.5px] text-black/60 hover:text-[#141414]"
                >
                  <span>ATS X-Ray</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-black/35" />
                </Link>
              </div>
            </nav>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/studio"
              className="pressable flex w-full items-center justify-center gap-1.5 rounded-full bg-[#141414] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#2a2a2a]"
            >
              Open Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <p className="text-center font-mono text-[10px] text-black/40">
              Free vector PDF · no watermark
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black/[0.06] bg-white/90 px-5 py-3.5 backdrop-blur-md md:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <BrandMark size={20} />
              <span className="text-[14px] font-semibold tracking-[-0.02em]">
                GPTInterviewer
              </span>
            </Link>
            <Link
              href="/studio"
              className="pressable rounded-full bg-[#141414] px-3.5 py-1.5 text-[12px] font-medium text-white"
            >
              Open Studio
            </Link>
          </header>

          <main className="mx-auto max-w-[1140px] px-6 pt-12 pb-28 sm:px-10 lg:px-14 lg:pt-16">
            <section className="max-w-[740px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-[#fafafa] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-black/60">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a00]" />
                Interview-First AI Resume Studio
              </div>

              <h1 className="mt-5 text-[42px] font-medium tracking-[-0.045em] leading-[1.02] text-[#141414] sm:text-[62px]">
                Resumes with actual taste.
              </h1>

              <p className="mt-5 max-w-[540px] text-[16.5px] leading-[1.58] text-black/55">
                Stop feeding your career into bloated Canva templates and AI word salad. Our AI interviewer pulls real numbers out of your work and typesets a 1-page resume recruiters actually read.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/studio"
                  className="pressable inline-flex items-center gap-2 rounded-full bg-[#141414] px-6 py-3 text-[13.5px] font-medium text-white hover:bg-[#2a2a2a]"
                >
                  Open Studio — it&apos;s free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/studio?import=1"
                  className="pressable inline-flex items-center gap-2 rounded-full bg-[#f4f4f4] px-5 py-3 text-[13.5px] font-medium text-[#141414] hover:bg-[#eaeaea]"
                >
                  <FileUp className="h-4 w-4 text-black/60" />
                  Drop existing PDF
                </Link>
              </div>
            </section>

            <section id="templates" className="mt-16 scroll-mt-10">
              <div className="mb-5 flex items-baseline justify-between">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[#141414]">
                    Curated Templates
                  </h2>
                  <span className="font-mono text-[11px] text-black/35">
                    04 · all ATS-verified
                  </span>
                </div>
                <Link
                  href="/studio"
                  className="font-mono text-[11px] text-black/50 hover:text-[#141414]"
                >
                  Try all in Studio →
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {GALLERY_ITEMS.map((item) => {
                  const preset = STARTER_PRESETS[item.presetIndex];
                  const design = {
                    template: item.id,
                    density: "balanced" as const,
                    accent: item.accent,
                    paperSize: "letter" as const,
                    showSummary: item.showSummary,
                  };

                  return (
                    <Link
                      key={item.id}
                      href={`/studio?template=${item.id}`}
                      className="gallery-card group block rounded-2xl border border-black/[0.06] bg-[#f7f7f7] p-5 pb-4"
                    >
                      <div className="relative h-[340px] overflow-hidden rounded-xl border border-black/[0.06] bg-white shadow-[0_6px_24px_-12px_rgba(0,0,0,0.12)]">
                        <div
                          className="pointer-events-none origin-top-left select-none"
                          style={{
                            width: "816px",
                            transform: "scale(0.55)",
                          }}
                        >
                          {item.id === "craft" && (
                            <CraftTemplate data={preset.data} design={design} />
                          )}
                          {item.id === "minimal" && (
                            <MinimalTemplate data={preset.data} design={design} />
                          )}
                          {item.id === "swiss" && (
                            <SwissTemplate data={preset.data} design={design} />
                          )}
                          {item.id === "editorial" && (
                            <EditorialTemplate data={preset.data} design={design} />
                          )}
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/70 to-transparent" />
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 px-0.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-medium text-[#141414]">
                              {item.name}
                            </span>
                            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.04em] text-black/50 ring-1 ring-black/[0.06]">
                              {item.tag}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] text-black/48">
                            {item.vibe}
                          </p>
                        </div>

                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#141414] ring-1 ring-black/[0.06] transition-colors group-hover:bg-[#141414] group-hover:text-white">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section id="workflow" className="mt-24 scroll-mt-10">
              <div className="mb-6 flex items-baseline justify-between">
                <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[#141414]">
                  Built to beat every resume mill
                </h2>
                <span className="font-mono text-[11px] text-black/35">
                  01 — 03
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-black/[0.06] bg-[#f7f7f7] p-6">
                  <div className="font-mono text-[10.5px] text-[#ff5a00]">01</div>
                  <h3 className="mt-3 text-[16px] font-medium tracking-[-0.02em] text-[#141414]">
                    Interview, don&apos;t fill forms
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-black/55">
                    Describe what you shipped in messy English or Chinese. The AI interviewer asks for real scale, baseline vs. after, and emits one-click diff patches. Zero invented metrics.
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-[#f7f7f7] p-6">
                  <div className="font-mono text-[10.5px] text-[#ff5a00]">02</div>
                  <h3 className="mt-3 text-[16px] font-medium tracking-[-0.02em] text-[#141414]">
                    ATS X-Ray built in
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-black/55">
                    Flip one toggle to inspect the exact linear text stream Greenhouse, Lever, and Workday extract — proving high-taste typography and 100% ATS parsing aren&apos;t opposites.
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-[#f7f7f7] p-6">
                  <div className="font-mono text-[10.5px] text-[#ff5a00]">03</div>
                  <h3 className="mt-3 text-[16px] font-medium tracking-[-0.02em] text-[#141414]">
                    Master Vault → JD Variants
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-black/55">
                    Maintain one Master Resume. Paste a Job Description to fork a named variant (e.g. Linear · Staff FE) with auto-named PDF and Read.cv-style HTML webpage export.
                  </p>
                </div>
              </div>
            </section>

            <section id="compare" className="mt-24 scroll-mt-10">
              <div className="rounded-2xl border border-black/[0.07] bg-[#fafafa] p-7 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-black/45">
                    <Sparkles className="h-3.5 w-3.5 text-[#ff5a00]" />
                    Built-in Taste Constitution
                  </div>
                  <span className="font-mono text-[10.5px] text-black/40">
                    Bans 29 AI clichés in real time
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-black/[0.06] bg-white p-5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-rose-600">
                      Typical AI resume tool
                    </div>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-black/45 line-through decoration-rose-300">
                      Spearheaded cross-functional synergy to leverage cutting-edge frontend technologies, resulting in seamless checkout experiences and robust business impact.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#141414]/15 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(0,0,0,0.12)]">
                    <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-emerald-700">
                      GPTInterviewer after 2 questions
                    </div>
                    <p className="mt-2.5 text-[14px] font-medium leading-relaxed text-[#141414]">
                      Cut checkout bundle from 142KB to 48KB gzipped and reduced tax calculation latency by 86%, lifting mobile conversion by 3.8 points (+$29M annualized GMV).
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section id="pricing" className="mt-24 scroll-mt-10">
              <div className="max-w-[540px]">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#ff5a00]">
                  Transparent Pricing
                </div>
                <h2 className="mt-2 text-[32px] font-medium tracking-[-0.035em] leading-[1.1] text-[#141414]">
                  No download paywalls. Ever.
                </h2>
                <p className="mt-2.5 text-[14.5px] text-black/55">
                  Other resume builders trap you after 45 minutes of typing. Export unlimited clean vector PDFs for free — upgrade only when you want hosted AI interviewing and unlimited JD variants.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
                <PricingCard
                  tier="Free"
                  price="$0"
                  cadence="forever"
                  description="Full typographic engine with zero watermarks and BYOK AI."
                  cta="Start free in Studio"
                  href="/studio"
                  features={[
                    "All 4 high-taste templates (Craft, Minimal, Swiss, Editorial)",
                    "Unlimited vector PDF, Markdown & HTML web exports",
                    "Real-time offline Taste Lint & ATS X-Ray",
                    "Bring your own OpenAI / OpenRouter API key",
                  ]}
                />

                <PricingCard
                  tier="Job Search Pass"
                  price="$39"
                  cadence="one-time · 90 days"
                  badge="most popular"
                  featured
                  description="Everything you need for an active search. Never auto-renews."
                  cta="Start 90-day Pass"
                  href="/studio?plan=pass"
                  features={[
                    "Hosted Claude Sonnet & GPT-4.1 Career Interviewer",
                    "Unlimited Master Vault → JD Variants",
                    "Drag-and-drop PDF parsing & 6-sec Recruiter Scan",
                    "Zero recurring subscription anxiety",
                  ]}
                />

                <PricingCard
                  tier="Pro"
                  price="$12"
                  cadence="/ month"
                  description="For builders keeping a living career vault & public web CV."
                  cta="Go Pro"
                  href="/studio?plan=pro"
                  features={[
                    "Everything in Job Search Pass",
                    "Hosted yourname.cv Read.cv-style profile page",
                    "Cloud sync across devices & version diffs",
                    "Cancel in 1 click anytime",
                  ]}
                />
              </div>
            </section>

            <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-8 text-[12.5px] text-black/45">
              <div className="inline-flex items-center gap-2 text-[#141414]">
                <BrandMark size={16} />
                <span className="font-medium">GPTInterviewer</span>
                <span className="text-black/35">·</span>
                <span className="text-black/45">Resumes with actual taste.</span>
              </div>
              <div className="flex items-center gap-5 font-mono text-[11px]">
                <Link href="/studio" className="hover:text-[#141414]">
                  Studio
                </Link>
                <a href="#templates" className="hover:text-[#141414]">
                  Templates
                </a>
                <a href="#pricing" className="hover:text-[#141414]">
                  Pricing
                </a>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

function PricingCard({
  tier,
  price,
  cadence,
  description,
  features,
  cta,
  href,
  badge,
  featured,
}: {
  tier: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  cta: string;
  href: string;
  badge?: string;
  featured?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-2xl border p-6",
        featured
          ? "border-[#141414] bg-[#141414] text-white shadow-[0_20px_50px_-24px_rgba(0,0,0,0.45)]"
          : "border-black/[0.08] bg-white text-[#141414]"
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] font-medium">{tier}</span>
          {badge && (
            <span className="rounded-full bg-[#ff5a00] px-2.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-white">
              {badge}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="text-[38px] font-medium tracking-[-0.04em] leading-none tabular-nums">
            {price}
          </span>
          <span
            className={cn(
              "font-mono text-[11px]",
              featured ? "text-white/55" : "text-black/45"
            )}
          >
            {cadence}
          </span>
        </div>

        <p
          className={cn(
            "mt-3 text-[13px] leading-relaxed",
            featured ? "text-white/70" : "text-black/55"
          )}
        >
          {description}
        </p>

        <ul className="mt-6 space-y-2.5 text-[13px]">
          {features.map((feat) => (
            <li key={feat} className="flex items-start gap-2">
              <Check
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  featured ? "text-[#ff5a00]" : "text-[#141414]"
                )}
              />
              <span className={featured ? "text-white/85" : "text-black/75"}>
                {feat}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href={href}
        className={cn(
          "pressable mt-8 flex w-full items-center justify-center rounded-full px-4 py-2.5 text-[13px] font-medium",
          featured
            ? "bg-white text-[#141414] hover:bg-white/90"
            : "bg-[#f4f4f4] text-[#141414] hover:bg-[#eaeaea]"
        )}
      >
        {cta}
      </Link>
    </div>
  );
}
