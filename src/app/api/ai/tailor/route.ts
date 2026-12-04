import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveAiConfig, runJsonCompletion } from "@/lib/ai-server";
import { RESUME_TASTE_CONSTITUTION } from "@/lib/prompts";
import { createId } from "@/lib/utils";

const requestSchema = z.object({
  resume: z.unknown(),
  jobDescription: z.string().min(20),
});

const patchSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("replace_bullet"),
    section: z.enum(["experience", "projects"]),
    itemId: z.string(),
    bulletIndex: z.number().int().min(0),
    before: z.string(),
    after: z.string(),
    reason: z.string(),
  }),
  z.object({
    type: z.literal("update_summary"),
    before: z.string(),
    after: z.string(),
    reason: z.string(),
  }),
]);

const responseSchema = z.object({
  matchScore: z.number().min(0).max(100),
  verdict: z.string(),
  suggestedCompany: z.string().optional(),
  suggestedRole: z.string().optional(),
  missingKeywords: z.array(z.string()).default([]),
  cutSuggestions: z.array(z.string()).default([]),
  patches: z.array(patchSchema).default([]),
});

export async function POST(req: NextRequest) {
  const config = resolveAiConfig(req);
  if (!config) {
    return NextResponse.json(
      {
        error: "No API key configured. Open AI Settings to add your key.",
        code: "MISSING_API_KEY",
      },
      { status: 401 }
    );
  }

  try {
    const body = requestSchema.parse(await req.json());
    const systemPrompt = `${RESUME_TASTE_CONSTITUTION}

You are tailoring a candidate's existing resume to a specific Job Description.
CRITICAL INTEGRITY RULE: Never invent fake experience, skills, or metrics. Only reframe, sharpen, and reorder real facts already present in the resume so they speak directly to what the hiring manager cares about.

CURRENT RESUME JSON:
${JSON.stringify(body.resume, null, 2)}

Return ONLY valid JSON:
{
  "matchScore": 0-100,
  "verdict": "2-sentence blunt hiring-manager assessment of fit and biggest gap.",
  "suggestedCompany": "Short company name parsed from the JD (e.g. 'Linear')",
  "suggestedRole": "Short role title parsed from the JD (e.g. 'Staff Frontend')",
  "missingKeywords": ["Up to 8 concrete domain/tool keywords present in the JD but absent or buried in the resume"],
  "cutSuggestions": ["Up to 3 things on the current resume that are noise for this specific role"],
  "patches": [
    // Up to 5 high-leverage patches using EXACT itemId and bulletIndex from CURRENT RESUME JSON.
    // Supported types: "replace_bullet" or "update_summary"
  ]
}`;

    const raw = await runJsonCompletion<unknown>(
      config,
      systemPrompt,
      [{ role: "user", content: `JOB DESCRIPTION:\n${body.jobDescription}` }],
      0.35
    );

    const parsed = responseSchema.parse(raw);
    return NextResponse.json({
      ...parsed,
      patches: parsed.patches.map((p) => ({ ...p, id: createId("jd") })),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to tailor resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
