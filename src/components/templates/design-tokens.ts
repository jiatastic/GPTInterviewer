import { AccentId, DensityId, PaperSize } from "@/types/resume";

export interface AccentPalette {
  id: AccentId;
  label: string;
  swatch: string;
  ink: string;
  accent: string;
  muted: string;
  rule: string;
}

export const ACCENT_PALETTES: Record<AccentId, AccentPalette> = {
  cobalt: {
    id: "cobalt",
    label: "Klein Cobalt",
    swatch: "#1d4ed8",
    ink: "#111318",
    accent: "#1d4ed8",
    muted: "#575b66",
    rule: "#e3e1d8",
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    swatch: "#141413",
    ink: "#141413",
    accent: "#141413",
    muted: "#57554f",
    rule: "#e5e3dc",
  },
  slate: {
    id: "slate",
    label: "Deep Slate",
    swatch: "#1e3a5f",
    ink: "#111827",
    accent: "#1e3a5f",
    muted: "#4b5563",
    rule: "#dde3ea",
  },
  forest: {
    id: "forest",
    label: "Botanical",
    swatch: "#1f4736",
    ink: "#131916",
    accent: "#1f4736",
    muted: "#4f5b54",
    rule: "#dce3de",
  },
  burgundy: {
    id: "burgundy",
    label: "Oxblood",
    swatch: "#6b2334",
    ink: "#191415",
    accent: "#6b2334",
    muted: "#5d5053",
    rule: "#e6dde0",
  },
};

export interface DensityTokens {
  pagePaddingX: string;
  pagePaddingY: string;
  sectionGap: string;
  itemGap: string;
  bulletGap: string;
  bodySize: string;
  bodyLeading: string;
  metaSize: string;
}

export const DENSITY_TOKENS: Record<DensityId, DensityTokens> = {
  compact: {
    pagePaddingX: "42px",
    pagePaddingY: "34px",
    sectionGap: "14px",
    itemGap: "14px",
    bulletGap: "3px",
    bodySize: "12px",
    bodyLeading: "1.46",
    metaSize: "11px",
  },
  balanced: {
    pagePaddingX: "52px",
    pagePaddingY: "44px",
    sectionGap: "20px",
    itemGap: "20px",
    bulletGap: "5px",
    bodySize: "12.5px",
    bodyLeading: "1.52",
    metaSize: "11.5px",
  },
  airy: {
    pagePaddingX: "58px",
    pagePaddingY: "52px",
    sectionGap: "26px",
    itemGap: "24px",
    bulletGap: "7px",
    bodySize: "13px",
    bodyLeading: "1.58",
    metaSize: "12px",
  },
};

export const PAPER_DIMENSIONS: Record<
  PaperSize,
  { widthPx: number; heightPx: number; label: string; cssSize: string }
> = {
  letter: {
    widthPx: 816,
    heightPx: 1056,
    label: "US Letter",
    cssSize: "8.5in 11in",
  },
  a4: {
    widthPx: 794,
    heightPx: 1123,
    label: "A4",
    cssSize: "210mm 297mm",
  },
};
