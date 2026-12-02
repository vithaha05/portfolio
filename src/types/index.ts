import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";

export type ProjectCategory = "Non-Academic" | "Academic";

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  domain: string;
  problem: string;
  description: string;
  tags: string[];
  stack: string[];
  github: string;
  borderColor: string;
  accentHex: string;
  featured?: boolean;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  grade: string;
  initials?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface Activity {
  title: string;
  description?: string;
  icon?: string;
}

export interface StatItem {
  id: "projects" | "hackathons" | "records";
  number: string;
  label: string;
}

export interface NowItem {
  id: string;
  label: string;
  text: string;
  tone: "amber" | "green" | "orange";
  pulse?: boolean;
}

export interface AvailabilityStatus {
  label: string;
  shortLabel: string;
  isAvailable: boolean;
}

export interface ContactInfo {
  email: string;
  phone: string;
  phoneHref: string;
  github: string;
  linkedin: string;
  tagline: string;
}

export interface ProfileData {
  firstName: string;
  lastName: string;
  fullName: string;
  monogram: string;
  title: string;
  subtitle: string;
  roles: string[];
  motto: string;
  location: string;
  avatar: string;
  heroSummary: string;
  bio: string;
  availability: AvailabilityStatus;
  stats: StatItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  activities: Activity[];
  now: NowItem[];
  contact: ContactInfo;
}

export type TimelineBranch =
  | "education"
  | "projects"
  | "hackathons"
  | "internship";

export interface TimelineBranchConfig {
  id: TimelineBranch;
  label: string;
  color: string;
  lane: number;
}

export interface TimelineCommit {
  id: string;
  branch: TimelineBranch;
  date: string;
  sortDate: string;
  isHead?: boolean;
  title: string;
  summary: string;
  details: string[];
  tags?: string[];
  link?: string;
}

export type WindowId = string;

export interface WindowPosition {
  x: number;
  y: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

export interface WindowState {
  id: WindowId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: WindowPosition;
  size: WindowSize;
  initialProps?: Record<string, unknown>;
}

export interface AppComponentProps {
  app: AppDefinition;
  initialProps?: Record<string, unknown>;
}

export interface AppDefinition {
  id: WindowId;
  title: string;
  shortTitle: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  defaultSize: WindowSize;
  minSize?: WindowSize;
  component: ComponentType<AppComponentProps>;
}
