"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Loader2,
} from "lucide-react";
import {
  AiSettings,
  RecruiterReview,
  ResumeData,
  TasteIssue,
  TasteReport,
} from "@/types/resume";
import { AiRequestError, postAi } from "@/lib/ai-client";
import { cn } from "@/lib/utils";

interface AuditPanelProps {
  resume: ResumeData;
  report: TasteReport;
  aiSettings: AiSettings;
  onSendToInterviewer: (prompt: string) => void;
  onRequireApiKey: () => void;
}

export function AuditPanel({
  resume,
  report,
  aiSettings,
  onSendToInterviewer,
  onRequireApiKey,
}: AuditPanelProps) {
  const [review, setReview] = useState<RecruiterReview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runRecruiterScan() {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const data = await postAi<RecruiterReview>(
        "/api/ai/critique",
        { resume },
        aiSettings
      );
      setReview(data);
    } catch (err) {
      if (err instanceof AiRequestError && err.code === "MISSING_API_KEY") {
        setError("Add an OpenAI or OpenRouter API key to run the 6-second AI scan.");
        onRequireApiKey();
      } else {
        setError(err instanceof Error ? err.message : "Failed to run critique.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="thin-scrollbar h-full overflow-y-auto px-4 py-4 pb-10">
      <div className="grid grid-cols-3 gap-2">
        <MetricTile
          label="Taste Score"
          value={`${report.score}`}
          sub="/100"
          tone={report.score >= 85 ? "good" : report.score >= 65 ? "warn" : "bad"}
        />
        <MetricTile
          label="Quantified"
          value={`${report.metricsRatio}%`}
          sub={`${report.totalBullets} bullets`}
          tone={report.metricsRatio >= 60 ? "good" : "warn"}
        />
        <MetricTile
          label="AI Clichés"
          value={`${report.clicheCount}`}
          sub={report.clicheCount === 0 ? "Clean" : "Strip out"}
          tone={report.clicheCount === 0 ? "good" : "bad"}
        />
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={runRecruiterScan}
          disabled={loading}
          className="pressable inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#141413] px-3.5 py-2 text-[12.5px] font-medium text-[#faf9f6] hover:bg-[#2a2a28] disabled:opacity-45"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Running 6-second hiring-manager scan...
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Run 6-Second AI Recruiter Scan
            </>
          )}
        </button>
        {error && (
          <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
            {error}
          </p>
        )}
      </div>

      {review && (
        <div className="mt-4 space-y-3 rounded-xl border border-[#dcdad2] bg-white p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#6c6a63]">
            6-Second Scan Verdict
          </div>
          <p className="font-serif text-[15px] leading-snug text-[#141413]">
            {review.sixSecondVerdict}
          </p>
          <div className="grid grid-cols-1 gap-2 border-t border-[#efede7] pt-2.5 text-[12px]">
            <div>
              <span className="font-mono text-[10px] uppercase text-emerald-800">
                Strongest signal:{" "}
              </span>
              <span className="text-[#272624]">{review.strongestSignal}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-rose-800">
                Biggest red flag:{" "}
              </span>
              <span className="text-[#272624]">{review.biggestRedFlag}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-[#6c6a63]">
                Seniority read:{" "}
              </span>
              <span className="text-[#272624]">{review.seniorityRead}</span>
            </div>
          </div>
          {review.topFixes.length > 0 && (
            <div className="space-y-1.5 border-t border-[#efede7] pt-2.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6c6a63]">
                Highest-leverage fixes
              </div>
              {review.topFixes.map((fix, i) => (
                <div
                  key={i}
                  className="rounded-md bg-[#faf9f6] px-2.5 py-2 text-[12px]"
                >
                  <div className="font-medium text-[#141413]">{fix.title}</div>
                  <p className="mt-0.5 text-[#5c5a54]">{fix.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#6c6a63]">
            Live Taste Lint ({report.issues.length})
          </h3>
          <span className="font-mono text-[10px] text-[#8c8a82]">
            Instant · works offline
          </span>
        </div>

        {report.issues.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-[12.5px] text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            Zero clichés, sharp openers, crisp length, and grounded metrics. Ready to ship.
          </div>
        ) : (
          <div className="space-y-2">
            {report.issues.map((issue) => (
              <IssueRow
                key={issue.id}
                issue={issue}
                onFix={() =>
                  onSendToInterviewer(
                    `Help me strengthen this bullet (${issue.location}):\n"${issue.excerpt || ""}"\nIssue flagged: ${issue.message}\nInterview me for concrete facts and propose a sharper replacement.`
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MetricTile({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "good" | "warn" | "bad";
}) {
  return (
    <div className="rounded-xl border border-[#e6e4dd] bg-white p-2.5">
      <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#7a7870]">
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span
          className={cn(
            "font-mono text-[20px] font-semibold tabular-nums leading-none",
            tone === "good" && "text-emerald-800",
            tone === "warn" && "text-amber-800",
            tone === "bad" && "text-rose-800"
          )}
        >
          {value}
        </span>
        <span className="font-mono text-[10px] text-[#8c8a82]">{sub}</span>
      </div>
    </div>
  );
}

function IssueRow({
  issue,
  onFix,
}: {
  issue: TasteIssue;
  onFix: () => void;
}) {
  return (
    <div className="rounded-lg border border-[#e6e4dd] bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#6c6a63]">
          <AlertCircle
            className={cn(
              "h-3 w-3",
              issue.severity === "high" && "text-rose-600",
              issue.severity === "medium" && "text-amber-600",
              issue.severity === "low" && "text-[#8c8a82]"
            )}
          />
          {issue.location}
        </span>
        <span
          className={cn(
            "rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase",
            issue.severity === "high" && "bg-rose-50 text-rose-800",
            issue.severity === "medium" && "bg-amber-50 text-amber-800",
            issue.severity === "low" && "bg-[#f1efe9] text-[#5c5a54]"
          )}
        >
          {issue.category}
        </span>
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-[#272624]">
        {issue.message}
      </p>
      {issue.excerpt && (
        <p className="mt-1.5 line-clamp-2 rounded bg-[#faf9f6] px-2 py-1 text-[11.5px] text-[#6c6a63]">
          “{issue.excerpt}”
        </p>
      )}
      {issue.target && (
        <button
          type="button"
          onClick={onFix}
          className="pressable mt-2 inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-[#141413] hover:underline"
        >
          Interview to fix
          <ArrowRight className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
