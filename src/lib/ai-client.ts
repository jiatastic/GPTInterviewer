import { AiSettings } from "@/types/resume";

export class AiRequestError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function postAi<TResponse>(
  path: string,
  payload: unknown,
  aiSettings: AiSettings
): Promise<TResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (aiSettings.apiKey.trim()) {
    headers["x-ai-api-key"] = aiSettings.apiKey.trim();
  }
  if (aiSettings.baseUrl.trim()) {
    headers["x-ai-base-url"] = aiSettings.baseUrl.trim();
  }
  if (aiSettings.model.trim()) {
    headers["x-ai-model"] = aiSettings.model.trim();
  }

  const res = await fetch(path, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AiRequestError(
      data.error || `Request failed (${res.status})`,
      res.status,
      data.code
    );
  }

  return data as TResponse;
}
