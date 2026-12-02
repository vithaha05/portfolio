import { PLACEHOLDER_CGPA } from "@/data/profile";
import type {
  TimelineBranch,
  TimelineBranchConfig,
  TimelineCommit,
} from "@/types";

export const TIMELINE_MAIN_COLOR = "#F5F0E8";

/**
 * Single source of truth for git-graph branch colors, labels, and SVG lanes.
 */
export const TIMELINE_BRANCHES: Record<TimelineBranch, TimelineBranchConfig> = {
  internship: {
    id: "internship",
    label: "internship",
    color: "#22c55e",
    lane: 1,
  },
  projects: {
    id: "projects",
    label: "projects",
    color: "#F59E0B",
    lane: 2,
  },
  hackathons: {
    id: "hackathons",
    label: "hackathons",
    color: "#F97316",
    lane: 3,
  },
  education: {
    id: "education",
    label: "education",
    color: "#3B82F6",
    lane: 4,
  },
};

export const TIMELINE_BRANCH_LIST: TimelineBranchConfig[] = Object.values(
  TIMELINE_BRANCHES
).sort((a, b) => a.lane - b.lane);

/**
 * Deterministically derives a 7-character git-style short hash from commit.id.
 */
export function getShortHash(id: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

/**
 * Unordered/source commit entries; UI sorts newest -> oldest via sortDate.
 */
export const timelineCommits: TimelineCommit[] = [
  {
    id: "education-x-cbse",
    branch: "education",
    date: "2021",
    sortDate: "2021-05-01",
    title: "init(education): X AISSE CBSE — 96.20%",
    summary: "Completed secondary schooling at Subbiah Central School, Tiruppur.",
    details: ["Achieved 96.20% in AISSE Class X board examinations."],
    tags: ["CBSE X", "96.20%"],
  },
  {
    id: "education-xii-cbse",
    branch: "education",
    date: "2023",
    sortDate: "2023-05-01",
    title: "chore(education): XII AISSCE CBSE — 90.20%",
    summary:
      "Graduated from Saratha International Senior Secondary School, Gobichettypalayam.",
    details: ["Completed higher secondary education with 90.20% aggregate."],
    tags: ["CBSE XII", "90.20%"],
  },
  {
    id: "education-psg-msc-tcs",
    branch: "education",
    date: "2023 — Present",
    sortDate: "2023-08-01",
    title: "init(education): Integrated M.Sc. Theoretical Computer Science",
    summary: `Joined PSG College of Technology, Coimbatore (${PLACEHOLDER_CGPA}).`,
    details: [
      "Fourth-year student focusing on machine learning, theoretical CS, algorithms, and data engineering.",
    ],
    tags: ["PSG Tech", "M.Sc. TCS", PLACEHOLDER_CGPA],
  },
  {
    id: "hackathons-petrichor-workshops",
    branch: "hackathons",
    date: "2024",
    sortDate: "2024-03-15",
    title: "chore(hackathons): Petrichor '24 (IIT Palakkad) & PSG Tech Workshops",
    summary:
      "Completed Startup & Entrepreneurship workshop at IIT Palakkad and technical workshops at PSG Tech.",
    details: [
      "Attended Startup & Entrepreneurship Bootcamp at Petrichor '24, IIT Palakkad.",
      "Completed hands-on tracks in Mobile App Development, Competitive Programming, and Cybersecurity at PSG Tech.",
    ],
    tags: ["IIT Palakkad", "PSG Tech", "Workshops"],
  },
  {
    id: "projects-academic-ml-etl",
    branch: "projects",
    date: "2024–2025",
    sortDate: "2025-01-20",
    title: "feat(projects): MachInsight, MindGuard & RetailFlow",
    summary:
      "Shipped academic ML & data engineering pipelines spanning telemetry, mental health AI, and retail ETL.",
    details: [
      "MachInsight: Rolling-window telemetry + Random Forest & Isolation Forest + GenAI maintenance reports.",
      "MindGuard: Random Forest + XGBoost + PyTorch MLP ensemble with SMOTE and Streamlit explainability.",
      "RetailFlow: Modular ETL pipeline validating raw retail CSVs and loading engineered features into SQLite.",
    ],
    tags: ["PyTorch", "XGBoost", "Random Forest", "SQLite"],
    link: "https://github.com/vithaha05",
  },
  {
    id: "hackathons-neoverse-unhack",
    branch: "hackathons",
    date: "2025",
    sortDate: "2025-03-10",
    title: "feat(hackathons): Neoverse 24-hour Hackathon (CIT) & UnHack (KLA)",
    summary:
      "Built an AI agent automating feedback-to-product workflows at Neoverse (CIT) and competed at UnHack (KLA).",
    details: [
      "Automated clustering and prioritization of raw user feedback into product action items in 24 hours.",
      "Served as Team Coordinator (PR & Sponsorship) for the PSG Tech Students Union.",
    ],
    tags: ["AI Agents", "CIT Neoverse", "KLA UnHack", "Leadership"],
  },
  {
    id: "hackathons-sih-2025",
    branch: "hackathons",
    date: "2025",
    sortDate: "2025-09-15",
    title: "feat(hackathons): Smart India Hackathon 2025",
    summary:
      "Developed Real-Time Public Transport Tracking solution for Small Cities.",
    details: [
      "Focused on low-overhead live transit telemetry and commuter visibility for tier-2/tier-3 cities.",
    ],
    tags: ["SIH 2025", "Transit Telemetry", "Hackathon"],
  },
  {
    id: "projects-bizquery-rag",
    branch: "projects",
    date: "2025",
    sortDate: "2025-10-15",
    title: "feat(projects): BizQuery AI enterprise RAG chatbot",
    summary:
      "Built RAG pipeline over enterprise PDF, CSV, and TXT documents with memory and source citations.",
    details: [
      "Powered by LangChain, OpenAI embeddings, and FAISS/Chroma vector stores.",
      "Added conversational memory and source document attribution for verifiable responses.",
    ],
    tags: ["LangChain", "OpenAI", "FAISS", "Chroma", "Python"],
    link: "https://github.com/vithaha05/business-data-chatbot-rag",
  },
  {
    id: "projects-fraudulens",
    branch: "projects",
    date: "2025",
    sortDate: "2025-11-20",
    title: "feat(projects): FrauduLens graph-based fraud detection",
    summary:
      "Combined NetworkX graph feature extraction with XGBoost classification and Dockerized Streamlit dashboard.",
    details: [
      "Captures network-level transaction patterns that row-level classifiers miss.",
      "Packaged interactive inference dashboard with Streamlit and Docker.",
    ],
    tags: ["Python", "XGBoost", "NetworkX", "Streamlit", "Docker"],
    link: "https://github.com/vithaha05/CreditCardFraud",
  },
  {
    id: "projects-finreason-stockiq",
    branch: "projects",
    date: "2026",
    sortDate: "2026-04-01",
    title: "feat(projects): finreason & StockIQ equity research pipelines",
    summary:
      "Building finreason for institutional financial reasoning alongside StockIQ for automated equity research.",
    details: [
      "Ingests financial statements and market data via yfinance to compute ROE, ROA, Debt-to-Equity, and revenue growth.",
      "Combines rule-based insights, news sentiment, and PDF research report generation.",
    ],
    tags: ["Python", "yfinance", "Pandas", "NLP", "Matplotlib"],
    link: "https://github.com/vithaha05/Equity-research-generator",
  },
  {
    id: "internship-insightsbricks-ai",
    branch: "internship",
    date: "2026 — Present",
    sortDate: "2026-12-01",
    isHead: true,
    title:
      "feat(internship): InsightsBricks AI — Social Listening & Audience Segmentation",
    summary:
      "Currently interning at InsightsBricks AI, building a production-grade social listening and audience segmentation pipeline.",
    details: [
      "Engineering end-to-end ingestion, preprocessing, and NLP enrichment workflows for social data.",
      "Designing audience segmentation models to surface actionable cohort insights at production scale.",
    ],
    tags: [
      "InsightsBricks AI",
      "Social Listening",
      "NLP",
      "Production Pipeline",
    ],
  },
];
