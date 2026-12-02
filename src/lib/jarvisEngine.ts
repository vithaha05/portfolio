import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { getShortHash, timelineCommits } from "@/data/timeline";
import type {
  ProfileData,
  Project,
  SkillCategory,
  TimelineCommit,
  WindowId,
} from "@/types";

export interface JarvisAppSummary {
  id: WindowId;
  title: string;
  shortTitle: string;
  description: string;
}

export interface JarvisContext {
  profile: ProfileData;
  projects: Project[];
  skillCategories: SkillCategory[];
  timelineCommits: TimelineCommit[];
  apps: JarvisAppSummary[];
}

export interface JarvisAction {
  type: "open_window";
  windowId: WindowId;
  initialProps?: Record<string, unknown>;
  label: string;
}

export interface JarvisResponse {
  text: string;
  suggestions?: string[];
  actions?: JarvisAction[];
  matchedIntent?: string;
}

export type JarvisHandler = (
  query: string,
  context: JarvisContext
) => Promise<JarvisResponse>;

interface IntentDefinition {
  id: string;
  keywords: string[];
  synonyms?: string[];
  weight?: number;
  scoreBonus?: (normalized: string, context: JarvisContext) => number;
  handle: (normalized: string, context: JarvisContext) => JarvisResponse;
}

const OPEN_VERBS = ["open", "launch", "start", "run", "go to"];

function normalize(input: string): string {
  return input.toLowerCase().trim().replace(/\s+/g, " ");
}

function findMatchingProject(
  normalized: string,
  list: Project[]
): Project | undefined {
  return list.find((p) => {
    const title = p.title.toLowerCase();
    const id = p.id.toLowerCase();
    return (
      normalized.includes(title) ||
      new RegExp(`\\b${id}\\b`, "i").test(normalized)
    );
  });
}

function findMatchingApp(
  normalized: string,
  appList: JarvisAppSummary[]
): JarvisAppSummary | undefined {
  return appList.find((a) => {
    const id = a.id.toLowerCase();
    const shortTitle = a.shortTitle.toLowerCase();
    const title = a.title.toLowerCase();
    return (
      normalized.includes(shortTitle) ||
      normalized.includes(title) ||
      new RegExp(`\\b${id}\\b`, "i").test(normalized)
    );
  });
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreKeywords(
  normalized: string,
  terms: string[],
  points: number
): number {
  let total = 0;
  for (const term of terms) {
    const hasWordEdges = /^\w+$/.test(term);
    if (term.includes(" ") || !hasWordEdges) {
      if (normalized.includes(term)) total += points;
    } else if (new RegExp(`\\b${escapeRegex(term)}\\b`, "i").test(normalized)) {
      total += points;
    } else if (term.length >= 4 && normalized.includes(term)) {
      total += points * 0.6;
    }
  }
  return total;
}

const INTENT_DEFINITIONS: IntentDefinition[] = [
  {
    id: "open_target",
    keywords: OPEN_VERBS,
    synonyms: ["window", "app", "explorer"],
    weight: 1,
    scoreBonus: (normalized, context) => {
      const hasVerb = OPEN_VERBS.some((v) =>
        new RegExp(`\\b${v}\\b`, "i").test(normalized)
      );
      if (!hasVerb) return -10;
      const appMatch = findMatchingApp(normalized, context.apps);
      const projMatch = findMatchingProject(normalized, context.projects);
      return appMatch || projMatch ? 14 : 2;
    },
    handle: (normalized, context) => {
      const projMatch = findMatchingProject(normalized, context.projects);
      if (projMatch) {
        return {
          matchedIntent: "open_target",
          text: `Launching Projects Explorer focused on ${projMatch.title} (${projMatch.domain}).`,
          actions: [
            {
              type: "open_window",
              windowId: "projects",
              initialProps: { projectId: projMatch.id },
              label: `Open ${projMatch.title}`,
            },
          ],
          suggestions: ["What's your ML stack?", "Open Timeline", "Contact"],
        };
      }

      const appMatch = findMatchingApp(normalized, context.apps);
      if (appMatch) {
        return {
          matchedIntent: "open_target",
          text: `Opening ${appMatch.title}.`,
          actions: [
            {
              type: "open_window",
              windowId: appMatch.id,
              label: `Open ${appMatch.shortTitle}`,
            },
          ],
          suggestions: [
            "Tell me about FrauduLens",
            "InsightsBricks AI internship",
            "Open Contact",
          ],
        };
      }

      const appNames = context.apps.map((a) => a.shortTitle).join(", ");
      return {
        matchedIntent: "open_target",
        text: `Specify which module or project to open. Available apps: ${appNames}.`,
        suggestions: context.apps.slice(0, 4).map((a) => `Open ${a.shortTitle}`),
      };
    },
  },
  {
    id: "project_detail",
    keywords: ["tell me about", "explain", "details", "deep dive"],
    synonyms: ["architecture", "problem", "solution"],
    scoreBonus: (normalized, context) =>
      findMatchingProject(normalized, context.projects) ? 10 : -5,
    handle: (normalized, context) => {
      const match = findMatchingProject(normalized, context.projects);
      if (!match) {
        return {
          matchedIntent: "project_detail",
          text: `I couldn't identify a specific project. Available projects: ${context.projects
            .map((p) => p.title)
            .join(", ")}.`,
          suggestions: context.projects.slice(0, 3).map((p) => `Tell me about ${p.title}`),
        };
      }

      return {
        matchedIntent: "project_detail",
        text: [
          `${match.title} [${match.category} · ${match.domain}]`,
          `Problem: ${match.problem}`,
          `Solution: ${match.description}`,
          `Stack: ${match.stack.join(", ")}`,
          `GitHub: ${match.github}`,
        ].join("\n"),
        actions: [
          {
            type: "open_window",
            windowId: "projects",
            initialProps: { projectId: match.id },
            label: `Inspect ${match.title} in Projects`,
          },
        ],
        suggestions: ["RAG projects", "What's your ML stack?", "Open Timeline"],
      };
    },
  },
  {
    id: "projects_filter",
    keywords: [
      "project",
      "projects",
      "rag",
      "llm",
      "fraud",
      "financial",
      "finance",
      "equity",
      "maintenance",
      "telemetry",
      "mental",
      "health",
      "etl",
      "pipeline",
    ],
    synonyms: ["academic", "non-academic", "built", "work"],
    handle: (normalized, context) => {
      const tokens = normalized
        .split(/[^a-z0-9+]+/)
        .filter((t) => t.length >= 3 && !["project", "projects", "show", "list", "what", "with"].includes(t));

      const matched =
        tokens.length === 0
          ? context.projects
          : context.projects.filter((p) => {
              const haystack = [
                p.title,
                p.category,
                p.domain,
                p.problem,
                p.description,
                ...p.tags,
                ...p.stack,
              ]
                .join(" ")
                .toLowerCase();
              return tokens.some((tok) => haystack.includes(tok));
            });

      const list = matched.length > 0 ? matched : context.projects;
      const lines = list.map(
        (p) => `• ${p.title} (${p.domain}) — ${p.stack.slice(0, 4).join(", ")}`
      );

      return {
        matchedIntent: "projects_filter",
        text: `${
          matched.length > 0 && matched.length < context.projects.length
            ? `Found ${list.length} matching project(s):`
            : `Showing all ${list.length} projects:`
        }\n${lines.join("\n")}`,
        actions: [
          {
            type: "open_window",
            windowId: "projects",
            label: "Open Projects Explorer",
          },
        ],
        suggestions: list.slice(0, 3).map((p) => `Tell me about ${p.title}`),
      };
    },
  },
  {
    id: "skills",
    keywords: ["skill", "skills", "stack", "ml stack", "tech", "tools", "languages"],
    synonyms: ["frameworks", "databases", "python", "xgboost", "pytorch", "langchain"],
    handle: (_normalized, context) => {
      const summary = context.skillCategories
        .map((cat) => `${cat.title}: ${cat.skills.join(", ")}`)
        .join("\n");
      return {
        matchedIntent: "skills",
        text: `Technical Stack Overview:\n${summary}`,
        actions: [
          {
            type: "open_window",
            windowId: "about",
            label: "Open About & Skills",
          },
        ],
        suggestions: ["RAG projects", "InsightsBricks AI internship", "Education"],
      };
    },
  },
  {
    id: "internship_experience",
    keywords: ["intern", "internship", "experience", "insightsbricks", "finreason", "now"],
    synonyms: ["company", "role", "current", "building", "social listening"],
    handle: (_normalized, context) => {
      const expLines = context.profile.experience.map(
        (e) =>
          `${e.role} @ ${e.organization} (${e.period})\n${e.summary}\nHighlights:\n${e.highlights
            .map((h) => `• ${h}`)
            .join("\n")}`
      );
      const nowBuilding = context.profile.now
        .filter((n) => n.id === "building")
        .map((n) => `Also building: ${n.text}`)
        .join("\n");

      return {
        matchedIntent: "internship_experience",
        text: [expLines.join("\n\n"), nowBuilding].filter(Boolean).join("\n\n"),
        actions: [
          {
            type: "open_window",
            windowId: "timeline",
            label: "Open Git Timeline",
          },
        ],
        suggestions: ["Open to full-time?", "What's your ML stack?", "Open Projects"],
      };
    },
  },
  {
    id: "education",
    keywords: ["education", "college", "university", "psg", "degree", "cgpa", "school"],
    synonyms: ["academic", "msc", "cbse", "study"],
    handle: (_normalized, context) => {
      const lines = context.profile.education.map(
        (e) => `• ${e.degree} — ${e.institution} (${e.year} · ${e.grade})`
      );
      return {
        matchedIntent: "education",
        text: `Academic Background:\n${lines.join("\n")}`,
        actions: [
          {
            type: "open_window",
            windowId: "about",
            label: "Open System Properties",
          },
        ],
        suggestions: ["Hackathons & leadership", "InsightsBricks AI internship"],
      };
    },
  },
  {
    id: "availability",
    keywords: ["available", "availability", "full-time", "hire", "hiring", "opportunity", "opportunities", "status"],
    synonyms: ["job", "open", "looking", "recruit", "location"],
    handle: (_normalized, context) => {
      return {
        matchedIntent: "availability",
        text: `Status: ${context.profile.availability.label}.\nBased in ${context.profile.location}.\n${context.profile.heroSummary}`,
        actions: [
          {
            type: "open_window",
            windowId: "contact",
            label: "Open Contact.exe",
          },
        ],
        suggestions: ["Contact details", "InsightsBricks AI internship", "Open Projects"],
      };
    },
  },
  {
    id: "contact",
    keywords: ["contact", "email", "phone", "reach", "linkedin", "github", "connect"],
    synonyms: ["mail", "call", "message", "profile"],
    handle: (_normalized, context) => {
      const { email, phone, github, linkedin } = context.profile.contact;
      return {
        matchedIntent: "contact",
        text: [
          `Direct Contact Channels (${context.profile.fullName}):`,
          `• Email: ${email}`,
          `• Phone: ${phone}`,
          `• GitHub: ${github}`,
          `• LinkedIn: ${linkedin}`,
        ].join("\n"),
        actions: [
          {
            type: "open_window",
            windowId: "contact",
            label: "Open Contact.exe",
          },
        ],
        suggestions: ["Availability", "Open Projects", "Open Timeline"],
      };
    },
  },
  {
    id: "hackathons",
    keywords: ["hackathon", "hackathons", "sih", "neoverse", "unhack", "activities", "leadership", "workshops"],
    synonyms: ["petrichor", "union", "coordinator", "awards"],
    handle: (_normalized, context) => {
      const lines = context.profile.activities.map(
        (a) => `${a.icon ?? "•"} ${a.title}`
      );
      return {
        matchedIntent: "hackathons",
        text: `Hackathons, Leadership & Workshops:\n${lines.join("\n")}`,
        actions: [
          {
            type: "open_window",
            windowId: "timeline",
            label: "View on Git Timeline",
          },
        ],
        suggestions: ["Open Projects", "Education", "What's your ML stack?"],
      };
    },
  },
  {
    id: "timeline",
    keywords: ["timeline", "history", "git", "commits", "journey", "milestones"],
    synonyms: ["log", "branches", "chronology"],
    handle: (_normalized, context) => {
      const latest = [...context.timelineCommits]
        .sort((a, b) => b.sortDate.localeCompare(a.sortDate))
        .slice(0, 4)
        .map((c) => `• [${getShortHash(c.id)}] (${c.branch}) ${c.title}`);
      return {
        matchedIntent: "timeline",
        text: `Recent Git History Highlights:\n${latest.join("\n")}`,
        actions: [
          {
            type: "open_window",
            windowId: "timeline",
            label: "Open Git Timeline",
          },
        ],
        suggestions: ["Open Projects", "Education", "Hackathons"],
      };
    },
  },
  {
    id: "help",
    keywords: ["help", "commands", "what can you do", "menu", "?"],
    synonyms: ["guide", "topics", "options"],
    handle: (_normalized, context) => {
      return {
        matchedIntent: "help",
        text: [
          `J.A.R.V.I.S. Offline Portfolio Assistant (${context.profile.fullName})`,
          "You can ask about:",
          "• ML & tech stack (\"What's your ML stack?\")",
          "• Projects by domain or name (\"RAG projects\", \"Tell me about FrauduLens\")",
          "• InsightsBricks AI internship, education, hackathons & availability",
          "• Window commands (\"Open Projects\", \"Open FrauduLens\", \"Open Timeline\", \"Open Contact\")",
        ].join("\n"),
        suggestions: [
          "What's your ML stack?",
          "RAG projects",
          "InsightsBricks AI internship",
          "Open Projects",
        ],
      };
    },
  },
];

export function createDefaultJarvisContext(
  appList: JarvisAppSummary[]
): JarvisContext {
  return {
    profile,
    projects,
    skillCategories,
    timelineCommits,
    apps: appList,
  };
}

export function getJarvisGreeting(context: JarvisContext): JarvisResponse {
  const currentExp = context.profile.experience[0];
  const internshipLine = currentExp
    ? `Currently ${currentExp.role} at ${currentExp.organization}.`
    : context.profile.heroSummary;

  return {
    matchedIntent: "greeting",
    text: `J.A.R.V.I.S. HUD online. Portfolio telemetry loaded for ${context.profile.fullName}.\n${internshipLine}\nStatus: ${context.profile.availability.label}. Ask about skills, projects, timeline, or type "open projects".`,
    suggestions: [
      "What's your ML stack?",
      "RAG projects",
      "Tell me about FrauduLens",
      "Open Projects",
    ],
  };
}

export const JARVIS_QUICK_COMMANDS: string[] = [
  "What's your ML stack?",
  "RAG projects",
  "InsightsBricks AI internship",
  "Open Projects",
  "Contact",
];

/**
 * Default offline intent-matching handler.
 * Implements JarvisHandler so an LLM-backed API route handler can drop in seamlessly.
 */
export const offlineJarvisHandler: JarvisHandler = async (query, context) => {
  const normalized = normalize(query);
  if (!normalized) {
    return getJarvisGreeting(context);
  }

  let bestIntent: IntentDefinition | null = null;
  let bestScore = 0;

  for (const intent of INTENT_DEFINITIONS) {
    let score = 0;
    score += scoreKeywords(normalized, intent.keywords, 3);
    if (intent.synonyms) {
      score += scoreKeywords(normalized, intent.synonyms, 1.5);
    }
    if (intent.scoreBonus) {
      score += intent.scoreBonus(normalized, context);
    }
    score *= intent.weight ?? 1;

    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  if (!bestIntent || bestScore <= 0) {
    return {
      matchedIntent: "fallback",
      text: `No exact telemetry match for "${query.trim()}". Try asking about ML skills, RAG/fraud projects, InsightsBricks AI internship, or say "help".`,
      suggestions: [
        "What's your ML stack?",
        "Tell me about FrauduLens",
        "InsightsBricks AI internship",
        "Help",
      ],
    };
  }

  return bestIntent.handle(normalized, context);
};

/**
 * Pluggable query entrypoint; pass a custom JarvisHandler (e.g. LLM API route) to swap backends.
 */
export async function queryJarvis(
  query: string,
  context: JarvisContext,
  handler: JarvisHandler = offlineJarvisHandler
): Promise<JarvisResponse> {
  return handler(query, context);
}
