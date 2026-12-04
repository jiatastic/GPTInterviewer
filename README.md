# GPTInterviewer v2 — Interview-First AI Resume Studio

Most AI resume builders fail for two reasons: they turn real work into obvious AI clichés (*"spearheaded cross-functional synergy..."*), and they wrap it in gaudy templates with skill progress bars that hiring managers ignore.

**GPTInterviewer v2** keeps the core soul of the original project — an AI interviewer — and turns it into an opinionated, editorial-grade resume studio.

## Why it's actually better

- **Interview-First Extraction**: Instead of staring at empty text boxes, tell the AI Interviewer what you built in plain English or Chinese. It asks sharp follow-up questions to pull out baseline vs. after metrics, scale, and technical tradeoffs — and never fabricates numbers.
- **One-Click Diff Patches**: Every suggestion from the Interviewer or JD Tailor arrives as an exact `Before → After` patch card you can accept straight onto your live sheet.
- **Three High-Taste, ATS-Safe Templates**:
  - **Minimal** — Silicon Valley / Read.cv aesthetic, crisp typographic hierarchy, hairline rules.
  - **Swiss** — High-density single-page engineering & quant grid with monospace tabular dates.
  - **Editorial** — Serif display (`Newsreader`) paired with a calm left-rail monograph layout.
- **Instant Offline Taste Lint**: Real-time deterministic linter that flags AI clichés, weak passive openers (*"Responsible for..."*), missing metrics, 3+ line bloat, and 1-page overflow without needing an API key.
- **Truthful JD Tailoring & 6-Second Recruiter Scan**: Paste any job description to reframe your real work honestly and see what to cut.
- **Vector PDF Export (`⌘P`)**: Pure CSS `@media print` output with real selectable text, clickable links, and dynamic US Letter / A4 `@page` sizing.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### AI Configuration (Server Env or Browser BYOK)

You can either paste your API key directly in the app (**Add AI Key** in the top bar — stored only in browser `localStorage`), or configure `.env.local`:

```bash
cp .env.example .env.local
```

Supports OpenAI, OpenRouter, DeepSeek, or any OpenAI-compatible base URL.

## Legacy v1 (Streamlit Mock Interviewer)

The original Python/Streamlit version of `GPTInterviewer` remains preserved on the `main` branch.
