"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, RotateCcw, Sparkles } from "lucide-react";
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
  "Interview me on my most recent role to uncover stronger metrics",
  "Turn a messy project brain-dump into 2 crisp resume bullets",
  "Audit my weakest bullet and interrogate me until it's undeniable",
  "用中文采访我：帮我深挖最近一段经历的量化亮点并改写成英文简历",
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
        setError(err instanceof Error ? err.message : "Interview request failed.");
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

  function handleReset() {
    setMessages([]);
    setError(null);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-[#e6e4dd] px-4 py-2.5">
        <input
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="Target role (optional, e.g. Staff Frontend @ Linear)"
          className="w-full bg-transparent text-[12.5px] text-[#141413] placeholder:text-[#9a9890] focus:outline-none"
        />
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            title="New interview"
            className="pressable inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-[#6c6a63] hover:bg-black/5 hover:text-[#141413]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div ref={scrollRef} className="thin-scrollbar flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#6c6a63]">
                <Sparkles className="h-3 w-3" />
                Interview-First Mode
              </div>
              <h2 className="font-serif text-[21px] leading-snug text-[#141413]">
                Stop writing resume clichés. Let me interview the real work out of you.
              </h2>
              <p className="text-[12.5px] leading-relaxed text-[#6c6a63]">
                Tell me what you actually built, shipped, or unblocked in plain language. I&apos;ll ask sharp follow-up questions for real metrics and emit one-click diffs straight onto your resume.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#8c8a82]">
                Start with a prompt
              </p>
              <div className="flex flex-col gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="pressable cursor-pointer rounded-lg border border-[#e6e4dd] bg-white px-3 py-2.5 text-left text-[12.5px] leading-snug text-[#272624] hover:border-[#c8c5ba] hover:bg-[#fcfbf9]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#8c8a82]">
                    {msg.role === "user" ? "You" : "Interviewer"}
                  </span>
                  <span className="h-px flex-1 bg-[#eae8e1]" />
                </div>
                <div
                  className={
                    msg.role === "user"
                      ? "rounded-lg bg-[#efede7] px-3 py-2.5 text-[13px] leading-relaxed text-[#141413]"
                      : "whitespace-pre-wrap text-[13px] leading-relaxed text-[#1d1d1b]"
                  }
                >
                  {msg.content}
                </div>

                {msg.followUpHint && msg.role === "assistant" && (
                  <p className="font-mono text-[11px] text-[#7a7870]">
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
              <div className="flex items-center gap-2 text-[12.5px] text-[#6c6a63]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Reviewing your resume and preparing follow-up...
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-[#e6e4dd] bg-[#faf9f6] p-3">
        <div className="relative rounded-xl border border-[#dcdad2] bg-white focus-within:border-[#141413]">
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
            placeholder="Describe a project in messy plain English or Chinese — I'll ask the right questions..."
            className="w-full resize-none bg-transparent px-3 pt-2.5 pb-9 text-[13px] leading-relaxed text-[#141413] placeholder:text-[#9a9890] focus:outline-none"
          />
          <div className="absolute right-2 bottom-2 left-3 flex items-center justify-between">
            <span className="font-mono text-[10.5px] text-[#9a9890]">
              ⌘↵ to send · never invents fake numbers
            </span>
            <button
              type="button"
              disabled={!input.trim() || loading}
              onClick={() => sendMessage()}
              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#141413] text-[#faf9f6] disabled:cursor-not-allowed disabled:opacity-35"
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
