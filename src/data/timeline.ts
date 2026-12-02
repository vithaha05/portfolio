import type { TimelineCommit } from "@/types";
import { PLACEHOLDER_CGPA } from "@/data/profile";

export const timelineCommits: TimelineCommit[] = [
  {
    hash: "f4a9c12",
    branch: "internship",
    date: "2026 — Present",
    title: "feat(internship): InsightsBricks AI — Social Listening & Audience Segmentation",
    summary:
      "Currently interning at InsightsBricks AI, building a production-grade social listening and audience segmentation pipeline.",
    details: [
      "Engineering end-to-end ingestion, preprocessing, and NLP enrichment workflows for social data.",
      "Designing audience segmentation models to surface actionable cohort insights at production scale.",
    ],
    tags: ["InsightsBricks AI", "Social Listening", "NLP", "Production Pipeline"],
  },
  {
    hash: "dced711",
    branch: "projects",
    date: "2026",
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
    hash: "b82e401",
    branch: "projects",
    date: "2025",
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
    hash: "91c3a7e",
    branch: "projects",
    date: "2025",
    title: "feat(projects): BizQuery AI enterprise RAG chatbot",
    summary:
      "Built RAG pipeline over enterprise PDF, CSV, and TXT documents with memory and source citations.",
    details: [
      "Powered by LangChain, OpenAI embeddings, and FAISS/Chroma vector stores.",
    ],
    tags: ["LangChain", "OpenAI", "FAISS", "Chroma", "Python"],
    link: "https://github.com/vithaha05/business-data-chatbot-rag",
  },
  {
    hash: "7a02f19",
    branch: "hackathons",
    date: "2025",
    title: "feat(hackathons): Smart India Hackathon 2025",
    summary:
      "Developed Real-Time Public Transport Tracking solution for Small Cities.",
    details: [
      "Focused on low-overhead live transit telemetry and commuter visibility for tier-2/tier-3 cities.",
    ],
    tags: ["SIH 2025", "Transit Telemetry", "Hackathon"],
  },
  {
    hash: "6c44e90",
    branch: "hackathons",
    date: "2025",
    title: "feat(hackathons): Neoverse 24-hour Hackathon (CIT) & UnHack (KLA)",
    summary:
      "Built an AI agent automating feedback-to-product workflows at Neoverse (CIT) and competed at UnHack (KLA).",
    details: [
      "Automated clustering and prioritization of raw user feedback into product action items in 24 hours.",
      "Also served as Team Coordinator (PR & Sponsorship) for the PSG Tech Students Union.",
    ],
    tags: ["AI Agents", "CIT Neoverse", "KLA UnHack", "Leadership"],
  },
  {
    hash: "518d3b2",
    branch: "projects",
    date: "2024–2025",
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
    hash: "3e19b04",
    branch: "hackathons",
    date: "2024",
    title: "chore(workshops): Petrichor '24 (IIT Palakkad) & PSG Tech Workshops",
    summary:
      "Completed Startup & Entrepreneurship workshop at IIT Palakkad and technical workshops at PSG Tech.",
    details: [
      "Covered Mobile App Development, Competitive Programming, and Cybersecurity at PSG Tech.",
    ],
    tags: ["IIT Palakkad", "PSG Tech", "Workshops"],
  },
  {
    hash: "2a7c8d1",
    branch: "education",
    date: "2023 — Present",
    title: "init(education): Integrated M.Sc. Theoretical Computer Science",
    summary: `Joined PSG College of Technology, Coimbatore (${PLACEHOLDER_CGPA}).`,
    details: [
      "Fourth-year student focusing on machine learning, theoretical CS, algorithms, and data engineering.",
    ],
    tags: ["PSG Tech", "M.Sc. TCS", PLACEHOLDER_CGPA],
  },
  {
    hash: "1d4b6a0",
    branch: "education",
    date: "2023",
    title: "chore(education): XII AISSCE CBSE — 90.20%",
    summary:
      "Graduated from Saratha International Senior Secondary School, Gobichettypalayam.",
    details: ["Completed higher secondary education with 90.20% aggregate."],
    tags: ["CBSE XII", "90.20%"],
  },
  {
    hash: "0a1f3e9",
    branch: "education",
    date: "2021",
    title: "init(education): X AISSE CBSE — 96.20%",
    summary: "Completed secondary schooling at Subbiah Central School, Tiruppur.",
    details: ["Achieved 96.20% in AISSE Class X board examinations."],
    tags: ["CBSE X", "96.20%"],
  },
];
