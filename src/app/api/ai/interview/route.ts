import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveAiConfig, runJsonCompletion } from "@/lib/ai-server";
import { RESUME_TASTE_CONSTITUTION } from "@/lib/prompts";
import { createId } from "@/lib/utils";

const requestSchema = z.object({
  resume: z.unknown(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .min(1),
  targetRole: z.string().optional(),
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
    type: z.literal("add_bullet"),
    section: z.enum(["experience", "projects"]),
    itemId: z.string(),
    after: z.string(),
    reason: z.string(),
  }),
  z.object({
    type: z.literal("update_summary"),
    before: z.string(),
    after: z.string(),
    reason: z.string(),
  }),
  z.object({
    type: z.literal("add_experience"),
    item: z.object({
      company: z.string(),
      role: z.string(),
      location: z.string().default(""),
      startDate: z.string().default(""),
      endDate: z.string().default("Present"),
      bullets: z.array(z.string()).min(1),
    }),
    reason: z.string(),
  }),
  z.object({
    type: z.literal("add_project"),
    item: z.object({
      name: z.string(),
      subtitle: z.string().default(""),
      date: z.string().default(""),
      url: z.string().default(""),
      bullets: z.array(z.string()).min(1),
    }),
    reason: z.string(),
  }),
]);

const responseSchema = z.object({
  reply: z.string(),
  followUpHint: z.string().optional(),
  patches: z.array(patchSchema).default([]),
});

export async function POST(req: NextRequest) {
  const config = resolveAiConfig(req);
  if (!config) {
    return NextResponse.json(
      {
        error:
          "No API key configured. Open AI Settings to paste your OpenAI or OpenRouter API key.",
        code: "MISSING_API_KEY",
      },
      { status: 401 }
    );
  }

  try {
    const body = requestSchema.parse(await req.json());
    const systemPrompt = `${RESUME_TASTE_CONSTITUTION}

You are running an interactive RESUME INTERVIEW.
Your job is two-fold:
1. Dig out hidden signal like a sharp hiring manager. When a candidate describes a project vaguely ("I improved performance" or "I led a redesign"), ask 1–2 crisp, specific follow-up questions (baseline vs after, team size, revenue/latency/adoption, hardest technical or product tradeoff).
2. Whenever you have enough concrete facts to improve or add to the resume, ALSO return structured "patches" referencing exact IDs from the current resume JSON so the user can accept them in one click.

CURRENT RESUME JSON:
${JSON.stringify(body.resume, null, 2)}

${body.targetRole ? `TARGET ROLE: ${body.targetRole}` : ""}

Return ONLY valid JSON matching this exact schema:
{
  "reply": "Short, direct conversational response (2-4 sentences max). Ask at most 2 sharp questions when digging for proof.",
  "followUpHint": "Optional short suggested answer prompt for the user (e.g. 'Share team size + before/after metric')",
  "patches": [
    // Zero or more structured patches. Use EXACT itemId values from CURRENT RESUME JSON when replacing/adding bullets.
    // Supported types:
    // { "type": "replace_bullet", "section": "experience"|"projects", "itemId": "...", "bulletIndex": 0, "before": "...", "after": "...", "reason": "..." }
    // { "type": "add_bullet", "section": "experience"|"projects", "itemId": "...", "after": "...", "reason": "..." }
    // { "type": "update_summary", "before": "...", "after": "...", "reason": "..." }
    // { "type": "add_experience", "item": { "company": "...", "role": "...", "location": "...", "startDate": "...", "endDate": "...", "bullets": ["..."] }, "reason": "..." }
    // { "type": "add_project", "item": { "name": "...", "subtitle": "...", "date": "...", "url": "...", "bullets": ["..."] }, "reason": "..." }
  ]
}`;

    const raw = await runJsonCompletion<unknown>(
      config,
      systemPrompt,
      body.messages,
      0.45
    );
    const parsed = responseSchema.parse(raw);

    return NextResponse.json({
      reply: parsed.reply,
      followUpHint: parsed.followUpHint,
      patches: parsed.patches.map((p) => ({ ...p, id: createId("patch") })),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to run AI interview.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
