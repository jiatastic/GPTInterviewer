"use client";

import { useRef, useState } from "react";
import {
  Download,
  FileUp,
  Globe,
  KeyRound,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { AiSettings, ResumeData } from "@/types/resume";
import { AiRequestError, postAi } from "@/lib/ai-client";
import { downloadTextFile } from "@/lib/export";
import { cn } from "@/lib/utils";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AiSettings;
  onSave: (next: AiSettings) => void;
  hasServerKey: boolean;
}

const PROVIDER_PRESETS = [
  {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4.1-mini",
  },
  {
    label: "OpenRouter (Claude Sonnet)",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "anthropic/claude-sonnet-4",
  },
  {
    label: "OpenRouter (DeepSeek)",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "deepseek/deepseek-chat-v3-0324",
  },
];

export function SettingsModal({
  open,
  onClose,
  settings,
  onSave,
  hasServerKey,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<AiSettings>(settings);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-black/[0.08] bg-[#fafafa] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-black/50">
              <KeyRound className="h-3 w-3" />
              AI Provider (BYOK)
            </div>
            <h2 className="mt-1 font-serif text-[20px] text-[#141414]">
              Connect your model
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1 text-black/50 hover:bg-black/5 hover:text-[#141414]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1.5 text-[12.5px] leading-relaxed text-black/50">
          Your API key stays in your browser&apos;s{" "}
          <code className="font-mono text-[11px]">localStorage</code> and is
          sent only with your requests.
          {hasServerKey &&
            " A server-side key is already available, so you can leave this blank to use the default."}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PROVIDER_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  baseUrl: preset.baseUrl,
                  model: preset.model,
                }))
              }
              className="pressable cursor-pointer rounded-md border border-black/[0.1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#272624] hover:border-[#141413]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-black/50">
              API Key
            </span>
            <input
              type="password"
              value={draft.apiKey}
              onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
              placeholder={
                hasServerKey
                  ? "Using server default (optional override)"
                  : "sk-... or sk-or-..."
              }
              className="w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 font-mono text-[12px] text-[#141414] focus:border-[#141413] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-black/50">
              Base URL
            </span>
            <input
              type="text"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
              className="w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 font-mono text-[12px] text-[#141414] focus:border-[#141413] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-black/50">
              Model
            </span>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="gpt-4.1-mini"
              className="w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 font-mono text-[12px] text-[#141414] focus:border-[#141413] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="pressable cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] text-black/50 hover:bg-black/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="pressable cursor-pointer rounded-lg bg-[#141414] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#2a2a2a]"
          >
            Save settings
          </button>
        </div>
      </div>
    </div>
  );
}

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  aiSettings: AiSettings;
  onImported: (resume: ResumeData) => void;
  onRequireApiKey: () => void;
}

export function ImportModal({
  open,
  onClose,
  aiSettings,
  onImported,
  onRequireApiKey,
}: ImportModalProps) {
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  async function handlePdfFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setError("Please upload a .pdf file.");
      return;
    }

    setError(null);
    setStatusNote(`Extracting text from ${file.name}...`);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const headers: Record<string, string> = {};
      if (aiSettings.apiKey.trim()) headers["x-ai-api-key"] = aiSettings.apiKey.trim();
      if (aiSettings.baseUrl.trim()) headers["x-ai-base-url"] = aiSettings.baseUrl.trim();
      if (aiSettings.model.trim()) headers["x-ai-model"] = aiSettings.model.trim();

      const res = await fetch("/api/ai/parse-pdf", {
        method: "POST",
        headers,
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `PDF import failed (${res.status})`);
      }

      if (data.resume) {
        onImported(data.resume);
        setRawText("");
        setStatusNote(null);
        onClose();
        return;
      }

      if (data.rawText) {
        setRawText(data.rawText);
        setStatusNote(
          "Extracted raw text from PDF. Connect an AI key to structure it into fields automatically."
        );
        if (data.needsAiKey) {
          onRequireApiKey();
        }
      }
    } catch (err) {
      setStatusNote(null);
      setError(err instanceof Error ? err.message : "Failed to parse PDF.");
    } finally {
      setLoading(false);
    }
  }

  async function handleParseText() {
    if (rawText.trim().length < 20 || loading) return;
    setError(null);
    setStatusNote(null);
    setLoading(true);

    try {
      const maybeJson = tryParseResumeJson(rawText);
      if (maybeJson) {
        onImported(maybeJson);
        setRawText("");
        onClose();
        return;
      }

      const data = await postAi<{ resume: ResumeData }>(
        "/api/ai/parse",
        { rawText: rawText.trim() },
        aiSettings
      );
      onImported(data.resume);
      setRawText("");
      onClose();
    } catch (err) {
      if (err instanceof AiRequestError && err.code === "MISSING_API_KEY") {
        setError(
          "Add an API key to parse freeform resume text (JSON imports work without a key)."
        );
        onRequireApiKey();
      } else {
        setError(err instanceof Error ? err.message : "Failed to parse resume.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-black/[0.08] bg-[#fafafa] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif text-[20px] text-[#141414]">
              Import existing resume
            </h2>
            <p className="mt-1 text-[12.5px] text-black/50">
              Drop your current PDF resume, or paste plain text / LinkedIn / exported JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1 text-black/50 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handlePdfFile(file);
            e.target.value = "";
          }}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handlePdfFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors",
            dragging
              ? "border-[#141413] bg-[#f2f2f2]"
              : "border-[#cfccc2] bg-white hover:border-[#8c8a82]"
          )}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#141414]" />
          ) : (
            <Upload className="h-5 w-5 text-[#5c5a54]" />
          )}
          <span className="mt-2 text-[12.5px] font-medium text-[#141414]">
            Drop a PDF resume here, or click to browse
          </span>
          <span className="mt-0.5 font-mono text-[10.5px] text-black/40">
            Preserves real dates, URLs & metrics · Max 8 MB
          </span>
        </div>

        <div className="my-3 flex items-center gap-2">
          <span className="h-px flex-1 bg-black/[0.07]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-black/40">
            or paste text / JSON
          </span>
          <span className="h-px flex-1 bg-black/[0.07]" />
        </div>

        <textarea
          rows={7}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste plain resume text, LinkedIn profile dump, or backup JSON..."
          className="w-full rounded-xl border border-black/[0.1] bg-white p-3 text-[12.5px] leading-relaxed text-[#141414] placeholder:text-black/35 focus:border-[#141413] focus:outline-none"
        />

        {statusNote && (
          <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-900">
            {statusNote}
          </p>
        )}

        {error && (
          <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
            {error}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="pressable cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] text-black/50 hover:bg-black/5"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={rawText.trim().length < 20 || loading}
            onClick={handleParseText}
            className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#141414] px-4 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#2a2a2a] disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Structuring...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Import & Format
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface WebPreviewModalProps {
  open: boolean;
  onClose: () => void;
  html: string;
  filename: string;
}

export function WebPreviewModal({
  open,
  onClose,
  html,
  filename,
}: WebPreviewModalProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-[#fafafa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/[0.08] px-4 py-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#141414]" />
            <div>
              <div className="text-[13px] font-medium text-[#141414]">
                Standalone Web Resume (Read.cv Style)
              </div>
              <div className="font-mono text-[10.5px] text-black/45">
                Single zero-dependency HTML file · Dark/Light mode · Drop onto GitHub Pages / Netlify / Vercel
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadTextFile(filename, html, "text/html")}
              className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#141414] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#2a2a2a]"
            >
              <Download className="h-3.5 w-3.5" />
              Download {filename}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md p-1.5 text-black/50 hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <iframe
          title="Standalone Web Resume Preview"
          srcDoc={html}
          className="h-full w-full flex-1 bg-white"
        />
      </div>
    </div>
  );
}

function tryParseResumeJson(raw: string): ResumeData | null {
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      parsed.basics &&
      Array.isArray(parsed.experience)
    ) {
      return parsed as ResumeData;
    }
    return null;
  } catch {
    return null;
  }
}

export { FileUp };
