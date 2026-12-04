import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveAiConfig, runJsonCompletion } from "@/lib/ai-server";
import { RESUME_TASTE_CONSTITUTION } from "@/lib/prompts";

const requestSchema = z.object({
  resume: z.unknown(),
});

const responseSchema = z.object({
  sixSecondVerdict: z.string(),
  strongestSignal: z.string(),
  biggestRedFlag: z.string(),
  seniorityRead: z.string(),
  topFixes: z
    .array(
      z.object({
        title: z.string(),
        detail: z.string(),
      })
    )
    .min(1),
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

Perform an honest, sharp 6-second hiring-manager scan of the resume below.
Be direct and specific — reference exact companies, bullets, or omissions from the resume. No generic praise.

Return ONLY valid JSON:
{
  "sixSecondVerdict": "One punchy sentence summarizing what a recruiter takes away in 6 seconds.",
  "strongestSignal": "The single most compelling piece of proof on the page.",
  "biggestRedFlag": "The biggest thing holding this resume back from an instant interview.",
  "seniorityRead": "What level this resume currently reads as (e.g. 'Strong Senior / borderline Staff') and why.",
  "topFixes": [
    { "title": "Short imperative fix title", "detail": "Concrete, specific instruction referencing the resume." }
  ]
}`;

    const raw = await runJsonCompletion<unknown>(
      config,
      systemPrompt,
      [{ role: "user", content: JSON.stringify(body.resume, null, 2) }],
      0.4
    );

    return NextResponse.json(responseSchema.parse(raw));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to run recruiter critique.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
