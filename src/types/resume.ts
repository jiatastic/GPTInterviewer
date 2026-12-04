export type TemplateId = "craft" | "minimal" | "swiss" | "editorial";

export type DensityId = "compact" | "balanced" | "airy";

export type AccentId = "cobalt" | "obsidian" | "slate" | "forest" | "burgundy";

export type PaperSize = "letter" | "a4";

export type PreviewMode = "visual" | "ats";

export interface ResumeBasics {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  companyNote?: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  url?: string;
  stack?: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  date: string;
  url: string;
  stack?: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  url?: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ResumeData {
  basics: ResumeBasics;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: SkillGroup[];
}

export interface ResumeVariant {
  id: string;
  name: string;
  company?: string;
  role?: string;
  matchScore?: number;
  jobDescription?: string;
  createdAt: string;
  data: ResumeData;
}

export interface ResumeDesign {
  template: TemplateId;
  density: DensityId;
  accent: AccentId;
  paperSize: PaperSize;
  showSummary: boolean;
}

export interface AiSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export type ResumePatch =
  | {
      id: string;
      type: "replace_bullet";
      section: "experience" | "projects";
      itemId: string;
      bulletIndex: number;
      before: string;
      after: string;
      reason: string;
    }
  | {
      id: string;
      type: "add_bullet";
      section: "experience" | "projects";
      itemId: string;
      after: string;
      reason: string;
    }
  | {
      id: string;
      type: "update_summary";
      before: string;
      after: string;
      reason: string;
    }
  | {
      id: string;
      type: "add_experience";
      item: Omit<ExperienceItem, "id">;
      reason: string;
    }
  | {
      id: string;
      type: "add_project";
      item: Omit<ProjectItem, "id">;
      reason: string;
    };

export interface InterviewMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  followUpHint?: string;
  patches?: ResumePatch[];
  appliedPatchIds?: string[];
}

export interface TasteIssue {
  id: string;
  severity: "high" | "medium" | "low";
  category: "cliche" | "metrics" | "opener" | "length" | "structure";
  location: string;
  message: string;
  excerpt?: string;
  target?: {
    section: "experience" | "projects";
    itemId: string;
    bulletIndex: number;
  };
}

export interface TasteReport {
  score: number;
  metricsRatio: number;
  totalBullets: number;
  clicheCount: number;
  issues: TasteIssue[];
}

export interface JdTailorResult {
  matchScore: number;
  verdict: string;
  suggestedCompany?: string;
  suggestedRole?: string;
  missingKeywords: string[];
  cutSuggestions: string[];
  patches: ResumePatch[];
}

export interface RecruiterReview {
  sixSecondVerdict: string;
  strongestSignal: string;
  biggestRedFlag: string;
  seniorityRead: string;
  topFixes: {
    title: string;
    detail: string;
  }[];
}
