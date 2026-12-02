import type { AvailabilityStatus, ProfileData } from "@/types";

/**
 * Editable placeholder metrics & status flags.
 * Update these fields in one place to reflect across Classic View and Vithaha.OS.
 */
export const PLACEHOLDER_CGPA = "7.47 CGPA";

export const PLACEHOLDER_STATS = {
  projectsBuilt: "6",
  hackathonsCount: "3",
  recordsProcessed: "2263+",
};

export const AVAILABILITY_STATUS: AvailabilityStatus = {
  label: "Open to full-time opportunities",
  shortLabel: "Open to full-time",
  isAvailable: true,
};

export const CURRENT_INTERNSHIP_SUMMARY =
  "Currently interning at InsightsBricks AI, building a production-grade social listening and audience segmentation pipeline.";

export const profile: ProfileData = {
  firstName: "Vithahaselvi",
  lastName: "Haribalajhee",
  fullName: "Vithahaselvi Haribalajhee",
  monogram: "VH",
  title: "ML & AI Developer",
  subtitle: "ML & AI Developer · Data Scientist",
  roles: ["ML Developer", "AI Enthusiast", "Data Analyst", "Problem Solver"],
  motto: "Turning equations into impact, one pipeline at a time.",
  location: "Coimbatore, India",
  avatar: "/images/avatar.jpeg",
  heroSummary: `Fourth-year M.Sc. student at PSG College of Technology building ML pipelines, RAG systems, and data solutions. ${CURRENT_INTERNSHIP_SUMMARY}`,
  bio: "I'm Vithahaselvi — a fourth-year M.Sc. student at PSG College of Technology, Coimbatore. I love building things that sit at the intersection of math, data, and real-world impact — from fraud detection pipelines to AI-powered document search. When I'm not coding, I'm probably in a hackathon or buried in a paper about something that'll take me three days to fully understand.",
  availability: AVAILABILITY_STATUS,
  stats: [
    { id: "projects", number: PLACEHOLDER_STATS.projectsBuilt, label: "Projects Built" },
    { id: "hackathons", number: PLACEHOLDER_STATS.hackathonsCount, label: "Hackathons" },
    {
      id: "records",
      number: PLACEHOLDER_STATS.recordsProcessed,
      label: "Records Processed",
    },
  ],
  experience: [
    {
      id: "insightsbricks-ai",
      role: "ML / Data Science Intern",
      organization: "InsightsBricks AI",
      location: "Remote / India",
      period: "2026–Present",
      current: true,
      summary: CURRENT_INTERNSHIP_SUMMARY,
      highlights: [
        "Building a production-grade social listening pipeline for multi-source signal ingestion and enrichment.",
        "Designing audience segmentation workflows combining NLP features, clustering, and scalable data processing.",
      ],
      stack: ["Python", "NLP", "Pandas", "Scikit-learn", "Data Pipelines"],
    },
  ],
  education: [
    {
      degree: "Integrated M.Sc. Theoretical Computer Science",
      institution: "PSG College of Technology, Coimbatore",
      year: "2023–Present",
      grade: PLACEHOLDER_CGPA,
      initials: "PSG",
    },
    {
      degree: "XII AISSCE CBSE",
      institution: "Saratha International Senior Secondary School, Gobichettypalayam",
      year: "2023",
      grade: "90.20%",
      initials: "SIS",
    },
    {
      degree: "X AISSE CBSE",
      institution: "Subbiah Central School, Tiruppur",
      year: "2021",
      grade: "96.20%",
      initials: "SCS",
    },
  ],
  activities: [
    {
      title:
        "Team Coordinator, PR & Sponsorship - Students Union, PSG College of Technology",
      icon: "👥",
    },
    {
      title:
        "Smart India Hackathon 2025 - Real-Time Public Transport Tracking for Small Cities",
      icon: "🏆",
    },
    {
      title:
        "Neoverse 24-hour Hackathon (CIT) - AI agent for automating feedback-to-product workflows",
      icon: "🏆",
    },
    {
      title: "UnHack Hackathon - KLA",
      icon: "🏆",
    },
    {
      title:
        "Startup & Entrepreneurship Workshop - Petrichor '24, IIT Palakkad",
      icon: "🎓",
    },
    {
      title:
        "Workshops: Mobile App Development, Competitive Programming, Cybersecurity - PSG Tech",
      icon: "💻",
    },
  ],
  now: [
    {
      id: "internship",
      label: "Interning",
      text: CURRENT_INTERNSHIP_SUMMARY,
      tone: "amber",
    },
    {
      id: "building",
      label: "Building",
      text: "finreason — financial reasoning pipeline for institutional research",
      tone: "amber",
    },
    {
      id: "status",
      label: "Open",
      text: AVAILABILITY_STATUS.label,
      tone: "green",
      pulse: true,
    },
    {
      id: "based",
      label: "Based",
      text: "Coimbatore, India",
      tone: "orange",
    },
  ],
  contact: {
    email: "23pt40@psgtech.ac.in",
    phone: "+91 99521 46753",
    phoneHref: "tel:+919952146753",
    github: "https://github.com/vithaha05",
    linkedin: "https://linkedin.com/in/vithahaselvi",
    tagline: `${AVAILABILITY_STATUS.label}. Reach out anytime.`,
  },
};
