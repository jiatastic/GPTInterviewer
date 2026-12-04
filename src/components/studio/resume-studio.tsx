"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Crosshair,
  Download,
  FileCode2,
  FileJson,
  FileText,
  GitBranch,
  Globe,
  KeyRound,
  Layers,
  MessageSquareText,
  PencilLine,
  Plus,
  Printer,
  Redo2,
  ScanText,
  ShieldCheck,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  AccentId,
  AiSettings,
  DensityId,
  InterviewMessage,
  PaperSize,
  PreviewMode,
  ResumeData,
  ResumeDesign,
  ResumePatch,
  ResumeVariant,
  TemplateId,
} from "@/types/resume";
import {
  createEmptyResume,
  DEFAULT_DESIGN,
  STARTER_PRESETS,
} from "@/lib/sample-resumes";
import {
  applyResumePatch,
  downloadTextFile,
  resumeToMarkdown,
} from "@/lib/export";
import { buildStandaloneWebResumeHtml } from "@/lib/web-resume-html";
import { runTasteLint } from "@/lib/taste-lint";
import { cn, createId } from "@/lib/utils";
import {
  ACCENT_PALETTES,
  PAPER_DIMENSIONS,
} from "@/components/templates/design-tokens";
import { ResumeSheet } from "@/components/templates/resume-sheet";
import { InterviewPanel } from "./interview-panel";
import { EditorPanel } from "./editor-panel";
import { TailorPanel } from "./tailor-panel";
import { AuditPanel } from "./audit-panel";
import { ImportModal, SettingsModal, WebPreviewModal } from "./modals";

type StudioTab = "interview" | "edit" | "tailor" | "taste";

const STORAGE_MASTER_KEY = "gptinterviewer:v2:resume";
const STORAGE_VARIANTS_KEY = "gptinterviewer:v2:variants";
const STORAGE_ACTIVE_ID_KEY = "gptinterviewer:v2:activeId";
const STORAGE_DESIGN_KEY = "gptinterviewer:v2:design";
const STORAGE_AI_KEY = "gptinterviewer:v2:ai";

const DEFAULT_AI_SETTINGS: AiSettings = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4.1-mini",
};

export function ResumeStudio() {
  const [masterResume, setMasterResume] = useState<ResumeData>(
    STARTER_PRESETS[0].data
  );
  const [variants, setVariants] = useState<ResumeVariant[]>([]);
  const [activeId, setActiveId] = useState<string>("master");
  const [design, setDesign] = useState<ResumeDesign>(DEFAULT_DESIGN);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("visual");
  const [aiSettings, setAiSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const [past, setPast] = useState<ResumeData[]>([]);
  const [future, setFuture] = useState<ResumeData[]>([]);

  const [activeTab, setActiveTab] = useState<StudioTab>("interview");
  const [messages, setMessages] = useState<InterviewMessage[]>([]);
  const [prefillPrompt, setPrefillPrompt] = useState<string | null>(null);

  const [hasServerKey, setHasServerKey] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [webPreviewOpen, setWebPreviewOpen] = useState(false);
  const [vaultMenuOpen, setVaultMenuOpen] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const [zoomMode, setZoomMode] = useState<"fit" | number>("fit");
  const [fitZoom, setFitZoom] = useState(0.82);
  const [measuredHeight, setMeasuredHeight] = useState<{
    height: number;
    pageHeight: number;
  }>({ height: 920, pageHeight: 1056 });

  const stageRef = useRef<HTMLDivElement>(null);

  const activeVariant = useMemo(
    () => variants.find((v) => v.id === activeId) || null,
    [variants, activeId]
  );

  const activeResume = activeVariant ? activeVariant.data : masterResume;
  const isOnMaster = !activeVariant;

  useEffect(() => {
    try {
      const savedMaster = localStorage.getItem(STORAGE_MASTER_KEY);
      if (savedMaster) {
        setMasterResume(JSON.parse(savedMaster));
      }
      const savedVariants = localStorage.getItem(STORAGE_VARIANTS_KEY);
      if (savedVariants) {
        setVariants(JSON.parse(savedVariants));
      }
      const savedActive = localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
      if (savedActive) {
        setActiveId(savedActive);
      }
      const savedDesign = localStorage.getItem(STORAGE_DESIGN_KEY);
      if (savedDesign) {
        setDesign({ ...DEFAULT_DESIGN, ...JSON.parse(savedDesign) });
      }
      const savedAi = localStorage.getItem(STORAGE_AI_KEY);
      if (savedAi) {
        setAiSettings({ ...DEFAULT_AI_SETTINGS, ...JSON.parse(savedAi) });
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);

    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data) => {
        if (data?.hasServerKey) setHasServerKey(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_MASTER_KEY, JSON.stringify(masterResume));
  }, [masterResume, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_VARIANTS_KEY, JSON.stringify(variants));
  }, [variants, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_ACTIVE_ID_KEY, activeId);
  }, [activeId, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_DESIGN_KEY, JSON.stringify(design));
  }, [design, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_AI_KEY, JSON.stringify(aiSettings));
  }, [aiSettings, hydrated]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const dims = PAPER_DIMENSIONS[design.paperSize];
    const updateZoom = () => {
      const available = el.clientWidth - 64;
      const computed = Math.max(0.45, Math.min(1.0, available / dims.widthPx));
      setFitZoom(Number(computed.toFixed(3)));
    };
    updateZoom();
    const observer = new ResizeObserver(updateZoom);
    observer.observe(el);
    return () => observer.disconnect();
  }, [design.paperSize]);

  const setActiveResumeData = useCallback(
    (updater: (prev: ResumeData) => ResumeData) => {
      if (activeId === "master") {
        setMasterResume(updater);
      } else {
        setVariants((list) =>
          list.map((v) =>
            v.id === activeId ? { ...v, data: updater(v.data) } : v
          )
        );
      }
    },
    [activeId]
  );

  const commitResume = useCallback(
    (next: ResumeData) => {
      setActiveResumeData((prev) => {
        setPast((stack) => [...stack.slice(-29), prev]);
        setFuture([]);
        return next;
      });
    },
    [setActiveResumeData]
  );

  const handleUndo = useCallback(() => {
    setPast((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setActiveResumeData((current) => {
        setFuture((f) => [current, ...f.slice(0, 29)]);
        return previous;
      });
      return stack.slice(0, -1);
    });
  }, [setActiveResumeData]);

  const handleRedo = useCallback(() => {
    setFuture((stack) => {
      if (stack.length === 0) return stack;
      const next = stack[0];
      setActiveResumeData((current) => {
        setPast((p) => [...p.slice(-29), current]);
        return next;
      });
      return stack.slice(1);
    });
  }, [setActiveResumeData]);

  const slug = useMemo(() => {
    const namePart = (activeResume.basics.fullName || "resume")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!activeVariant) return namePart || "resume";
    const variantPart = activeVariant.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `${namePart}-${variantPart}`.replace(/-+/g, "-");
  }, [activeResume.basics.fullName, activeVariant]);

  const triggerPrintPdf = useCallback(() => {
    const prevMode = previewMode;
    const prevTitle = document.title;
    document.title = slug;
    if (prevMode !== "visual") {
      setPreviewMode("visual");
      setTimeout(() => {
        window.print();
        document.title = prevTitle;
      }, 120);
    } else {
      window.print();
      document.title = prevTitle;
    }
  }, [previewMode, slug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        triggerPrintPdf();
        return;
      }

      if (!isEditingText && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo, triggerPrintPdf]);

  const handleApplyPatch = useCallback(
    (patch: ResumePatch) => {
      setActiveResumeData((prev) => {
        setPast((stack) => [...stack.slice(-29), prev]);
        setFuture([]);
        return applyResumePatch(prev, patch);
      });
    },
    [setActiveResumeData]
  );

  const handleMeasureHeight = useCallback(
    (height: number, pageHeight: number) => {
      setMeasuredHeight({ height, pageHeight });
    },
    []
  );

  function switchActiveVersion(nextId: string) {
    setActiveId(nextId);
    setPast([]);
    setFuture([]);
    setVaultMenuOpen(false);
  }

  function createManualVariant() {
    const label = `Variant ${variants.length + 1}`;
    const next: ResumeVariant = {
      id: createId("var"),
      name: label,
      createdAt: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(masterResume)),
    };
    setVariants((prev) => [next, ...prev]);
    switchActiveVersion(next.id);
  }

  function deleteVariant(id: string) {
    setVariants((prev) => prev.filter((v) => v.id !== id));
    if (activeId === id) {
      switchActiveVersion("master");
    }
  }

  const tasteReport = useMemo(
    () => runTasteLint(activeResume, design.showSummary),
    [activeResume, design.showSummary]
  );

  const standaloneHtml = useMemo(
    () => buildStandaloneWebResumeHtml(activeResume, design),
    [activeResume, design]
  );

  const highOrMediumIssues = tasteReport.issues.filter(
    (i) => i.severity === "high" || i.severity === "medium"
  ).length;

  const overflowPx = Math.max(0, measuredHeight.height - measuredHeight.pageHeight);
  const fillPercent = Math.round(
    (measuredHeight.height / measuredHeight.pageHeight) * 100
  );
  const effectiveZoom = zoomMode === "fit" ? fitZoom : zoomMode;
  const aiReady = Boolean(aiSettings.apiKey.trim()) || hasServerKey;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f3f2ee] text-[#141413]">
      <style>{`@media print { @page { size: ${PAPER_DIMENSIONS[design.paperSize].cssSize}; margin: 0; } }`}</style>

      <header className="no-print flex h-12 shrink-0 items-center justify-between border-b border-[#e4e2da] bg-[#faf9f6] px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-[17px] tracking-[-0.02em] text-[#141413]">
              GPTInterviewer
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setVaultMenuOpen((o) => !o);
                setPresetMenuOpen(false);
                setExportMenuOpen(false);
              }}
              className={cn(
                "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium",
                isOnMaster
                  ? "border-[#e4e2da] bg-white text-[#141413] hover:border-[#c8c5ba]"
                  : "border-[#0b74de]/35 bg-[#0b74de]/8 text-[#0b5eb3]"
              )}
            >
              {isOnMaster ? (
                <Layers className="h-3.5 w-3.5 text-[#6c6a63]" />
              ) : (
                <GitBranch className="h-3.5 w-3.5 text-[#0b74de]" />
              )}
              <span className="max-w-[160px] truncate">
                {activeVariant ? activeVariant.name : "Master Resume"}
              </span>
              {variants.length > 0 && (
                <span className="rounded bg-black/6 px-1 font-mono text-[10px]">
                  {variants.length + 1}
                </span>
              )}
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>

            {vaultMenuOpen && (
              <div className="absolute top-full left-0 z-30 mt-1.5 w-72 rounded-xl border border-[#e4e2da] bg-white p-1.5 shadow-lg">
                <div className="px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8c8a82]">
                  Master Vault & JD Variants
                </div>
                <button
                  type="button"
                  onClick={() => switchActiveVersion("master")}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-[#f5f4f0]",
                    isOnMaster && "bg-[#f5f4f0]"
                  )}
                >
                  <div>
                    <div className="text-[12.5px] font-medium text-[#141413]">
                      Master Resume
                    </div>
                    <div className="text-[11px] text-[#7a7870]">
                      Source of truth · all roles & proof
                    </div>
                  </div>
                  {isOnMaster && <Check className="h-3.5 w-3.5 text-[#141413]" />}
                </button>

                {variants.length > 0 && (
                  <>
                    <div className="my-1 h-px bg-[#efede7]" />
                    <div className="px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8c8a82]">
                      Tailored Variants ({variants.length})
                    </div>
                    <div className="max-h-56 space-y-0.5 overflow-y-auto">
                      {variants.map((v) => {
                        const selected = activeId === v.id;
                        return (
                          <div
                            key={v.id}
                            className={cn(
                              "group flex items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-[#f5f4f0]",
                              selected && "bg-[#f5f4f0]"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => switchActiveVersion(v.id)}
                              className="min-w-0 flex-1 cursor-pointer text-left"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-[12px] font-medium text-[#141413]">
                                  {v.name}
                                </span>
                                {v.matchScore !== undefined && (
                                  <span className="rounded bg-emerald-50 px-1 font-mono text-[9.5px] text-emerald-800">
                                    {v.matchScore}%
                                  </span>
                                )}
                              </div>
                              <div className="font-mono text-[10px] text-[#8c8a82]">
                                {new Date(v.createdAt).toLocaleDateString()}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteVariant(v.id)}
                              title="Delete variant"
                              className="cursor-pointer rounded p-1 text-[#9a9890] opacity-0 group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                <div className="my-1 h-px bg-[#efede7]" />
                <button
                  type="button"
                  onClick={createManualVariant}
                  className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium text-[#141413] hover:bg-[#f5f4f0]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Fork blank variant from Master
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setPresetMenuOpen((o) => !o);
                setVaultMenuOpen(false);
                setExportMenuOpen(false);
              }}
              className="pressable inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#e4e2da] bg-white px-2.5 py-1 text-[12px] text-[#3a3935] hover:border-[#c8c5ba]"
            >
              Import / Starters
              <ChevronDown className="h-3 w-3 text-[#7a7870]" />
            </button>
            {presetMenuOpen && (
              <div className="absolute top-full left-0 z-30 mt-1.5 w-64 rounded-xl border border-[#e4e2da] bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setPresetMenuOpen(false);
                    setImportOpen(true);
                  }}
                  className="block w-full cursor-pointer rounded-lg bg-[#f5f4f0] px-2.5 py-2 text-left text-[12px] font-medium text-[#141413] hover:bg-[#eceae2]"
                >
                  Drop PDF resume / Paste LinkedIn...
                </button>
                <div className="my-1.5 h-px bg-[#efede7]" />
                <div className="px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8c8a82]">
                  Curated Starters
                </div>
                {STARTER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      commitResume(preset.data);
                      setDesign((d) => ({
                        ...d,
                        template: preset.defaultTemplate,
                        accent: preset.defaultAccent,
                        showSummary: preset.defaultShowSummary,
                      }));
                      setPresetMenuOpen(false);
                    }}
                    className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left hover:bg-[#f5f4f0]"
                  >
                    <div className="text-[12.5px] font-medium text-[#141413]">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-[#7a7870]">{preset.role}</div>
                  </button>
                ))}
                <div className="my-1 h-px bg-[#efede7]" />
                <button
                  type="button"
                  onClick={() => {
                    commitResume(createEmptyResume());
                    setPresetMenuOpen(false);
                  }}
                  className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#6c6a63] hover:bg-[#f5f4f0]"
                >
                  Start from blank canvas
                </button>
              </div>
            )}
          </div>

          <div className="hidden items-center gap-0.5 border-l border-[#e6e4dd] pl-2 sm:flex">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={handleUndo}
              title="Undo (⌘Z)"
              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#5c5a54] hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              title="Redo (⌘⇧Z)"
              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#5c5a54] hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={cn(
              "hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] tabular-nums xl:inline-flex",
              overflowPx > 6
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200/80 bg-emerald-50/70 text-emerald-900"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                overflowPx > 6 ? "bg-amber-600" : "bg-emerald-600"
              )}
            />
            {overflowPx > 6 ? (
              <>
                <span>Overflow +{overflowPx}px</span>
                {design.density !== "compact" && (
                  <button
                    type="button"
                    onClick={() => setDesign((d) => ({ ...d, density: "compact" }))}
                    className="ml-1 cursor-pointer underline underline-offset-2"
                  >
                    Fit
                  </button>
                )}
              </>
            ) : (
              <span>1 page · {Math.min(fillPercent, 100)}%</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={cn(
              "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px]",
              aiReady
                ? "border-[#e4e2da] bg-white text-[#272624] hover:border-[#c8c5ba]"
                : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100/70"
            )}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{aiReady ? "AI Ready" : "Add AI Key"}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setExportMenuOpen((o) => !o);
                setVaultMenuOpen(false);
                setPresetMenuOpen(false);
              }}
              className="pressable inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#e4e2da] bg-white px-2.5 py-1 text-[12px] text-[#272624] hover:border-[#c8c5ba]"
            >
              <Download className="h-3.5 w-3.5" />
              <ChevronDown className="h-3 w-3 text-[#7a7870]" />
            </button>
            {exportMenuOpen && (
              <div className="absolute top-full right-0 z-30 mt-1.5 w-56 rounded-xl border border-[#e4e2da] bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    triggerPrintPdf();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#141413] hover:bg-[#f5f4f0]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#6c6a63]" />
                  Export Vector PDF ({slug}.pdf)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    setWebPreviewOpen(true);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium text-[#0b5eb3] hover:bg-[#f5f4f0]"
                >
                  <Globe className="h-3.5 w-3.5 text-[#0b74de]" />
                  Web Resume Page (.html)
                </button>
                <div className="my-1 h-px bg-[#efede7]" />
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(
                      `${slug}.md`,
                      resumeToMarkdown(activeResume, design.showSummary),
                      "text/markdown"
                    );
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#141413] hover:bg-[#f5f4f0]"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-[#6c6a63]" />
                  Export Markdown (.md)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(
                      `${slug}.json`,
                      JSON.stringify(activeResume, null, 2),
                      "application/json"
                    );
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#141413] hover:bg-[#f5f4f0]"
                >
                  <FileJson className="h-3.5 w-3.5 text-[#6c6a63]" />
                  Backup JSON (.json)
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={triggerPrintPdf}
            className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#141413] px-3 py-1.5 text-[12px] font-medium text-[#faf9f6] hover:bg-[#2a2a28]"
          >
            <Printer className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="no-print flex h-[48vh] w-full shrink-0 flex-col border-b border-[#e4e2da] bg-[#faf9f6] lg:h-auto lg:w-[460px] lg:border-r lg:border-b-0 xl:w-[500px]">
          <nav className="grid shrink-0 grid-cols-4 gap-1 border-b border-[#e6e4dd] bg-[#f4f3ee] p-1.5">
            <TabButton
              active={activeTab === "interview"}
              onClick={() => setActiveTab("interview")}
              icon={<MessageSquareText className="h-3.5 w-3.5" />}
              label="Interview"
            />
            <TabButton
              active={activeTab === "edit"}
              onClick={() => setActiveTab("edit")}
              icon={<PencilLine className="h-3.5 w-3.5" />}
              label="Edit"
            />
            <TabButton
              active={activeTab === "tailor"}
              onClick={() => setActiveTab("tailor")}
              icon={<Crosshair className="h-3.5 w-3.5" />}
              label="Tailor JD"
            />
            <TabButton
              active={activeTab === "taste"}
              onClick={() => setActiveTab("taste")}
              icon={<ShieldCheck className="h-3.5 w-3.5" />}
              label="Taste"
              badge={highOrMediumIssues > 0 ? highOrMediumIssues : undefined}
            />
          </nav>

          <div className="min-h-0 flex-1">
            {activeTab === "interview" && (
              <InterviewPanel
                resume={activeResume}
                aiSettings={aiSettings}
                messages={messages}
                setMessages={setMessages}
                prefillPrompt={prefillPrompt}
                onConsumePrefill={() => setPrefillPrompt(null)}
                onApplyPatch={handleApplyPatch}
                onRequireApiKey={() => setSettingsOpen(true)}
              />
            )}
            {activeTab === "edit" && (
              <EditorPanel
                resume={activeResume}
                onChange={commitResume}
                aiSettings={aiSettings}
                onRequireApiKey={() => setSettingsOpen(true)}
                onOpenImport={() => setImportOpen(true)}
              />
            )}
            {activeTab === "tailor" && (
              <TailorPanel
                masterResume={masterResume}
                activeResume={activeResume}
                isOnMaster={isOnMaster}
                aiSettings={aiSettings}
                onApplyPatch={handleApplyPatch}
                onSaveAsVariant={(input) => {
                  const created: ResumeVariant = {
                    id: createId("var"),
                    name: input.name,
                    company: input.company,
                    role: input.role,
                    matchScore: input.matchScore,
                    jobDescription: input.jobDescription,
                    createdAt: new Date().toISOString(),
                    data: input.data,
                  };
                  setVariants((prev) => [created, ...prev]);
                  switchActiveVersion(created.id);
                }}
                onRequireApiKey={() => setSettingsOpen(true)}
              />
            )}
            {activeTab === "taste" && (
              <AuditPanel
                resume={activeResume}
                report={tasteReport}
                aiSettings={aiSettings}
                onSendToInterviewer={(prompt) => {
                  setPrefillPrompt(prompt);
                  setActiveTab("interview");
                }}
                onRequireApiKey={() => setSettingsOpen(true)}
              />
            )}
          </div>
        </aside>

        <main
          ref={stageRef}
          className="print-stage thin-scrollbar relative flex min-h-0 flex-1 flex-col overflow-auto bg-[#eeede8]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(20, 20, 19, 0.08) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          <div className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e0d8]/80 bg-[#eeede8]/90 px-5 py-2 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[#dedcd3] bg-[#faf9f6] p-0.5">
                {(
                  [
                    { id: "craft", label: "Craft" },
                    { id: "minimal", label: "Minimal" },
                    { id: "swiss", label: "Swiss" },
                    { id: "editorial", label: "Editorial" },
                  ] as { id: TemplateId; label: string }[]
                ).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setPreviewMode("visual");
                      setDesign((d) => ({ ...d, template: tpl.id }));
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-medium",
                      previewMode === "visual" && design.template === tpl.id
                        ? "bg-[#141413] text-[#faf9f6]"
                        : "text-[#5c5a54] hover:text-[#141413]"
                    )}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setPreviewMode((m) => (m === "ats" ? "visual" : "ats"))
                }
                className={cn(
                  "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-medium",
                  previewMode === "ats"
                    ? "border-emerald-700 bg-emerald-800 text-white"
                    : "border-[#dedcd3] bg-[#faf9f6] text-[#3a3935] hover:border-[#141413]"
                )}
              >
                <ScanText className="h-3.5 w-3.5" />
                ATS X-Ray
              </button>

              {previewMode === "visual" && (
                <>
                  <div className="inline-flex rounded-lg border border-[#dedcd3] bg-[#faf9f6] p-0.5">
                    {(["compact", "balanced", "airy"] as DensityId[]).map(
                      (density) => (
                        <button
                          key={density}
                          type="button"
                          onClick={() => setDesign((d) => ({ ...d, density }))}
                          className={cn(
                            "pressable cursor-pointer rounded-md px-2 py-1 text-[11px] capitalize",
                            design.density === density
                              ? "bg-white font-medium text-[#141413] shadow-xs"
                              : "text-[#6c6a63] hover:text-[#141413]"
                          )}
                        >
                          {density}
                        </button>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 rounded-lg border border-[#dedcd3] bg-[#faf9f6] px-2 py-1">
                    {(Object.keys(ACCENT_PALETTES) as AccentId[]).map(
                      (accentId) => {
                        const palette = ACCENT_PALETTES[accentId];
                        const active = design.accent === accentId;
                        return (
                          <button
                            key={accentId}
                            type="button"
                            title={palette.label}
                            onClick={() =>
                              setDesign((d) => ({ ...d, accent: accentId }))
                            }
                            className={cn(
                              "pressable h-4 w-4 cursor-pointer rounded-full transition-transform",
                              active &&
                                "ring-2 ring-[#141413] ring-offset-1 ring-offset-[#faf9f6]"
                            )}
                            style={{ backgroundColor: palette.swatch }}
                            aria-label={`Accent color ${palette.label}`}
                          />
                        );
                      }
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDesign((d) => ({ ...d, showSummary: !d.showSummary }))
                }
                className={cn(
                  "pressable cursor-pointer rounded-md border px-2 py-1 text-[11px]",
                  design.showSummary
                    ? "border-[#dcdad2] bg-white text-[#141413]"
                    : "border-transparent bg-transparent text-[#7a7870] hover:bg-black/5"
                )}
              >
                Summary {design.showSummary ? "On" : "Off"}
              </button>

              <select
                value={design.paperSize}
                onChange={(e) =>
                  setDesign((d) => ({
                    ...d,
                    paperSize: e.target.value as PaperSize,
                  }))
                }
                aria-label="Paper size"
                className="cursor-pointer rounded-md border border-[#dedcd3] bg-[#faf9f6] px-2 py-1 font-mono text-[11px] text-[#3a3935] focus:outline-none"
              >
                <option value="letter">Letter</option>
                <option value="a4">A4</option>
              </select>

              <select
                value={zoomMode === "fit" ? "fit" : String(zoomMode)}
                onChange={(e) =>
                  setZoomMode(
                    e.target.value === "fit" ? "fit" : Number(e.target.value)
                  )
                }
                aria-label="Zoom level"
                className="cursor-pointer rounded-md border border-[#dedcd3] bg-[#faf9f6] px-2 py-1 font-mono text-[11px] text-[#3a3935] focus:outline-none"
              >
                <option value="fit">Fit ({Math.round(fitZoom * 100)}%)</option>
                <option value="0.75">75%</option>
                <option value="0.9">90%</option>
                <option value="1">100%</option>
              </select>
            </div>
          </div>

          <div className="flex-1 px-8 py-8">
            <ResumeSheet
              data={activeResume}
              design={design}
              previewMode={previewMode}
              zoom={effectiveZoom}
              onMeasureHeight={handleMeasureHeight}
            />
          </div>
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={aiSettings}
        onSave={setAiSettings}
        hasServerKey={hasServerKey}
      />

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        aiSettings={aiSettings}
        onImported={(parsed) => {
          commitResume(parsed);
          setActiveTab("taste");
        }}
        onRequireApiKey={() => setSettingsOpen(true)}
      />

      <WebPreviewModal
        open={webPreviewOpen}
        onClose={() => setWebPreviewOpen(false)}
        html={standaloneHtml}
        filename={`${slug}.html`}
      />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pressable relative flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-medium",
        active
          ? "bg-white text-[#141413] shadow-xs"
          : "text-[#6c6a63] hover:text-[#141413]"
      )}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && (
        <span className="rounded-full bg-amber-100 px-1.5 font-mono text-[10px] text-amber-900">
          {badge}
        </span>
      )}
    </button>
  );
}
