import { AccentId, ResumeData, ResumeDesign, TemplateId } from "@/types/resume";

export const DEFAULT_DESIGN: ResumeDesign = {
  template: "craft",
  density: "balanced",
  accent: "cobalt",
  paperSize: "letter",
  showSummary: false,
};

export interface StarterPreset {
  id: string;
  label: string;
  role: string;
  defaultTemplate: TemplateId;
  defaultAccent: AccentId;
  defaultShowSummary: boolean;
  data: ResumeData;
}

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: "builder",
    label: "Senior Product Engineer",
    role: "Craft · Silicon Valley Builder Taste",
    defaultTemplate: "craft",
    defaultAccent: "cobalt",
    defaultShowSummary: false,
    data: {
      basics: {
        fullName: "Elena Lin",
        headline: "Staff Software Engineer — Product Systems & Applied AI",
        email: "elena@elenalin.dev",
        phone: "+1 (415) 890-2314",
        location: "San Francisco, CA",
        website: "elenalin.dev",
        linkedin: "linkedin.com/in/elenalin",
        github: "github.com/elenalin",
        summary:
          "Product-minded systems engineer with 7 years building fast developer tools and collaborative editors from seed to Series C ($42M ARR).",
      },
      experience: [
        {
          id: "exp_linear",
          company: "Meridian Labs",
          role: "Staff Software Engineer",
          location: "San Francisco, CA",
          startDate: "Nov 2022",
          endDate: "Present",
          url: "meridianlabs.dev",
          stack: "TypeScript(React)/Next.js/PostgreSQL/Redis/AWS",
          bullets: [
            "Re-architected the client sync engine with IndexedDB and delta snapshots, cutting cold workspace load time from 2.4s to 310ms across 180K weekly active teams.",
            "Built an inline AI diff review workflow with structured tool calls, raising suggestion acceptance from 19% to 54% while cutting median token cost per session by 41%.",
            "Shipped the public TypeScript SDK and webhook pipeline processing 14M events/day at 99.98% delivery SLA, adopted by 620 enterprise accounts.",
          ],
        },
        {
          id: "exp_stripe",
          company: "Verve Payments",
          role: "Senior Software Engineer",
          location: "New York, NY / San Francisco, CA",
          startDate: "Sep 2020",
          endDate: "Oct 2022",
          url: "vervepay.com",
          stack: "Go/TypeScript(React)/PostgreSQL/NodeJS/AWS",
          bullets: [
            "Led the one-click checkout redesign across 18 currencies, lifting mobile conversion by 3.8 percentage points (+$29M annualized GMV).",
            "Cut checkout bundle size from 142KB to 48KB gzipped and reduced shipping and tax calculation latency by 86%.",
            "Scaled the Merchant Experience engineering squad from 2 to 9 engineers and owned architecture RFC reviews.",
          ],
        },
        {
          id: "exp_early",
          company: "Fieldnote",
          companyNote: "Acquired by Notion on Mar 2020",
          role: "Founding Engineer",
          location: "Toronto, ON",
          startDate: "Aug 2018",
          endDate: "Aug 2020",
          url: "fieldnote.app",
          stack: "TypeScript(React)/NodeJS/CRDTs/PostgreSQL/AWS",
          bullets: [
            "Built the v1 web app, Postgres schema, and Stripe billing from scratch as engineer #2, scaling to 1,400 paying research teams prior to acquisition.",
            "Shipped real-time multiplayer PDF annotation using CRDTs, supporting 40 concurrent editors per document with zero merge conflicts.",
          ],
        },
      ],
      projects: [
        {
          id: "proj_gpt",
          name: "OpenDiff",
          subtitle: "Semantic diff viewer for React",
          date: "2025",
          url: "github.com/elenalin/opendiff",
          stack: "TypeScript/React/CSS",
          bullets: [
            "Wrote a 6KB zero-dependency syntax diff renderer with virtualized scrolling; 3.4K GitHub stars and 90K monthly npm downloads.",
          ],
        },
      ],
      education: [
        {
          id: "edu_1",
          school: "University of Waterloo",
          url: "uwaterloo.ca",
          degree: "B.S., Computer Science",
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
          items: ["TypeScript", "Go", "Python", "SQL", "Rust"],
        },
        {
          id: "sk_2",
          category: "Systems & Web",
          items: ["Next.js", "React", "PostgreSQL", "Redis", "CRDTs", "AWS"],
        },
      ],
    },
  },
  {
    id: "designer",
    label: "Staff Product Designer",
    role: "Editorial · Monograph & Design Systems",
    defaultTemplate: "editorial",
    defaultAccent: "obsidian",
    defaultShowSummary: true,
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
          stack: "Figma/React/TypeScript/Tailwind CSS/Radix",
          bullets: [
            "Owned end-to-end interaction design for Kestrel's command palette and keyboard navigation, doubling daily power-user retention from 31% to 63%.",
            "Created the multi-surface design system (48 accessible React primitives + Figma tokens) across 4 squads, cutting UI QA regressions by 58%.",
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
          stack: "Figma/CSS Grid/Variable Fonts/Next.js",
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
          stack: "Next.js/TypeScript/CSS",
          bullets: [
            "Featured on Product Hunt (#2 of the Day); used by 38K designers to generate fluid clamp() scales with balanced line-heights.",
          ],
        },
      ],
      education: [
        {
          id: "edu_d1",
          school: "Rhode Island School of Design",
          url: "risd.edu",
          degree: "B.F.A., Graphic Design",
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
    role: "Swiss · High-Density Single-Page",
    defaultTemplate: "swiss",
    defaultAccent: "obsidian",
    defaultShowSummary: false,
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
          stack: "C++20/CUDA/Triton/PyTorch/Ray/Kubernetes",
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
          stack: "C++20/Linux Perf/DPDK/Python/gRPC",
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
          stack: "Triton/Python/CUDA",
          bullets: [
            "Achieved 91% of FlashAttention-2 memory bandwidth in 320 lines of readable Triton; cited in 2 university systems courses.",
          ],
        },
      ],
      education: [
        {
          id: "edu_q1",
          school: "Stanford University",
          url: "stanford.edu",
          degree: "M.S., Computer Science (Systems)",
          location: "Stanford, CA",
          startDate: "2018",
          endDate: "2020",
          details: "GPA 3.94/4.0; Distributed Systems, Parallel Computing, Compilers",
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
  {
    id: "pm",
    label: "Founding Product Lead",
    role: "Minimal · Zero-to-One Growth",
    defaultTemplate: "minimal",
    defaultAccent: "slate",
    defaultShowSummary: true,
    data: {
      basics: {
        fullName: "Claire Sato",
        headline: "Head of Product — Developer & AI Infrastructure",
        email: "claire@clairesato.co",
        phone: "(415) 603-8820",
        location: "San Francisco, CA",
        website: "clairesato.co",
        linkedin: "linkedin.com/in/clairesato",
        github: "github.com/clairesato",
        summary:
          "Former engineer turned product lead. Scaled self-serve developer tools from first 10 design partners to $18M ARR and 42% net dollar expansion.",
      },
      experience: [
        {
          id: "exp_pm1",
          company: "Northstar Cloud",
          role: "Head of Product",
          location: "San Francisco, CA",
          startDate: "2022",
          endDate: "Present",
          url: "northstar.dev",
          stack: "PLG/Usage-Based Pricing/Enterprise Security/SQL",
          bullets: [
            "Grew self-serve ARR from $2.1M to $18.4M in 26 months by replacing sales-gated trials with a 3-minute CLI onboarding flow (4.2x activation lift).",
            "Launched usage-based team tiers and SOC2 enterprise controls, lifting average contract value from $6K to $44K across 190 mid-market teams.",
            "Hired and managed 3 PMs and 2 product designers; instituted weekly customer-call synthesis that cut roadmap churn by half.",
          ],
        },
        {
          id: "exp_pm2",
          company: "Relay API",
          companyNote: "Acquired by Cloudflare in 2022",
          role: "Senior Product Manager",
          location: "New York, NY",
          startDate: "2019",
          endDate: "2022",
          url: "relayapi.io",
          stack: "Webhooks/SDKs/Billing/Analytics",
          bullets: [
            "Owned the developer dashboard, webhook debugger, and Stripe billing integration serving 65K monthly active engineers.",
            "Shipped replayable event logs that cut support ticket volume by 39% and became the #1 cited upgrade driver in enterprise win/loss interviews.",
          ],
        },
      ],
      projects: [
        {
          id: "proj_pm1",
          name: "Pricing Teardowns",
          subtitle: "Monthly essays on developer tool monetization",
          date: "2024",
          url: "clairesato.co/writing",
          bullets: [
            "Read by 28K founders and PMs; cited in a16z and Bessemer developer-tools benchmarks.",
          ],
        },
      ],
      education: [
        {
          id: "edu_pm1",
          school: "UC Berkeley",
          url: "berkeley.edu",
          degree: "B.S., Electrical Engineering & Computer Sciences",
          location: "Berkeley, CA",
          startDate: "2014",
          endDate: "2018",
          details: "Regents' and Chancellor's Scholar",
        },
      ],
      skills: [
        {
          id: "sk_pm1",
          category: "Product",
          items: ["Zero-to-One", "PLG Activation", "Usage Pricing", "Enterprise Expansion"],
        },
        {
          id: "sk_pm2",
          category: "Technical",
          items: ["SQL", "TypeScript", "API Design", "PostHog", "Stripe Billing"],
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
        stack: "",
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
