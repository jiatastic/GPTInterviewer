import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveAiConfig, runJsonCompletion } from "@/lib/ai-server";
import { RESUME_TASTE_CONSTITUTION } from "@/lib/prompts";

const requestSchema = z.object({
  bullet: z.string().min(3),
  role: z.string().optional(),
  company: z.string().optional(),
});

const responseSchema = z.object({
  variants: z
    .array(
      z.object({
        angle: z.string(),
        text: z.string(),
      })
    )
    .min(1),
  missingProofQuestion: z.string().optional(),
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

Rewrite ONE resume bullet into 3 sharper, completely truthful alternatives with distinct angles:
1. "Outcome-first" — leads with the tangible change or result
2. "Mechanism-sharp" — highlights the concrete technical or product craft
3. "Ultra-tight" — maximum signal in under 120 characters

Do NOT invent numbers that were not in the original bullet. If a concrete metric is missing, include a short "missingProofQuestion" asking for it.

Return ONLY valid JSON:
{
  "variants": [
    { "angle": "Outcome-first", "text": "..." },
    { "angle": "Mechanism-sharp", "text": "..." },
    { "angle": "Ultra-tight", "text": "..." }
  ],
  "missingProofQuestion": "Optional 1-line question if adding a real number would elevate this bullet"
}`;

    const raw = await runJsonCompletion<unknown>(
      config,
      systemPrompt,
      [
        {
          role: "user",
          content: `Company: ${body.company || "N/A"}\nRole: ${body.role || "N/A"}\nOriginal bullet: ${body.bullet}`,
        },
      ],
      0.4
    );

    return NextResponse.json(responseSchema.parse(raw));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to sharpen bullet.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
