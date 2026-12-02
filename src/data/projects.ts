import type { Project } from "@/types";

export const projects: Project[] = [
  {
    id: "stockiq",
    title: "StockIQ",
    category: "Non-Academic",
    domain: "Financial Analytics",
    problem: "Manual equity research is slow, unstructured, and hard to scale.",
    description:
      "End-to-end financial analytics pipeline ingesting statements and market data via yfinance. Computes ROE, ROA, Debt-to-Equity, revenue growth, rule-based insights, news sentiment, and PDF research reports with visualizations.",
    tags: ["Financial Analytics"],
    stack: ["Python", "yfinance", "Pandas", "NLP", "Matplotlib"],
    github: "https://github.com/vithaha05/Equity-research-generator",
    borderColor: "border-purple-500",
    accentHex: "#F59E0B",
    featured: true,
  },
  {
    id: "fraudulens",
    title: "FrauduLens",
    category: "Non-Academic",
    domain: "Fraud Detection",
    problem:
      "Transaction fraud hides in network-level patterns that row-level ML misses.",
    description:
      "Fraud detection pipeline combining NetworkX graph feature extraction with XGBoost classification to identify complex transaction patterns, plus a Streamlit dashboard and Docker deployment.",
    tags: ["Fraud Detection"],
    stack: ["Python", "XGBoost", "NetworkX", "Streamlit", "Docker"],
    github: "https://github.com/vithaha05/CreditCardFraud",
    borderColor: "border-teal-500",
    accentHex: "#F97316",
    featured: true,
  },
  {
    id: "bizquery",
    title: "BizQuery AI",
    category: "Non-Academic",
    domain: "RAG / LLM",
    problem:
      "Enterprise documents are siloed, unstructured, and impossible to query.",
    description:
      "RAG pipeline using LangChain, OpenAI embeddings, and FAISS/Chroma for intelligent querying over enterprise PDF, CSV, and TXT documents with memory and source citation.",
    tags: ["RAG", "LLM"],
    stack: ["LangChain", "OpenAI", "FAISS", "Chroma", "Python"],
    github: "https://github.com/vithaha05/business-data-chatbot-rag",
    borderColor: "border-purple-500",
    accentHex: "#EF4444",
    featured: true,
  },
  {
    id: "machinsight",
    title: "MachInsight",
    category: "Academic",
    domain: "Predictive Maintenance",
    problem:
      "Industrial equipment failures are costly, sudden, and preventable.",
    description:
      "Predictive maintenance system with rolling-window telemetry features, Random Forest failure prediction, Isolation Forest anomaly detection, and GenAI maintenance reports.",
    tags: ["Predictive Maintenance"],
    stack: ["Python", "Random Forest", "Isolation Forest", "GenAI"],
    github: "https://github.com/vithaha05/telemetry-asset-health",
    borderColor: "border-teal-500",
    accentHex: "#3B82F6",
  },
  {
    id: "mindguard",
    title: "MindGuard",
    category: "Academic",
    domain: "Mental Health AI",
    problem:
      "Mental health risk screening lacks accessible, explainable tooling.",
    description:
      "Mental health risk classifier using an ensemble of Random Forest, XGBoost, and PyTorch MLP with SMOTE, preprocessing, Streamlit dashboard, and explainability.",
    tags: ["Health AI"],
    stack: ["PyTorch", "XGBoost", "SMOTE", "Streamlit"],
    github: "https://github.com/vithaha05/MentalHealthRiskPredictor",
    borderColor: "border-purple-500",
    accentHex: "#EC4899",
  },
  {
    id: "retailflow",
    title: "RetailFlow",
    category: "Academic",
    domain: "Data Engineering",
    problem:
      "Raw retail data is messy, inconsistent, and analytics-unready.",
    description:
      "Modular ETL pipeline ingesting raw retail CSVs, applying data quality checks, engineering sales features, and loading clean data into SQLite for analytics.",
    tags: ["Data Engineering"],
    stack: ["Python", "Pandas", "SQLite"],
    github: "https://github.com/vithaha05/retail-etl-pipeline",
    borderColor: "border-teal-500",
    accentHex: "#22c55e",
  },
];
