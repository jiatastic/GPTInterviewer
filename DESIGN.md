# DESIGN.md — GPTInterviewer Design System

Single source of truth for visual design, typography, spacing, motion, and resume craft across the homepage (`/`), the Studio (`/studio`), and all resume templates.

---

## 1. Design Philosophy

We pair **Notion's Tatami visual system** (crisp white canvas, warm `#f6f5f4` bento surfaces, confident tight-tracked bold `Inter`, clean `#0075de` blue actions) with **Silicon Valley builder resume taste** (effortless single-page hierarchy, per-role monospace tech stacks, zero visual gimmicks).

### Non-negotiable rules
- **Zero visual slop**: No neon gradients, no glassmorphism bloat, no decorative illustrations that compete with the resume paper, no skill progress bars, no multi-column ATS-breaking sidebars.
- **Content is the hero**: The resume sheet and live interactions do the talking. Every container exists to frame real work cleanly.
- **Anti-AI-slop writing**: Ban clichés (`spearheaded`, `leveraged`, `synergy`, `passionate`, `cutting-edge`, `utilized`, `robust`, `seamless`). Never fabricate metrics.
- **No dark patterns**: Free users always export unwatermarked vector PDFs.

---

## 2. Color Tokens (Notion Tatami Palette)

### Neutrals & Surfaces
| Token | Hex | Usage |
|---|---|---|
| `bg-page` | `#ffffff` | Primary canvas, navbar, resume paper |
| `gray-100` | `#f9f9f8` | Subtle hover surface, secondary input fill |
| `gray-200` | `#f6f5f4` | Bento cards, gallery plinths, pricing cards, tab wells |
| `gray-300` | `#dfdcd9` | Hairline borders, dividers, secondary button rings |
| `gray-400` | `#a39e98` | Muted brand logos, disabled icons |
| `gray-500` | `#78736f` | Metadata, footnotes, timestamps, captions |
| `gray-600` | `#615d59` | Secondary copy, subtitles, card descriptions |
| `gray-700` | `#494744` | Unselected tabs, secondary interactive labels |
| `gray-800` | `#31302e` | Dense body text, checklist items |
| `gray-900` | `#191918` | Primary headings, primary ink, dark contrast surfaces |

### Primary Action (Notion Blue)
| Token | Hex | Usage |
|---|---|---|
| `blue-100` | `#f2f9ff` | Subtle informational badge background |
| `blue-200` | `#e6f3fe` | Secondary hero CTA fill (`Drop existing PDF`), active pills |
| `blue-600` | `#0075de` | Primary CTA buttons, inline links, Craft template company/contact links |
| `blue-700` | `#005bab` | Primary CTA hover state |

### Semantic Feature Accents (use sparingly on micro-badges only)
| Role | Surface | Ink | Usage |
|---|---|---|---|
| Success / ATS Pass | `#f0faf2` | `#14832b` | `100% PASS`, Taste >= 85, accepted diff patches |
| Error / AI Slop | `#fef3f1` | `#e32d14` | Cliché alerts, "Before · AI Slop" state, destructive hover |
| Interviewer | `#fff5ed` | `#dd5b00` | Interviewer badge, active indicator dot |
| Vault / Variants | `#f8f5fc` | `#7237ae` | Master Vault & JD Variant tags |

---

## 3. Typography Scale

### Font Families
- **UI & Display Sans**: `Inter` (`--font-sans`) with `font-variant-numeric: tabular-nums` for scores, dates, and prices.
- **Editorial Serif**: `Newsreader` (`--font-serif`) for homepage pull-quotes and the `Editorial` resume template.
- **Technical Mono**: `JetBrains Mono` (`--font-mono`) for per-role tech stacks, ATS X-Ray stream, filenames, and micro-counters.

### Exact Type Ramp (Desktop / Mobile)
| Role | Size | Weight | Line Height | Letter Spacing | Color |
|---|---|---|---|---|---|
| Hero H1 | `64px` / `42px` | `700` | `64px` / `1.04` | `-0.132813rem` (`-2.125px`) | `#191918` |
| Section H2 | `54px` / `36px` | `700` | `56px` / `1.06` | `-0.117188rem` (`-1.875px`) | `#191918` |
| Bento / Card H3 | `26px` | `700` | `32px` | `-0.0390625rem` | `#191918` |
| Pull Quote (Serif) | `34px` / `26px` | `400` | `1.35` | `0` | `#191918` |
| Hero / Section Subtitle | `20px` / `18px` | `500` | `28px` | `-0.0078125rem` | `#615d59` |
| Body Copy | `16px` | `400` | `24px` (`1.5`) | `0` | `#31302e` / `#615d59` |
| UI Control / Nav | `14px–15px` | `500–600` | `20px` | `0` | `#191918` |
| Micro Label / Mono | `11px–12px` | `500–600` | `16px` | `+0.04em` to `+0.08em` | `#78736f` |

---

## 4. Layout, Radius & Elevation

### Containers & Rhythm
- **Top Navbar (`/`)**: Sticky `h-16` (`64px`), `max-w-[1240px]`, `border-b border-[#dfdcd9]/60`, `bg-white/95 backdrop-blur-md`.
- **Marketing Content Width**: `max-w-[1140px]` centered, horizontal padding `20px` mobile / `32px` desktop.
- **Section Vertical Spacing**: `64px` mobile / `96px` desktop (`py-16 sm:py-24`).
- **Studio Layout (`/studio`)**: Full-viewport 3-column split:
  1. Left navigation rail (`196px`, pure `#ffffff`)
  2. Middle focused workspace (`390px–420px`, `#ffffff`)
  3. Right gallery desk (`flex-1`, `#f5f5f5`, centered auto-scaled paper sheet)

### Border Radius
- Primary & secondary buttons: `8px` (`rounded-[8px]`)
- Inline badges & pills: `6px` (`rounded-[6px]`)
- Inner product panels / inputs: `10px–12px` (`rounded-[12px]`)
- Bento cards, gallery cards, hero window, modals: `16px` (`rounded-[16px]`)
- Final CTA banner: `20px` (`rounded-[20px]`)

### Elevation
- **Bento / Gallery Plinths**: Flat `#f6f5f4`, zero drop shadow.
- **Resume Paper Sheet**: `0 1px 2px rgba(0,0,0,0.04), 0 16px 40px -18px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)`.
- **Hero Showcase Window**: `0 24px 60px -28px rgba(25,25,24,0.16)` with `1px solid #dfdcd9`.

---

## 5. Motion & Interaction Craft

- **Easing curve**: `--ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1)`. Never use `ease-in` on UI transitions.
- **Duration cap**: All UI transitions stay between `150ms` and `220ms`.
- **Tactile press**: All buttons use `.pressable` (`transform: scale(0.97)` on `:active`, `150ms`).
- **Gallery hover**: Gate lift effects (`translateY(-4px)`) behind `@media (hover: hover) and (pointer: fine)`.
- **GPU-only properties**: Animate only `transform`, `opacity`, `filter`, and `clip-path`. Never animate layout properties (`width`, `height`, `padding`).
- **Comparison scrubber**: Uses `clip-path: inset(0 X% 0 0)` with pointer capture (`setPointerCapture`).
- **Accessibility**: Honor `@media (prefers-reduced-motion: reduce)` by disabling transform/blur motion.

---

## 6. Resume Sheet Standards

### Exact Print Dimensions (96 DPI)
- **US Letter**: `816px × 1056px` (`8.5in 11in`)
- **A4**: `794px × 1123px` (`210mm 297mm`)
- Preview frames always auto-scale via `ResizeObserver` (`scale = Math.min(1, containerWidth / 816)`). Never hardcode fixed scale percentages that clip on 1280px viewports.

### The 4 Curated Templates
1. **Craft (Default Signature)**: `44px` regular Inter name, single-line education with graduation icon + short hairline rule underneath, top-right monochrome icon contact stack in `#0b74de`, single-line `Role, Company (link blue), Location · Date`, and a per-role monospace tech stack line (`TypeScript(React)/PostgreSQL/AWS`). Summary off by default.
2. **Minimal**: Clean Swiss sans-serif, subtle uppercase `10px` tracked headings, hairline dividers, tabular dates.
3. **Swiss**: High-density single-page engineering/quant layout with `1px` full-width section rules and monospace right-aligned dates.
4. **Editorial**: `Newsreader` serif display name + left `120px` section rail monograph grid.

### Export Requirements
- **PDF**: Native browser `@media print` with dynamic `@page { size: ...; margin: 0; }`. Must preserve selectable vector text and clickable URLs. Auto-set `document.title` to `<full-name>-<variant>.pdf` before printing.
- **Web Resume (`.html`)**: Zero-dependency standalone HTML file with automatic dark/light mode, responsive mobile layout, and embedded print stylesheet.

---

## 7. Implementation Map

- Global tokens & print CSS: `src/app/globals.css`
- Brand mark: `src/components/brand-mark.tsx`
- Homepage (`/`): `src/components/home/landing-page.tsx`, `src/components/home/comparison-resume-stage.tsx`, `src/components/home/upgrade-modal.tsx`
- Studio (`/studio`): `src/components/studio/resume-studio.tsx`
- Templates & tokens: `src/components/templates/design-tokens.ts`, `src/components/templates/craft-template.tsx`, `src/components/templates/scaled-resume-frame.tsx`
- Taste Lint & ATS X-Ray: `src/lib/taste-lint.ts`, `src/lib/ats-xray.ts`
