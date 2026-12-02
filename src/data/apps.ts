"use client";

import dynamic from "next/dynamic";
import { createElement } from "react";
import {
  Bot,
  FolderGit2,
  GitBranch,
  LayoutGrid,
  Mail,
  UserCheck,
} from "lucide-react";
import type { AppComponentProps, AppDefinition } from "@/types";

const AppLoading = () =>
  createElement(
    "div",
    {
      className:
        "flex h-full items-center justify-center bg-[#ece9d8] p-6 font-xp text-xs text-[#374151]",
    },
    "Loading application..."
  );

const BentoDashboardView = dynamic<AppComponentProps>(
  () => import("@/components/apps/BentoDashboardApp"),
  {
    ssr: false,
    loading: AppLoading,
  }
);

const GitTimelineView = dynamic<AppComponentProps>(
  () => import("@/components/apps/GitTimelineApp"),
  {
    ssr: false,
    loading: AppLoading,
  }
);

const JarvisHudView = dynamic<AppComponentProps>(
  () => import("@/components/apps/JarvisHudApp"),
  {
    ssr: false,
    loading: AppLoading,
  }
);

const ProjectsView = dynamic<AppComponentProps>(
  () => import("@/components/apps/ProjectsApp"),
  {
    ssr: false,
    loading: AppLoading,
  }
);

const SkillsAndBioView = dynamic<AppComponentProps>(
  () => import("@/components/apps/SkillsAndBioApp"),
  {
    ssr: false,
    loading: AppLoading,
  }
);

const ContactView = dynamic<AppComponentProps>(
  () => import("@/components/apps/ContactApp"),
  {
    ssr: false,
    loading: AppLoading,
  }
);

/**
 * Single registry for all Vithaha.OS applications.
 * Adding a new app only requires adding one entry here.
 */
export const apps: AppDefinition[] = [
  {
    id: "dashboard",
    title: "Vithaha.OS — Bento Dashboard",
    shortTitle: "Dashboard",
    description:
      "Overview of profile, InsightsBricks AI internship, key metrics, and active projects.",
    icon: LayoutGrid,
    iconBg: "#1d64c8",
    defaultSize: { width: 780, height: 520 },
    minSize: { width: 380, height: 300 },
    component: BentoDashboardView,
  },
  {
    id: "timeline",
    title: "Git History — Timeline",
    shortTitle: "Git Timeline",
    description:
      "Branch-filtered commit timeline across education, internship, hackathons, and projects.",
    icon: GitBranch,
    iconBg: "#2e7d32",
    defaultSize: { width: 740, height: 500 },
    minSize: { width: 380, height: 300 },
    component: GitTimelineView,
  },
  {
    id: "jarvis",
    title: "J.A.R.V.I.S. — Portfolio HUD",
    shortTitle: "Jarvis HUD",
    description:
      "Interactive HUD assistant for querying Vithaha's stack, projects, and availability.",
    icon: Bot,
    iconBg: "#0f766e",
    defaultSize: { width: 660, height: 480 },
    minSize: { width: 360, height: 300 },
    component: JarvisHudView,
  },
  {
    id: "projects",
    title: "Projects Explorer",
    shortTitle: "Projects",
    description:
      "Applied ML, RAG, fraud detection, predictive maintenance, and ETL projects.",
    icon: FolderGit2,
    iconBg: "#d97706",
    defaultSize: { width: 760, height: 500 },
    minSize: { width: 380, height: 300 },
    component: ProjectsView,
  },
  {
    id: "about",
    title: "System Properties — About & Skills",
    shortTitle: "About.sys",
    description:
      "Fourth-year M.Sc. TCS profile, technical stack, education, and activities.",
    icon: UserCheck,
    iconBg: "#6d28d9",
    defaultSize: { width: 640, height: 460 },
    minSize: { width: 360, height: 280 },
    component: SkillsAndBioView,
  },
  {
    id: "contact",
    title: "Contact.exe",
    shortTitle: "Contact",
    description: "Direct email, phone, GitHub, and LinkedIn links.",
    icon: Mail,
    iconBg: "#dc2626",
    defaultSize: { width: 500, height: 380 },
    minSize: { width: 320, height: 260 },
    component: ContactView,
  },
];

export const appMap: Record<string, AppDefinition> = Object.fromEntries(
  apps.map((app) => [app.id, app])
);
