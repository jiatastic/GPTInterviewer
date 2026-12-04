# GPTInterviewer v2 — Interview-First AI Resume Studio

Most AI resume builders fail for two reasons: they turn real work into obvious AI clichés (*"spearheaded cross-functional synergy..."*), and they wrap it in gaudy templates with skill progress bars that hiring managers ignore.

**GPTInterviewer v2** keeps the soul of the original project — an AI interviewer — and pairs it with genuine Silicon Valley typographic taste.

## What makes it better

- **Craft Signature Template (Zero-Bloat Builder Taste)**: Huge calm name, inline education under name, monochrome icon contact stack in crisp tech blue, single-line `Role, Company, Location · Date`, and a per-role monospace tech stack line (`TypeScript(React)/PostgreSQL/AWS`). Plus **Minimal**, **Swiss**, and **Editorial** presets.
- **Interview-First Extraction**: Describe what you built in plain English or Chinese. The AI Interviewer asks sharp follow-up questions for real metrics and emits one-click `Before → After` patch cards — without ever fabricating numbers.
- **ATS X-Ray Mode**: Toggle between visual typography and the exact linear plain-text parse stream seen by Greenhouse, Lever, and Workday, with an automatic ATS compatibility score.
- **Master Vault → JD Variants**: Keep one source-of-truth Master Resume, paste any Job Description, and fork named tailored variants (`Elena Lin · Linear Staff FE`) with automatic PDF filenames while keeping Master untouched.
- **Drag-and-Drop PDF Import**: Drop your existing PDF resume (or paste LinkedIn/plain text/JSON) to extract and reformat into a high-taste sheet in seconds.
- **Read.cv-Style Standalone Web Resume (`.html`)**: Export a single zero-dependency responsive HTML webpage (with dark/light mode and print styles) ready for GitHub Pages, Netlify, or Vercel — alongside vector PDF (`⌘P`), Markdown, and JSON.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Click **Add AI Key** in the top bar (stored only in browser `localStorage`) or configure `.env.local` from `.env.example`.

## Legacy v1 (Streamlit Mock Interviewer)

The original Python/Streamlit version of `GPTInterviewer` remains preserved on the `main` branch.
