import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    hasServerKey: Boolean(process.env.OPENAI_API_KEY?.trim()),
    defaultBaseUrl:
      process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1",
    defaultModel: process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini",
  });
}
