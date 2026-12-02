"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitBranch, MapPin } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDesktop } from "@/context/DesktopContext";
import { appMap } from "@/data/apps";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import type { AppComponentProps } from "@/types";

const QUICK_LAUNCH_IDS = ["projects", "timeline", "contact"] as const;

export function BentoDashboardApp({ app }: AppComponentProps) {
  const { openWindow } = useDesktop();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(760);

  const [roleIndex, setRoleIndex] = useState(0);
  const [typedRole, setTypedRole] = useState(profile.roles[0] ?? "");

  // Observe the window's inner width so the bento grid reflows as the user resizes
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => setContainerWidth(el.clientWidth);
    updateWidth();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Typewriter effect through profile.roles
  useEffect(() => {
    const role = profile.roles[roleIndex] ?? "";
    if (prefersReducedMotion) {
      setTypedRole(role);
      const pause = window.setTimeout(() => {
        setRoleIndex((current) => (current + 1) % profile.roles.length);
      }, 2200);
      return () => window.clearTimeout(pause);
    }

    let cursor = 0;
    setTypedRole("");
    let holdTimer: number | undefined;

    const interval = window.setInterval(() => {
      cursor += 1;
      setTypedRole(role.slice(0, cursor));

      if (cursor >= role.length) {
        window.clearInterval(interval);
        holdTimer = window.setTimeout(() => {
          setRoleIndex((current) => (current + 1) % profile.roles.length);
        }, 1400);
      }
    }, 68);

    return () => {
      window.clearInterval(interval);
      if (holdTimer) window.clearTimeout(holdTimer);
    };
  }, [roleIndex, prefersReducedMotion]);

  const cols = containerWidth < 500 ? 1 : containerWidth < 700 ? 2 : 3;

  const featuredProjects = useMemo(
    () => projects.filter((project) => project.featured),
    []
  );

  const currentExperience = profile.experience[0];
  const topSkills = useMemo(
    () => skillCategories.flatMap((cat) => cat.skills.slice(0, 3)).slice(0, 10),
    []
  );

  const hoverMotion = prefersReducedMotion ? undefined : { y: -2 };
  const tileBase =
    "rounded-xl border border-accent/20 bg-surface p-4 text-text transition-colors hover:border-accent/50";

  return (
    <div
      ref={containerRef}
      aria-label={app.title}
      className="min-h-full bg-bg p-4 text-text sm:p-5"
    >
      <div
        className="grid gap-3.5"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {/* 1. Profile Hero Tile */}
        <motion.div
          whileHover={hoverMotion}
          style={{ gridColumn: cols >= 2 ? "span 2 / span 2" : "span 1 / span 1" }}
          className={`${tileBase} flex flex-col justify-between bg-gradient-to-br from-surface via-surface to-surface2`}
        >
          <div className="flex flex-wrap items-start gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-accent/50">
              <Image
                src={profile.avatar}
                alt={profile.fullName}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-bg px-2.5 py-0.5 font-code text-[11px] text-muted">
                  <MapPin size={11} className="text-accent" />
                  {profile.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-bg px-2.5 py-0.5 font-code text-[11px] text-green-400">
                  <span
                    className={`h-1.5 w-1.5 rounded-full bg-green-500 ${
                      prefersReducedMotion ? "" : "animate-pulse"
                    }`}
                  />
                  {profile.availability.label}
                </span>
              </div>

              <h1 className="mt-2 font-space-grotesk text-xl font-bold leading-tight text-text sm:text-2xl">
                {profile.firstName}{" "}
                <span className="bg-gradient-to-r from-accent via-accent2 to-accent3 bg-clip-text text-transparent">
                  {profile.lastName}
                </span>
              </h1>

              <p className="mt-1 min-h-[22px] font-code text-sm text-accent">
                {typedRole}
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-4 w-0.5 bg-accent align-middle"
                />
              </p>
            </div>
          </div>

          <p className="mt-3 border-t border-accent/15 pt-3 font-lora text-xs italic text-muted sm:text-sm">
            {profile.motto}
          </p>
        </motion.div>

        {/* 2. Current Internship Tile */}
        {currentExperience && (
          <motion.div whileHover={hoverMotion} className={tileBase}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-code text-[11px] uppercase tracking-widest text-accent">
                Internship
              </span>
              <span className="rounded border border-accent/25 bg-bg px-2 py-0.5 font-code text-[10px] text-muted">
                {currentExperience.period}
              </span>
            </div>
            <h2 className="mt-2 font-space-grotesk text-base font-bold text-text">
              {currentExperience.organization}
            </h2>
            <p className="font-code text-xs text-accent2">
              {currentExperience.role}
            </p>
            <p className="mt-2 font-lora text-xs leading-relaxed text-muted">
              {currentExperience.summary}
            </p>
          </motion.div>
        )}

        {/* 3. Stats Tile */}
        <motion.div whileHover={hoverMotion} className={tileBase}>
          <p className="font-code text-[11px] uppercase tracking-widest text-accent">
            Metrics
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {profile.stats.map((stat) => (
              <div
                key={stat.id}
                className="rounded-lg border border-accent/15 bg-bg p-2.5 text-center"
              >
                <p className="font-space-grotesk text-lg font-bold text-accent">
                  {stat.number}
                </p>
                <p className="mt-0.5 font-code text-[10px] leading-tight text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 4. Now Tile */}
        <motion.div whileHover={hoverMotion} className={tileBase}>
          <p className="font-code text-[11px] uppercase tracking-widest text-accent">
            Now
          </p>
          <ul className="mt-2.5 space-y-2">
            {profile.now.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-2 rounded-lg border border-accent/10 bg-bg px-2.5 py-2"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    item.tone === "green"
                      ? "bg-green-500"
                      : item.tone === "orange"
                        ? "bg-accent2"
                        : "bg-accent"
                  }`}
                />
                <div className="min-w-0">
                  <span className="font-code text-[10px] uppercase tracking-wider text-accent">
                    {item.label}
                  </span>
                  <p className="font-lora text-xs leading-snug text-text">
                    {item.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* 5. Top Skills Preview Tile */}
        <motion.div
          whileHover={hoverMotion}
          className={`${tileBase} flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                Top Skills
              </p>
              {appMap.about && (
                <button
                  type="button"
                  onClick={() => openWindow("about")}
                  className="font-code text-[11px] text-muted underline-offset-2 hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  All skills →
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {topSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded border border-accent/25 bg-bg px-2 py-1 font-code text-[11px] text-muted"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 border-t border-accent/15 pt-2 font-code text-[10px] text-muted">
            {skillCategories.length} categories ·{" "}
            {skillCategories.reduce((acc, c) => acc + c.skills.length, 0)} tools
          </p>
        </motion.div>

        {/* 6. Featured Projects Tile */}
        <motion.div
          whileHover={hoverMotion}
          style={{
            gridColumn:
              cols === 3
                ? "span 3 / span 3"
                : cols === 2
                  ? "span 2 / span 2"
                  : "span 1 / span 1",
          }}
          className={tileBase}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                Featured Projects
              </p>
              <p className="font-lora text-xs text-muted">
                Selected ML, graph analytics, and RAG systems
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWindow("projects")}
              className="inline-flex items-center gap-1 rounded border border-accent/35 bg-bg px-2.5 py-1 font-code text-[11px] text-accent transition hover:border-accent hover:bg-surface2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              Explore All
              <ArrowUpRight size={12} />
            </button>
          </div>

          <div
            className="mt-3 grid gap-2.5"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            }}
          >
            {featuredProjects.map((project) => (
              <div
                key={project.id}
                style={{ borderTop: `2px solid ${project.accentHex}` }}
                className="flex flex-col justify-between rounded-lg border border-accent/15 bg-bg p-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-space-grotesk text-sm font-bold text-text">
                      {project.title}
                    </h3>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${project.title} on GitHub`}
                      className="text-muted transition hover:text-accent"
                    >
                      <GitBranch size={13} />
                    </a>
                  </div>
                  <p className="font-code text-[10px] uppercase tracking-wider text-accent">
                    {project.domain}
                  </p>
                  <p className="mt-1.5 font-lora text-xs leading-snug text-muted">
                    {project.problem}
                  </p>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {project.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-accent/15 bg-surface px-1.5 py-0.5 font-code text-[10px] text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 7. Quick-Launch Tiles */}
        {QUICK_LAUNCH_IDS.map((id) => {
          const target = appMap[id];
          if (!target) return null;
          const TargetIcon = target.icon;

          return (
            <motion.button
              key={target.id}
              type="button"
              whileHover={hoverMotion}
              onClick={() => openWindow(target.id)}
              className={`${tileBase} group flex items-center justify-between gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white"
                  style={{ backgroundColor: target.iconBg }}
                >
                  <TargetIcon size={17} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-space-grotesk text-sm font-bold text-text group-hover:text-accent">
                    {target.shortTitle}
                  </p>
                  <p className="truncate font-lora text-[11px] text-muted">
                    {target.description}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                size={15}
                className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default BentoDashboardApp;
