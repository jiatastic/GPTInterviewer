import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";
import { z } from "zod";
import { resolveAiConfig, runJsonCompletion } from "@/lib/ai-server";
import { RESUME_TASTE_CONSTITUTION } from "@/lib/prompts";
import { createId } from "@/lib/utils";

const parsedResumeSchema = z.object({
  basics: z.object({
    fullName: z.string().default(""),
    headline: z.string().default(""),
    email: z.string().default(""),
    phone: z.string().default(""),
    location: z.string().default(""),
    website: z.string().default(""),
    linkedin: z.string().default(""),
    github: z.string().default(""),
    summary: z.string().default(""),
  }),
  experience: z
    .array(
      z.object({
        company: z.string().default(""),
        companyNote: z.string().optional(),
        role: z.string().default(""),
        location: z.string().default(""),
        startDate: z.string().default(""),
        endDate: z.string().default(""),
        url: z.string().optional(),
        stack: z.string().optional(),
        bullets: z.array(z.string()).default([]),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().default(""),
        subtitle: z.string().default(""),
        date: z.string().default(""),
        url: z.string().default(""),
        stack: z.string().optional(),
        bullets: z.array(z.string()).default([]),
      })
    )
    .default([]),
  education: z
    .array(
      z.object({
        school: z.string().default(""),
        url: z.string().optional(),
        degree: z.string().default(""),
        location: z.string().default(""),
        startDate: z.string().default(""),
        endDate: z.string().default(""),
        details: z.string().default(""),
      })
    )
    .default([]),
  skills: z
    .array(
      z.object({
        category: z.string().default("Core"),
        items: z.array(z.string()).default([]),
      })
    )
    .default([]),
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a PDF file." },
        { status: 400 }
      );
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "PDF file must be under 8 MB." },
        { status: 400 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const extracted = await extractText(buffer, { mergePages: true });
    const rawText = (
      Array.isArray(extracted.text) ? extracted.text.join("\n") : extracted.text
    ).trim();

    if (rawText.length < 20) {
      return NextResponse.json(
        {
          error:
            "Could not extract selectable text from this PDF (it may be a scanned image). Paste your text instead.",
        },
        { status: 422 }
      );
    }

    const config = resolveAiConfig(req);
    if (!config) {
      return NextResponse.json({
        rawText,
        needsAiKey: true,
      });
    }

    const systemPrompt = `${RESUME_TASTE_CONSTITUTION}

Extract this PDF resume text into our clean structured ResumeData JSON.
Preserve all real facts, dates, URLs, and metrics faithfully. Infer a concise slash-separated "stack" per role (e.g. "TypeScript(React)/NodeJS/PostgreSQL/AWS") whenever the role's text mentions specific technologies.

Return ONLY valid JSON matching:
{
  "basics": { "fullName": "", "headline": "", "email": "", "phone": "", "location": "", "website": "", "linkedin": "", "github": "", "summary": "" },
  "experience": [{ "company": "", "companyNote": "", "role": "", "location": "", "startDate": "", "endDate": "", "url": "", "stack": "", "bullets": [""] }],
  "projects": [{ "name": "", "subtitle": "", "date": "", "url": "", "stack": "", "bullets": [""] }],
  "education": [{ "school": "", "url": "", "degree": "", "location": "", "startDate": "", "endDate": "", "details": "" }],
  "skills": [{ "category": "Languages", "items": ["..."] }]
}`;

    const raw = await runJsonCompletion<unknown>(
      config,
      systemPrompt,
      [{ role: "user", content: rawText }],
      0.2
    );

    const parsed = parsedResumeSchema.parse(raw);

    return NextResponse.json({
      rawText,
      resume: {
        basics: parsed.basics,
        experience: parsed.experience.map((e) => ({ ...e, id: createId("exp") })),
        projects: parsed.projects.map((p) => ({ ...p, id: createId("proj") })),
        education: parsed.education.map((ed) => ({ ...ed, id: createId("edu") })),
        skills: parsed.skills.map((s) => ({ ...s, id: createId("sk") })),
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to parse uploaded PDF.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
