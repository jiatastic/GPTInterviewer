"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  FileCode2,
  FileJson,
  FileText,
  FileUp,
  Globe,
  KeyRound,
  Plus,
  Printer,
  Redo2,
  ScanText,
  SlidersHorizontal,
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
import { BrandMark } from "@/components/brand-mark";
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

const VALID_TEMPLATES: TemplateId[] = ["craft", "minimal", "swiss", "editorial"];

export function ResumeStudio() {
  const searchParams = useSearchParams();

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
  const [stylePopoverOpen, setStylePopoverOpen] = useState(false);
  const [startersOpen, setStartersOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"work" | "preview">("work");
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const [zoomMode, setZoomMode] = useState<"fit" | number>("fit");
  const [fitZoom, setFitZoom] = useState(0.84);
  const [measuredHeight, setMeasuredHeight] = useState<{
    height: number;
    pageHeight: number;
  }>({ height: 900, pageHeight: 1056 });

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

    const tplParam = searchParams.get("template") as TemplateId | null;
    if (tplParam && VALID_TEMPLATES.includes(tplParam)) {
      setDesign((d) => ({
        ...d,
        template: tplParam,
        accent: tplParam === "craft" ? "cobalt" : d.accent,
      }));
    }
    if (searchParams.get("import") === "1") {
      setImportOpen(true);
    }
    if (searchParams.get("mode") === "ats") {
      setPreviewMode("ats");
    }

    setHydrated(true);

    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data) => {
        if (data?.hasServerKey) setHasServerKey(true);
      })
      .catch(() => {});
  }, [searchParams]);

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
      const available = el.clientWidth - 72;
      const computed = Math.max(0.48, Math.min(1.0, available / dims.widthPx));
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

      if (
        !isEditingText &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "z"
      ) {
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
      showToast("Applied patch to resume");
    },
    [setActiveResumeData, showToast]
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
    showToast(`Forked "${label}" from Master`);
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

  const overflowPx = Math.max(
    0,
    measuredHeight.height - measuredHeight.pageHeight
  );
  const fillPercent = Math.round(
    (measuredHeight.height / measuredHeight.pageHeight) * 100
  );
  const effectiveZoom = zoomMode === "fit" ? fitZoom : zoomMode;
  const aiReady = Boolean(aiSettings.apiKey.trim()) || hasServerKey;

  return (
    <div className="flex h-screen overflow-hidden bg-[#fdfdfb] text-[#111318]">
      <style>{`@media print { @page { size: ${PAPER_DIMENSIONS[design.paperSize].cssSize}; margin: 0; } }`}</style>

      <aside className="no-print hidden h-full w-[196px] shrink-0 flex-col justify-between border-r border-[#e3e1d8] bg-[#fdfdfb] px-4 py-5 md:flex">
        <div className="thin-scrollbar space-y-6 overflow-y-auto pr-0.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#000000]"
          >
            <BrandMark size={22} />
            <span className="font-display text-[14px] font-semibold tracking-[-0.02em]">
              GPTInterviewer
            </span>
          </Link>

          <nav className="space-y-5">
            <div className="space-y-0.5">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#78736f]">
                Studio
              </div>
              {(
                [
                  { id: "interview", label: "Interview" },
                  { id: "edit", label: "Editor" },
                  { id: "tailor", label: "Tailor JD" },
                  {
                    id: "taste",
                    label: "Taste Lint",
                    badge:
                      highOrMediumIssues > 0
                        ? String(highOrMediumIssues)
                        : undefined,
                  },
                ] as { id: StudioTab; label: string; badge?: string }[]
              ).map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[6px] py-1.5 text-left text-[13.5px] transition-colors",
                      isActive
                        ? "font-medium text-[#000000]"
                        : "text-[#615d59] hover:text-[#000000]"
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {item.label}
                      {item.badge && (
                        <span className="rounded-[6px] bg-[#f6f5f4] px-1.5 py-0.5 font-mono text-[10px] text-[#494744]">
                          {item.badge}
                        </span>
                      )}
                    </span>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#1d4ed8]"
                        aria-hidden
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-0.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#78736f]">
                  Vault
                </span>
                <button
                  type="button"
                  onClick={createManualVariant}
                  title="Fork variant from Master"
                  className="cursor-pointer rounded p-0.5 text-[#78736f] hover:bg-[#f6f5f4] hover:text-[#000000]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => switchActiveVersion("master")}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between py-1.5 text-left text-[13.5px]",
                  isOnMaster
                    ? "font-medium text-[#000000]"
                    : "text-[#615d59] hover:text-[#000000]"
                )}
              >
                <span className="truncate">Master Resume</span>
                {isOnMaster && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1d4ed8]" />
                )}
              </button>

              {variants.map((v) => {
                const selected = activeId === v.id;
                return (
                  <div
                    key={v.id}
                    className="group flex items-center justify-between gap-1 py-1"
                  >
                    <button
                      type="button"
                      onClick={() => switchActiveVersion(v.id)}
                      className={cn(
                        "min-w-0 flex-1 cursor-pointer truncate text-left text-[13px]",
                        selected
                          ? "font-medium text-[#000000]"
                          : "text-[#615d59] hover:text-[#000000]"
                      )}
                    >
                      {v.name}
                    </button>
                    {selected ? (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1d4ed8]" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => deleteVariant(v.id)}
                        title="Delete variant"
                        className="cursor-pointer text-[#a39e98] opacity-0 group-hover:opacity-100 hover:text-[#e32d14]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-0.5">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#78736f]">
                Tools
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="flex w-full cursor-pointer items-center gap-2 py-1.5 text-left text-[13.5px] text-[#615d59] hover:text-[#000000]"
              >
                <FileUp className="h-3.5 w-3.5 text-[#78736f]" />
                Import PDF
              </button>
              <button
                type="button"
                onClick={() => setWebPreviewOpen(true)}
                className="flex w-full cursor-pointer items-center gap-2 py-1.5 text-left text-[13.5px] text-[#615d59] hover:text-[#000000]"
              >
                <Globe className="h-3.5 w-3.5 text-[#78736f]" />
                Web Page (.html)
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStartersOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between py-1.5 text-left text-[13.5px] text-[#615d59] hover:text-[#000000]"
                >
                  <span>Starters</span>
                  <ChevronDown className="h-3 w-3 text-[#78736f]" />
                </button>
                {startersOpen && (
                  <div className="mt-1 space-y-0.5 rounded-[10px] border border-[#dfdcd9] bg-[#f9f9f8] p-1">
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
                          setStartersOpen(false);
                        }}
                        className="block w-full cursor-pointer rounded-[6px] px-2 py-1.5 text-left text-[12px] text-[#191918] hover:bg-[#f6f5f4]"
                      >
                        {preset.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        commitResume(createEmptyResume());
                        setStartersOpen(false);
                      }}
                      className="block w-full cursor-pointer rounded-[6px] px-2 py-1.5 text-left text-[12px] text-[#615d59] hover:bg-[#f6f5f4]"
                    >
                      Blank canvas
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="flex w-full cursor-pointer items-center justify-between py-1.5 text-left text-[13.5px] text-[#615d59] hover:text-[#000000]"
              >
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="h-3.5 w-3.5 text-[#78736f]" />
                  AI Model
                </span>
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    aiReady ? "bg-[#14832b]" : "bg-[#dd5b00]"
                  )}
                />
              </button>
            </div>
          </nav>
        </div>

        <div className="pt-4">
          <button
            type="button"
            onClick={triggerPrintPdf}
            className="pressable flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#1d4ed8] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1e40af]"
          >
            <Printer className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </div>
      </aside>

      <section
        className={cn(
          "no-print h-full w-full shrink-0 flex-col border-r border-[#dfdcd9]/70 bg-white md:w-[390px] xl:w-[420px]",
          mobilePane === "work" ? "flex" : "hidden lg:flex"
        )}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#dfdcd9]/70 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Link href="/" className="md:hidden">
              <BrandMark size={18} />
            </Link>
            <span className="truncate text-[13.5px] font-medium text-[#191918]">
              {activeVariant ? activeVariant.name : "Master Resume"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#78736f]">
              · {activeTab}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobilePane("preview")}
              className="pressable cursor-pointer rounded-[8px] bg-[#000000] px-2.5 py-1 text-[11px] font-medium text-white lg:hidden"
            >
              Preview
            </button>
            <button
              type="button"
              disabled={past.length === 0}
              onClick={handleUndo}
              title="Undo (⌘Z)"
              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-black/45 hover:bg-black/5 hover:text-[#141414] disabled:cursor-not-allowed disabled:opacity-25"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              title="Redo (⌘⇧Z)"
              className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-black/45 hover:bg-black/5 hover:text-[#141414] disabled:cursor-not-allowed disabled:opacity-25"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 border-b border-black/[0.06] bg-[#fafafa] p-1 md:hidden">
          {(["interview", "edit", "tailor", "taste"] as StudioTab[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "rounded-md py-1 text-[11.5px] font-medium capitalize",
                  activeTab === tab
                    ? "bg-white text-[#141414] shadow-xs"
                    : "text-black/45"
                )}
              >
                {tab}
              </button>
            )
          )}
        </div>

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
                showToast(`Forked JD Variant "${created.name}"`);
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
      </section>

      <main
        ref={stageRef}
        className={cn(
          "print-stage thin-scrollbar relative min-h-0 flex-1 flex-col overflow-auto bg-[#f4f3ee]",
          mobilePane === "preview" ? "flex" : "hidden lg:flex"
        )}
      >
        <div className="no-print sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between border-b border-[#e3e1d8] bg-[#f4f3ee]/90 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobilePane("work")}
              className="pressable cursor-pointer rounded-[8px] border border-[#dfdcd9] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#191918] lg:hidden"
            >
              ← Edit
            </button>
            <div className="inline-flex rounded-[8px] border border-[#dfdcd9]/80 bg-white p-0.5">
              {(
                [
                  { id: "craft", label: "Craft" },
                  { id: "minimal", label: "Minimal" },
                  { id: "swiss", label: "Swiss" },
                  { id: "editorial", label: "Editorial" },
                ] as { id: TemplateId; label: string }[]
              ).map((tpl) => {
                const active =
                  previewMode === "visual" && design.template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setPreviewMode("visual");
                      setDesign((d) => ({ ...d, template: tpl.id }));
                    }}
                    className={cn(
                      "pressable cursor-pointer rounded-[6px] px-3 py-1 text-[12px] font-medium",
                      active
                        ? "bg-[#000000] text-white"
                        : "text-[#615d59] hover:text-[#000000]"
                    )}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setPreviewMode((m) => (m === "ats" ? "visual" : "ats"))
              }
              className={cn(
                "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1 text-[12px] font-medium",
                previewMode === "ats"
                  ? "border-[#1d4ed8] bg-[#1d4ed8] text-white"
                  : "border-[#dfdcd9] bg-white text-[#494744] hover:text-[#000000]"
              )}
            >
              <ScanText className="h-3.5 w-3.5" />
              ATS X-Ray
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setStylePopoverOpen((o) => !o);
                  setExportMenuOpen(false);
                }}
                className={cn(
                  "pressable inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1 text-[12px] font-medium",
                  stylePopoverOpen
                    ? "border-[#191918] bg-white text-[#000000]"
                    : "border-[#dfdcd9] bg-white text-[#494744] hover:text-[#000000]"
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Style
              </button>

              {stylePopoverOpen && (
                <div className="absolute top-full left-0 z-30 mt-2 w-64 space-y-4 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.2)]">
                  <div>
                    <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-black/40">
                      Density
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#f5f5f5] p-0.5">
                      {(["compact", "balanced", "airy"] as DensityId[]).map(
                        (density) => (
                          <button
                            key={density}
                            type="button"
                            onClick={() =>
                              setDesign((d) => ({ ...d, density }))
                            }
                            className={cn(
                              "pressable cursor-pointer rounded-md py-1 text-[11px] capitalize",
                              design.density === density
                                ? "bg-white font-medium text-[#141414] shadow-xs"
                                : "text-black/50 hover:text-[#141414]"
                            )}
                          >
                            {density}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-black/40">
                      Link & Accent Ink
                    </div>
                    <div className="flex items-center gap-2">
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
                                "pressable h-5 w-5 cursor-pointer rounded-full",
                                active &&
                                  "ring-2 ring-[#141414] ring-offset-2 ring-offset-white"
                              )}
                              style={{ backgroundColor: palette.swatch }}
                            />
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-black/40">
                        Paper
                      </div>
                      <select
                        value={design.paperSize}
                        onChange={(e) =>
                          setDesign((d) => ({
                            ...d,
                            paperSize: e.target.value as PaperSize,
                          }))
                        }
                        className="w-full cursor-pointer rounded-lg border border-black/[0.08] bg-[#fafafa] px-2 py-1 font-mono text-[11px]"
                      >
                        <option value="letter">US Letter</option>
                        <option value="a4">A4</option>
                      </select>
                    </div>
                    <div>
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-black/40">
                        Zoom
                      </div>
                      <select
                        value={zoomMode === "fit" ? "fit" : String(zoomMode)}
                        onChange={(e) =>
                          setZoomMode(
                            e.target.value === "fit"
                              ? "fit"
                              : Number(e.target.value)
                          )
                        }
                        className="w-full cursor-pointer rounded-lg border border-black/[0.08] bg-[#fafafa] px-2 py-1 font-mono text-[11px]"
                      >
                        <option value="fit">
                          Fit ({Math.round(fitZoom * 100)}%)
                        </option>
                        <option value="0.75">75%</option>
                        <option value="0.9">90%</option>
                        <option value="1">100%</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between border-t border-black/[0.06] pt-3 text-[12px] text-[#141414]">
                    <span>Show Summary</span>
                    <input
                      type="checkbox"
                      checked={design.showSummary}
                      onChange={(e) =>
                        setDesign((d) => ({
                          ...d,
                          showSummary: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-[#141414]"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
              <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-mono text-[10.5px] tabular-nums",
                overflowPx > 6
                  ? "border-[#ffd786] bg-[#fff5e0] text-[#704b00]"
                  : "border-[#dfdcd9] bg-white text-[#615d59]"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  overflowPx > 6 ? "bg-[#dd5b00]" : "bg-[#14832b]"
                )}
              />
              {overflowPx > 6 ? (
                <>
                  <span>+{overflowPx}px overflow</span>
                  {design.density !== "compact" && (
                    <button
                      type="button"
                      onClick={() =>
                        setDesign((d) => ({ ...d, density: "compact" }))
                      }
                      className="ml-0.5 cursor-pointer underline"
                    >
                      Fit
                    </button>
                  )}
                </>
              ) : (
                <span>1 page · {Math.min(fillPercent, 100)}%</span>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setExportMenuOpen((o) => !o);
                  setStylePopoverOpen(false);
                }}
                className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dfdcd9] bg-white px-3 py-1 text-[12px] font-medium text-[#191918] hover:border-[#a39e98]"
              >
                <Download className="h-3.5 w-3.5" />
                Export
                <ChevronDown className="h-3 w-3 text-[#78736f]" />
              </button>

              {exportMenuOpen && (
                <div className="absolute top-full right-0 z-30 mt-2 w-56 rounded-2xl border border-black/[0.08] bg-white p-1.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.2)]">
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      triggerPrintPdf();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] font-medium text-[#141414] hover:bg-[#f5f5f5]"
                  >
                    <FileText className="h-3.5 w-3.5 text-black/50" />
                    Vector PDF ({slug}.pdf)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      setWebPreviewOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] text-[#141414] hover:bg-[#f5f5f5]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#0b74de]" />
                    Web Resume (.html)
                  </button>
                  <div className="my-1 h-px bg-black/[0.06]" />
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
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] text-black/65 hover:bg-[#f5f5f5]"
                  >
                    <FileCode2 className="h-3.5 w-3.5 text-black/40" />
                    Markdown (.md)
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
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] text-black/65 hover:bg-[#f5f5f5]"
                  >
                    <FileJson className="h-3.5 w-3.5 text-black/40" />
                    Backup JSON (.json)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 px-9 py-9">
          <ResumeSheet
            data={activeResume}
            design={design}
            previewMode={previewMode}
            zoom={effectiveZoom}
            onMeasureHeight={handleMeasureHeight}
          />
        </div>
      </main>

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

      {toast && (
        <div className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-[8px] bg-[#191918] px-4 py-2 text-[12.5px] font-medium text-white shadow-lg">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1aae39]" />
          {toast}
        </div>
      )}
    </div>
  );
}
