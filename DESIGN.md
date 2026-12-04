# DESIGN.md — GPTInterviewer Design System

Single source of truth for visual design, typography, spacing, motion, and resume craft across the homepage (`/`), the Studio (`/studio`), and all resume templates.

---

## 1. Design Philosophy

We follow **live 2026 Notion Neue (Tatami Design System)**: pure white `#ffffff` canvas, warm `#f6f5f4` stone bento plinths, sculptural medium-weight `DM Sans` display typography (`80px` Hero H1, `54px` Section H2), and solid monochrome `#000000` / `#f6f5f4` actions — paired with **Silicon Valley builder resume taste** and **Emil Kowalski micro-interaction craft**.

### Non-negotiable rules
- **Monochrome product chrome**: Marketing surfaces, cards, navbars, and buttons stay monochrome (`#ffffff`, `#f6f5f4`, `#dfdcd9`, `#191918`, `#000000`) so the resume sheet itself (including `Craft`'s crisp link accents) is the hero.
- **No heavy bold-700 screaming headlines**: Display headings use weight `500` Medium with tight negative tracking (`-0.04em` to `-0.035em`) and `text-wrap: balance`, matching live Notion Neue.
- **Anti-AI-slop writing**: Ban clichés (`spearheaded`, `leveraged`, `synergy`, `passionate`, `cutting-edge`, `utilized`, `robust`, `seamless`). Never fabricate metrics.
- **No dark patterns**: Free users always export unwatermarked vector PDFs.

---

## 2. Color Tokens (Notion Neue Tatami Palette)

### Neutrals & Surfaces
| Token | Hex | Usage |
|---|---|---|
| `bg-page` | `#ffffff` | Primary canvas, navbar, resume paper, modal shell |
| `gray-100` | `#f9f9f8` | Subtle inset surface, embedded card highlight |
| `gray-200` | `#f6f5f4` | Bento cards, gallery plinths, secondary buttons, studio desk |
| `gray-300` | `#dfdcd9` | Hairline borders, dividers, secondary rings |
| `gray-400` | `#a39e98` | Muted brand logos, subtle icons |
| `gray-500` | `#78736f` | Metadata, footnotes, timestamps, captions |
| `gray-600` | `#615d59` | Subtitles, body deck copy, card descriptions |
| `gray-700` | `#494744` | Unselected tabs, secondary interactive labels |
| `gray-800` | `#31302e` | Primary button hover, dense checklist copy |
| `gray-900` | `#191918` | Primary UI text, featured inverted card surface |
| `ink` | `#000000` | Display headings, primary solid buttons, active pills |

### Semantic Status Accents (micro-readouts only)
| Role | Hex | Usage |
|---|---|---|
| Success / ATS Pass | `#14832b` | `100% PASS`, Taste >= 85, accepted diff confirmation |
| Warning / AI Key Missing | `#dd5b00` | Missing API key indicator, overflow warning |
| Error / Cliché Flag | `#e32d14` | Taste < 85 or cliché count alert |
| Resume Link Ink (`Craft`) | `#0b74de` | Hyperlinked company names and contact links on the resume sheet |

---

## 3. Typography Scale

### Font Families
- **Display Sans**: `DM Sans` (`--font-display`, weight `500`) for Hero H1, Section H2, Card H3, and pricing figures.
- **Body & UI Sans**: `Inter` (`--font-sans`, weights `400`, `500`, `600`) with `font-variant-numeric: lining-nums`.
- **Editorial Serif**: `Newsreader` (`--font-serif`) for homepage pull-quotes and the `Editorial` resume template.
- **Technical Mono**: `JetBrains Mono` (`--font-mono`) for per-role tech stacks, ATS X-Ray stream, filenames, and micro-counters.

### Exact Type Ramp (Desktop / Mobile)
| Role | Family | Size | Weight | Line Height | Letter Spacing | Color |
|---|---|---|---|---|---|---|
| Hero H1 | `DM Sans` | `80px` / `64px` / `42px` | `500` | `1.03` | `-0.04em` | `#000000` |
| Section H2 | `DM Sans` | `54px` / `44px` / `34px` | `500` | `1.05` | `-0.035em` | `#000000` |
| Bento / Card H3 | `DM Sans` | `26px` | `500` | `32px` | `-0.025em` | `#191918` |
| Pull Quote | `Newsreader` | `34px` / `26px` | `400` | `1.35` | `0` | `#191918` |
| Hero / Section Deck | `Inter` | `18px` | `400` | `26px` | `0` | `#615d59` |
| Body Copy | `Inter` | `16px` | `400` | `24px` | `0` | `#615d59` / `#31302e` |
| Button / Nav | `Inter` | `13.5px–15px` | `500` | `20px` | `0` | `#ffffff` / `#000000` |
| Micro Label / Mono | `JetBrains Mono` | `10px–12px` | `500` | `16px` | `+0.06em` | `#78736f` |

---

## 4. Layout, Radius & Elevation

### Containers & Rhythm
- **Top Navbar (`/`)**: Sticky `h-[60px]`, `max-w-[1280px]`, `border-b border-[#dfdcd9]/60`, `bg-white/95 backdrop-blur-md`.
- **Marketing Content Width**: `max-w-[1160px]` centered, horizontal padding `20px` mobile / `32px` desktop.
- **Section Vertical Spacing**: `80px` mobile / `112px` desktop (`py-20 sm:py-28`).
- **Studio Layout (`/studio`)**: Full-viewport 3-column split:
  1. Left navigation rail (`196px`, `#ffffff`)
  2. Middle focused workspace (`390px–420px`, `#ffffff`)
  3. Right gallery desk (`flex-1`, `#f6f5f4`, centered auto-scaled paper sheet)

### Border Radius
- Primary & secondary buttons, Studio toolbar pills: `8px` (`rounded-[8px]`)
- Segmented tab active pills & micro-badges: `6px` (`rounded-[6px]`)
- Embedded white preview cards & modals: `14px–16px`
- Hero stage, Bento cards, Gallery plinths, Pricing cards, Closing banner: `20px` (`rounded-[20px]`)

### Elevation
- **Bento / Gallery Plinths**: Flat `#f6f5f4`, zero drop shadow.
- **Resume Paper Sheet**: `0 1px 2px rgba(25,25,24,0.04), 0 18px 44px -20px rgba(25,25,24,0.14), 0 0 0 1px rgba(25,25,24,0.06)`.

---

## 5. Motion & Interaction Craft (`emil-design-eng`)

- **Easing curve**: `--ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1)`. Never use `ease-in` on UI transitions.
- **Duration cap**: All UI transitions stay between `160ms` and `220ms`.
- **Tactile press**: All buttons use `.pressable` (`transform: scale(0.97)` on `:active`, `160ms`).
- **Blur crossfade on template/mode switch**: `160ms` `opacity: 0.78; filter: blur(1.5px)` bridge so template swaps feel fluid instead of abrupt.
- **Gallery hover**: `translateY(-4px)` gated inside `@media (hover: hover) and (pointer: fine)`.
- **GPU-only properties**: Animate only `transform`, `opacity`, `filter`, and `clip-path`. Never animate layout properties.
- **Comparison scrubber**: Uses `clip-path: inset(0 X% 0 0)` with pointer capture (`setPointerCapture`).
- **Accessibility**: Honor `@media (prefers-reduced-motion: reduce)` by disabling transforms/blur.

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
