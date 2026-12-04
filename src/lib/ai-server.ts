import OpenAI from "openai";
import { NextRequest } from "next/server";

export interface ResolvedAiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export function resolveAiConfig(req: NextRequest): ResolvedAiConfig | null {
  const headerKey = req.headers.get("x-ai-api-key")?.trim() || "";
  const headerBaseUrl = req.headers.get("x-ai-base-url")?.trim() || "";
  const headerModel = req.headers.get("x-ai-model")?.trim() || "";

  const apiKey = headerKey || process.env.OPENAI_API_KEY?.trim() || "";
  if (!apiKey) {
    return null;
  }

  const baseUrl =
    headerBaseUrl ||
    process.env.OPENAI_BASE_URL?.trim() ||
    "https://api.openai.com/v1";

  const model =
    headerModel || process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini";

  return { apiKey, baseUrl, model };
}

export async function runJsonCompletion<T>(
  config: ResolvedAiConfig,
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  temperature = 0.4
): Promise<T> {
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseUrl,
  });

  const completion = await client.chat.completions.create({
    model: config.model,
    temperature,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ],
  });

  const raw = completion.choices[0]?.message?.content?.trim();
  if (!raw) {
    throw new Error("Model returned an empty response.");
  }

  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleaned) as T;
}
