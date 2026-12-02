import { profile } from "@/data/profile";

export type DefaultViewMode = "os" | "classic";

export const siteConfig = {
  /** Canonical site URL — update here when binding a custom domain on Vercel. */
  url: "https://vithahaselvi.dev",
  name: `${profile.fullName} — Vithaha.OS`,
  shortName: "Vithaha.OS",
  title: `${profile.fullName} — ${profile.title} | Vithaha.OS`,
  description: profile.heroSummary,
  locale: "en_IN",
  defaultViewDesktop: "os" as DefaultViewMode,
  defaultViewMobile: "classic" as DefaultViewMode,
};
