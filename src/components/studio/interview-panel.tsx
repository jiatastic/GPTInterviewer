"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, RotateCcw } from "lucide-react";
import {
  AiSettings,
  InterviewMessage,
  ResumeData,
  ResumePatch,
} from "@/types/resume";
import { AiRequestError, postAi } from "@/lib/ai-client";
import { createId } from "@/lib/utils";
import { PatchCard } from "./patch-card";

interface InterviewPanelProps {
  resume: ResumeData;
  aiSettings: AiSettings;
  messages: InterviewMessage[];
  setMessages: React.Dispatch<React.SetStateAction<InterviewMessage[]>>;
  prefillPrompt: string | null;
  onConsumePrefill: () => void;
  onApplyPatch: (patch: ResumePatch) => void;
  onRequireApiKey: () => void;
}

const STARTER_PROMPTS = [
  "Interview me on my most recent role to uncover real metrics",
  "Turn a rough project brain-dump into 2 crisp resume bullets",
  "Audit my weakest bullet and interrogate me until it's undeniable",
  "用中文采访我：深挖最近一段经历的量化结果，并写成地道英文简历",
];

export function InterviewPanel({
  resume,
  aiSettings,
  messages,
  setMessages,
  prefillPrompt,
  onConsumePrefill,
  onApplyPatch,
  onRequireApiKey,
}: InterviewPanelProps) {
  const [input, setInput] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (prefillPrompt) {
      setInput(prefillPrompt);
      onConsumePrefill();
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  }, [prefillPrompt, onConsumePrefill]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError(null);
    const userMsg: InterviewMessage = {
      id: createId("msg"),
      role: "user",
      content: text,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput("");
    setLoading(true);

    try {
      const result = await postAi<{
        reply: string;
        followUpHint?: string;
        patches: ResumePatch[];
      }>(
        "/api/ai/interview",
        {
          resume,
          targetRole: targetRole.trim() || undefined,
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        },
        aiSettings
      );

      const assistantMsg: InterviewMessage = {
        id: createId("msg"),
        role: "assistant",
        content: result.reply,
        followUpHint: result.followUpHint,
        patches: result.patches || [],
        appliedPatchIds: [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      if (err instanceof AiRequestError && err.code === "MISSING_API_KEY") {
        setError("Connect an OpenAI or OpenRouter API key to start interviewing.");
        onRequireApiKey();
      } else {
        setError(
          err instanceof Error ? err.message : "Interview request failed."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function handleApply(messageId: string, patch: ResumePatch) {
    onApplyPatch(patch);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, appliedPatchIds: [...(m.appliedPatchIds || []), patch.id] }
          : m
      )
    );
  }

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-2.5">
        <input
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="Target role (optional, e.g. Staff Frontend @ Linear)"
          className="w-full bg-transparent text-[12.5px] text-[#141414] placeholder:text-black/35 focus:outline-none"
        />
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="pressable inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-black/45 hover:bg-black/5 hover:text-[#141414]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div
        ref={scrollRef}
        className="thin-scrollbar flex-1 overflow-y-auto px-4 py-5"
      >
        {messages.length === 0 ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-black/40">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a00]" />
                Interview-First Mode
              </div>
              <h2 className="text-[20px] font-medium tracking-[-0.03em] leading-snug text-[#141414]">
                Tell me what you actually built. I&apos;ll turn it into proof.
              </h2>
              <p className="text-[13px] leading-relaxed text-black/52">
                Skip the buzzwords. Explain a project in plain language and I&apos;ll ask sharp follow-ups for real numbers, then emit 1-click resume diffs.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                Quick prompts
              </div>
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="pressable block w-full cursor-pointer rounded-xl border border-black/[0.06] bg-[#fafafa] px-3.5 py-2.5 text-left text-[12.5px] leading-snug text-[#141414] hover:border-black/15 hover:bg-[#f4f4f4]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-black/35">
                    {msg.role === "user" ? "You" : "Interviewer"}
                  </span>
                  <span className="h-px flex-1 bg-black/[0.06]" />
                </div>
                <div
                  className={
                    msg.role === "user"
                      ? "rounded-xl bg-[#f5f5f5] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#141414]"
                      : "whitespace-pre-wrap text-[13px] leading-relaxed text-[#1f1f1f]"
                  }
                >
                  {msg.content}
                </div>

                {msg.followUpHint && msg.role === "assistant" && (
                  <p className="font-mono text-[11px] text-black/45">
                    Hint: {msg.followUpHint}
                  </p>
                )}

                {msg.patches && msg.patches.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {msg.patches.map((patch) => (
                      <PatchCard
                        key={patch.id}
                        patch={patch}
                        applied={(msg.appliedPatchIds || []).includes(patch.id)}
                        onApply={(p) => handleApply(msg.id, p)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-[12.5px] text-black/45">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Reviewing resume & preparing follow-up...
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-black/[0.06] bg-white p-3.5">
        <div className="relative rounded-2xl border border-black/[0.1] bg-[#fafafa] focus-within:border-[#141414] focus-within:bg-white">
          <textarea
            ref={textareaRef}
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Describe a project in plain English or Chinese..."
            className="w-full resize-none bg-transparent px-3.5 pt-3 pb-10 text-[13px] leading-relaxed text-[#141414] placeholder:text-black/35 focus:outline-none"
          />
          <div className="absolute right-2.5 bottom-2.5 left-3.5 flex items-center justify-between">
            <span className="font-mono text-[10px] text-black/35">
              ⌘↵ send · zero invented metrics
            </span>
            <button
              type="button"
              disabled={!input.trim() || loading}
              onClick={() => sendMessage()}
              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#141414] text-white disabled:cursor-not-allowed disabled:opacity-25"
              aria-label="Send message"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ArrowUp className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
