"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { profile } from "@/data/profile";
import { skillCategories } from "@/data/skills";
import type { AppComponentProps } from "@/types";

type TabId = "general" | "experience" | "skills" | "activities";

const TABS: { id: TabId; label: string }[] = [
  { id: "general", label: "General" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "activities", label: "Activities" },
];

export function SkillsAndBioApp({ app }: AppComponentProps) {
  const [activeTab, setActiveTab] = useState<TabId>("general");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (index + 1) % TABS.length;
      setActiveTab(TABS[next].id);
      tabRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (index - 1 + TABS.length) % TABS.length;
      setActiveTab(TABS[prev].id);
      tabRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveTab(TABS[0].id);
      tabRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveTab(TABS[TABS.length - 1].id);
      tabRefs.current[TABS.length - 1]?.focus();
    }
  };

  return (
    <div
      aria-label={app.title}
      className="flex min-h-full flex-col bg-bg p-4 text-text sm:p-5"
    >
      {/* System Properties Tab Strip */}
      <div
        role="tablist"
        aria-label="System Properties tabs"
        className="flex flex-wrap gap-1 border-b border-accent/20"
      >
        {TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`rounded-t-md border border-b-0 px-3.5 py-2 font-code text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                isSelected
                  ? "-mb-px border-accent/40 bg-surface font-semibold text-accent"
                  : "border-transparent bg-bg2 text-muted hover:bg-surface/60 hover:text-text"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panel Container */}
      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="flex-1 rounded-b-lg rounded-tr-lg border border-t-0 border-accent/25 bg-surface p-4 sm:p-5"
      >
        {activeTab === "general" && (
          <div className="space-y-5">
            {/* Bio & Avatar */}
            <div className="flex flex-col gap-4 border-b border-accent/15 pb-5 sm:flex-row sm:items-center">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-accent/50">
                <Image
                  src={profile.avatar}
                  alt={profile.fullName}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="font-space-grotesk text-xl font-bold text-text">
                  {profile.fullName}
                </h2>
                <p className="font-lora text-sm italic text-accent">
                  {profile.subtitle}
                </p>
                <p className="mt-1 font-code text-xs text-muted">
                  {profile.location} · {profile.availability.label}
                </p>
              </div>
            </div>

            <div>
              <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                About
              </p>
              <p className="mt-2 font-lora text-sm leading-relaxed text-muted">
                {profile.bio}
              </p>
            </div>

            <div>
              <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                Education
              </p>
              <div className="mt-2.5 space-y-2.5">
                {profile.education.map((edu) => (
                  <div
                    key={edu.degree}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-accent/20 bg-bg p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-space-grotesk text-sm font-bold text-text">
                        {edu.degree}
                      </p>
                      <p className="font-lora text-xs text-muted">
                        {edu.institution}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:text-right">
                      <span className="font-code text-xs text-muted">
                        {edu.year}
                      </span>
                      <span className="rounded border border-accent/30 bg-surface px-2.5 py-1 font-code text-xs font-bold text-accent">
                        {edu.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "experience" && (
          <div className="space-y-4">
            <p className="font-code text-[11px] uppercase tracking-widest text-accent">
              Work Experience
            </p>
            {profile.experience.map((exp) => (
              <div
                key={exp.id}
                className="rounded-lg border border-accent/25 bg-bg p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-space-grotesk text-base font-bold text-text">
                      {exp.role}
                    </h3>
                    <p className="font-code text-xs text-accent">
                      {exp.organization} · {exp.location}
                    </p>
                  </div>
                  <span className="rounded border border-green-500/35 bg-surface px-2.5 py-0.5 font-code text-[11px] text-green-400">
                    {exp.period}
                  </span>
                </div>

                <p className="mt-3 font-lora text-sm leading-relaxed text-muted">
                  {exp.summary}
                </p>

                <ul className="mt-3 space-y-1.5 border-t border-accent/15 pt-3">
                  {exp.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 font-lora text-xs leading-relaxed text-text/90"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {exp.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-accent/20 bg-surface px-2 py-0.5 font-code text-[11px] text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "skills" && (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {skillCategories.map((category) => (
              <div
                key={category.title}
                className="rounded-lg border border-accent/20 bg-bg p-4"
              >
                <h3 className="font-code text-xs font-semibold uppercase tracking-widest text-accent">
                  {category.title}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-accent/25 bg-surface px-2.5 py-1 font-code text-xs text-muted transition hover:border-accent hover:text-text"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "activities" && (
          <div className="space-y-2.5">
            <p className="font-code text-[11px] uppercase tracking-widest text-accent">
              Leadership, Hackathons & Workshops
            </p>
            <ol className="space-y-2">
              {profile.activities.map((activity) => (
                <li
                  key={activity.title}
                  className="flex items-start gap-3 rounded-lg border border-accent/15 bg-bg p-3"
                >
                  <span aria-hidden="true" className="text-lg leading-none">
                    {activity.icon}
                  </span>
                  <span className="font-lora text-sm leading-snug text-muted">
                    {activity.title}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

export default SkillsAndBioApp;
