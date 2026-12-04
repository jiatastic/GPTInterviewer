import { ResumeData, ResumeDesign } from "@/types/resume";

export const DEFAULT_DESIGN: ResumeDesign = {
  template: "minimal",
  density: "balanced",
  accent: "obsidian",
  paperSize: "letter",
  showSummary: true,
};

export interface StarterPreset {
  id: string;
  label: string;
  role: string;
  defaultTemplate: ResumeDesign["template"];
  data: ResumeData;
}

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: "engineer",
    label: "Staff Product Engineer",
    role: "Software & AI Systems",
    defaultTemplate: "minimal",
    data: {
      basics: {
        fullName: "Elena Lin",
        headline: "Staff Product Engineer — Web Systems & Applied AI",
        email: "elena@elenalin.dev",
        phone: "(415) 890-2314",
        location: "San Francisco, CA",
        website: "elenalin.dev",
        linkedin: "linkedin.com/in/elenalin",
        github: "github.com/elenalin",
        summary:
          "Product-minded systems engineer with 7 years building fast developer tools and real-time collaborative editors. Led core rendering and AI workflow architecture from seed to Series C ($42M ARR).",
      },
      experience: [
        {
          id: "exp_linear",
          company: "Meridian Labs",
          role: "Staff Software Engineer, Core Editor",
          location: "San Francisco, CA",
          startDate: "2023",
          endDate: "Present",
          bullets: [
            "Re-architected the client sync engine with IndexedDB and delta snapshots, cutting cold workspace load time from 2.4s to 310ms across 180K weekly active teams.",
            "Built an inline AI diff review workflow with structured tool calls, raising suggestion acceptance from 19% to 54% while cutting median token cost per session by 41%.",
            "Designed and shipped the public TypeScript SDK and webhook pipeline processing 14M events/day at 99.98% delivery SLA; adopted by 620 enterprise accounts.",
            "Mentored 5 senior engineers through architecture RFCs and established a weekly latency budget review that kept p95 interaction time under 50ms.",
          ],
        },
        {
          id: "exp_stripe",
          company: "Verve Payments",
          role: "Senior Frontend Engineer, Checkout",
          location: "New York, NY",
          startDate: "2020",
          endDate: "2023",
          bullets: [
            "Led the one-click checkout redesign across 18 currencies, lifting mobile conversion by 3.8 percentage points (+$29M annualized GMV).",
            "Reduced checkout bundle size from 142KB to 48KB gzipped by replacing legacy state wrappers with zero-dependency primitives and edge-cached localization.",
            "Partnered with fraud engineering to surface step-up verification inline instead of full-page redirects, cutting false-decline abandonment by 27%.",
          ],
        },
        {
          id: "exp_early",
          company: "Fieldnote",
          role: "Founding Engineer",
          location: "New York, NY",
          startDate: "2018",
          endDate: "2020",
          bullets: [
            "Built the v1 web app, Postgres schema, and Stripe billing from scratch as engineer #2; scaled to 1,400 paying research teams prior to acquisition.",
            "Shipped PDF annotation and real-time multiplayer presence using CRDTs, supporting 40 concurrent editors per document with zero merge conflicts.",
          ],
        },
      ],
      projects: [
        {
          id: "proj_gpt",
          name: "OpenDiff",
          subtitle: "Open-source semantic diff viewer for React",
          date: "2025",
          url: "github.com/elenalin/opendiff",
          bullets: [
            "Wrote a 6KB zero-dependency syntax diff renderer with virtualized scrolling; 3.4K GitHub stars and 90K monthly npm downloads.",
          ],
        },
      ],
      education: [
        {
          id: "edu_1",
          school: "University of Waterloo",
          degree: "B.S. in Computer Science",
          location: "Waterloo, ON",
          startDate: "2014",
          endDate: "2018",
          details: "Dean's Honors List; Systems Programming & Human-Computer Interaction",
        },
      ],
      skills: [
        {
          id: "sk_1",
          category: "Languages",
          items: ["TypeScript", "Python", "SQL", "Rust", "HTML/CSS"],
        },
        {
          id: "sk_2",
          category: "Systems & Web",
          items: ["Next.js", "React", "PostgreSQL", "Redis", "WebSockets", "CRDTs", "Cloudflare Workers"],
        },
        {
          id: "sk_3",
          category: "Applied AI",
          items: ["Structured Outputs", "Eval Harnesses", "Prompt Caching", "Retrieval Pipelines"],
        },
      ],
    },
  },
  {
    id: "designer",
    label: "Staff Product Designer",
    role: "Design Systems & Craft",
    defaultTemplate: "editorial",
    data: {
      basics: {
        fullName: "Marcus Vance",
        headline: "Staff Product Designer — Interfaces & Editorial Systems",
        email: "marcus@vance.design",
        phone: "(646) 512-9081",
        location: "Brooklyn, NY",
        website: "vance.design",
        linkedin: "linkedin.com/in/marcusvance",
        github: "github.com/mvance",
        summary:
          "Designer who ships production CSS and React. Focused on dense productivity tools, typographic clarity, and calm interfaces that respect attention.",
      },
      experience: [
        {
          id: "exp_d1",
          company: "Kestrel",
          role: "Staff Product Designer",
          location: "New York, NY",
          startDate: "2022",
          endDate: "Present",
          bullets: [
            "Owned end-to-end interaction design for Kestrel's command palette and keyboard navigation system, doubling daily power-user retention from 31% to 63%.",
            "Created the multi-surface design system (48 accessible React primitives + Figma tokens) adopted across 4 product squads, cutting UI QA regressions by 58%.",
            "Redesigned onboarding around a live interactive canvas instead of a 6-step form, increasing day-1 activation from 44% to 71%.",
          ],
        },
        {
          id: "exp_d2",
          company: "Monolith Press",
          role: "Senior Product Designer",
          location: "New York, NY",
          startDate: "2019",
          endDate: "2022",
          bullets: [
            "Designed the long-form web reader and print-to-PDF export engine used by 240 independent publications and 1.1M monthly readers.",
            "Built custom variable font pairing presets and grid constraints that reduced author formatting support tickets by 64%.",
          ],
        },
      ],
      projects: [
        {
          id: "proj_d1",
          name: "TypeScale Studio",
          subtitle: "Optical typography calculator for web interfaces",
          date: "2024",
          url: "typescale.vance.design",
          bullets: [
            "Featured on Product Hunt (#2 of the Day); used by 38K designers to generate fluid clamp() scales with balanced line-heights.",
          ],
        },
      ],
      education: [
        {
          id: "edu_d1",
          school: "Rhode Island School of Design",
          degree: "B.F.A. in Graphic Design",
          location: "Providence, RI",
          startDate: "2015",
          endDate: "2019",
          details: "Concentration in Editorial Typography & Interactive Systems",
        },
      ],
      skills: [
        {
          id: "sk_d1",
          category: "Design",
          items: ["Interaction Design", "Design Systems", "Typography", "Prototyping", "Figma"],
        },
        {
          id: "sk_d2",
          category: "Code",
          items: ["React", "TypeScript", "Tailwind CSS", "CSS Grid", "Framer Motion"],
        },
      ],
    },
  },
  {
    id: "quant",
    label: "ML Systems Engineer",
    role: "High-Density Swiss Single-Page",
    defaultTemplate: "swiss",
    data: {
      basics: {
        fullName: "Daniel Park",
        headline: "Machine Learning Systems Engineer",
        email: "dpark@stanfordalumni.org",
        phone: "(650) 442-1198",
        location: "Palo Alto, CA",
        website: "dpark.io",
        linkedin: "linkedin.com/in/dpark-ml",
        github: "github.com/dpark-sys",
        summary: "",
      },
      experience: [
        {
          id: "exp_q1",
          company: "Helios Compute",
          role: "Senior ML Systems Engineer",
          location: "Palo Alto, CA",
          startDate: "Jan 2023",
          endDate: "Present",
          bullets: [
            "Implemented continuous batching and paged KV-cache eviction in C++/CUDA for 70B models, increasing cluster throughput by 2.6x and saving $1.8M/yr in GPU spend.",
            "Built speculative decoding router serving 450M tokens/day at 28ms p50 time-to-first-token (down from 112ms).",
            "Authored deterministic evaluation harness comparing 14 quantized checkpoints across 8K production traces, catching 3 silent regression classes pre-deploy.",
          ],
        },
        {
          id: "exp_q2",
          company: "Apex Quantitative",
          role: "Software Engineer, Low-Latency Infrastructure",
          location: "Chicago, IL",
          startDate: "Jun 2020",
          endDate: "Dec 2022",
          bullets: [
            "Reduced tick-to-trade wire latency from 18us to 6.4us via lock-free ring buffers and kernel-bypass networking in C++20.",
            "Automated daily backtest reconciliation across 120TB of historical order-book snapshots, shrinking pipeline runtime from 4.5 hours to 38 minutes.",
          ],
        },
      ],
      projects: [
        {
          id: "proj_q1",
          name: "tiny-kv",
          subtitle: "Minimalist paged attention kernel in Triton",
          date: "2024",
          url: "github.com/dpark-sys/tiny-kv",
          bullets: [
            "Achieved 91% of FlashAttention-2 memory bandwidth in 320 lines of readable Triton; cited in 2 university systems courses.",
          ],
        },
      ],
      education: [
        {
          id: "edu_q1",
          school: "Stanford University",
          degree: "M.S. in Computer Science (Systems)",
          location: "Stanford, CA",
          startDate: "2018",
          endDate: "2020",
          details: "GPA 3.94/4.0; Coursework: Distributed Systems, Parallel Computing, Compilers",
        },
      ],
      skills: [
        {
          id: "sk_q1",
          category: "Core",
          items: ["C++20", "Python", "CUDA", "Triton", "PyTorch", "Rust"],
        },
        {
          id: "sk_q2",
          category: "Infrastructure",
          items: ["Kubernetes", "Ray", "NCCL", "Linux Perf", "Prometheus", "gRPC"],
        },
      ],
    },
  },
];

export function createEmptyResume(): ResumeData {
  return {
    basics: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      summary: "",
    },
    experience: [
      {
        id: "exp_blank_1",
        company: "",
        role: "",
        location: "",
        startDate: "",
        endDate: "",
        bullets: [""],
      },
    ],
    projects: [],
    education: [
      {
        id: "edu_blank_1",
        school: "",
        degree: "",
        location: "",
        startDate: "",
        endDate: "",
        details: "",
      },
    ],
    skills: [
      {
        id: "sk_blank_1",
        category: "Core",
        items: [],
      },
    ],
  };
}
