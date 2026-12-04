# DESIGN.md — GPTInterviewer Design System

Single source of truth for visual identity, typography, interactive storytelling, motion craft, and resume templates across `/` and `/studio`.

---

## 1. Brand Personality

Inspired by **heyparker.ai's playful, color-blocked editorial storytelling** fused with our own **Klein Cobalt + Warm Cream** engineering identity and **Emil Kowalski (`emil-design-eng`) micro-interaction craft**.

### Core Principles
- **Fun, tactile, interactive**: Every homepage chapter has a real playable toy (Before/After drag scrubber, Red-Pen AI Slop Roaster, live Template + ATS X-Ray flipper, JD Variant Deck).
- **Distinctive Typography**: `Radio Canada Big` (sculptural humanist neo-grotesque display) + `Radio Canada` (body/UI) + `Fragment Mono` (sharp technical pills, step markers, counters) + `Newsreader` (Editorial template).
- **Zero AI slop, zero export traps**: Ban 29 cliché words, never fabricate metrics, and keep vector PDF export free forever.

---

## 2. Color Schema (Klein Cobalt + Editorial Storybook)

### Core Brand Surfaces & Ink
| Token | Hex | Role |
|---|---|---|
| `cream` | `#fcf5e2` | Warm editorial homepage canvas |
| `paper` | `#fdfdfb` | Studio sidebar, clean sections, modals |
| `surface` | `#f4f3ee` | Studio desk, secondary cards |
| `border` | `#e3e1d8` | Hairline structural borders |
| `ink` | `#111318` | Primary headings, midnight ink, high-contrast pills |
| `ink-secondary` | `#575b66` | Subtitles, secondary body copy |

### Signature Brand Accent & Story Chapters
| Token | Hex | Role |
|---|---|---|
| `cobalt` | `#1d4ed8` | Primary brand CTA, Step 02 block, scrubber handle, active Studio dots, Craft template links |
| `cobalt-hover` | `#1e40af` | Primary CTA hover |
| `cobalt-soft` | `#edf2ff` | Soft highlight pill, interviewer question callout |
| `butter` | `#f8e9be` | Step 01 (Interview) chapter & Hero stage frame |
| `forest` | `#143d1d` | Step 03 (Tailor & Ship) chapter surface |
| `mint` | `#72d184` | Forest chapter highlights, ATS pass / applied patch ticks |
| `midnight` | `#0f172a` | Inverted featured pricing card (`Job Search Pass`) |
| `coral` / `blush` | `#f42615` / `#ffb4af` | Red-pen AI cliché strikethroughs & Slop alerts |

---

## 3. Typography Scale

| Role | Font Family | Size (Desktop / Mobile) | Weight | Line Height | Tracking |
|---|---|---|---|---|---|
| Hero H1 | `Radio Canada Big` | `84px` / `68px` / `44px` | `500` | `0.99` | `-0.04em` |
| Statement / Chapter H2 | `Radio Canada Big` | `52px–58px` / `36px` | `500` | `1.03–1.06` | `-0.035em` |
| Body / Narrative | `Radio Canada` | `17px–18px` | `400` | `1.55` | `0` |
| Pill / Step / Counter | `Fragment Mono` | `10px–12px` | `400` | `1.3` | `+0.06em` |
| Resume Sheet Body | `Inter` / `Newsreader` | `12px–13px` | `400–600` | `1.46–1.56` | `-0.01em` |

---

## 4. Motion & Dev Tooling

- **React Grab**: Loaded in `src/app/layout.tsx` (`process.env.NODE_ENV === "development"`) via `next/script` (`//unpkg.com/react-grab/dist/index.global.js`) for instant element-to-code inspection in dev.
- **Easing**: `cubic-bezier(0.23, 1, 0.32, 1)` (`160ms–240ms`), never `ease-in`, never `transition: all`.
- **Tactile press**: `.pressable:active` uses `scale(0.96)`.
- **Playful gallery hover**: `translateY(-6px) rotate(-0.35deg)` gated inside `@media (hover: hover) and (pointer: fine)`.
- **GPU-only**: Animate `transform`, `opacity`, `filter`, and `clip-path` (`ComparisonResumeStage`). Honor `prefers-reduced-motion`.

---

## 5. Resume Sheet Standards

- **US Letter**: `816px × 1056px` · **A4**: `794px × 1123px` (auto-scaled via `ResizeObserver` in `ScaledResumeFrame` and `ResumeSheet`).
- **4 Curated Templates**: `Craft` (default Klein Cobalt links + per-role monospace stack), `Minimal`, `Swiss`, `Editorial`.
- **Vector Exports**: Native `@media print` PDF (`⌘P`) + zero-dependency standalone `.html` web resume + `.md` + `.json`.
