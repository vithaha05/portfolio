"use client";

import { ArrowLeft, ExternalLink, Folder, GitBranch, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/data/projects";
import type { AppComponentProps, Project, ProjectCategory } from "@/types";

type Filter = "All" | ProjectCategory;

const FILTERS: Filter[] = ["All", "Non-Academic", "Academic"];

export function ProjectsApp({ app, initialProps }: AppComponentProps) {
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [containerWidth, setContainerWidth] = useState(740);

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Apply initialProps.projectId when launched from Jarvis or another app
  useEffect(() => {
    const projectId = initialProps?.projectId;
    if (typeof projectId !== "string" || !projectId) return;
    const match = projects.find(
      (p) =>
        p.id.toLowerCase() === projectId.toLowerCase() ||
        p.title.toLowerCase() === projectId.toLowerCase()
    );
    if (match) {
      setActiveFilter("All");
      setSelectedProject(match);
    }
  }, [initialProps]);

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

  const counts = useMemo(() => {
    const nonAcademic = projects.filter(
      (p) => p.category === "Non-Academic"
    ).length;
    const academic = projects.filter((p) => p.category === "Academic").length;
    return {
      All: projects.length,
      "Non-Academic": nonAcademic,
      Academic: academic,
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  // Clear selection if filtered out
  useEffect(() => {
    if (
      selectedProject &&
      !filteredProjects.some((p) => p.id === selectedProject.id)
    ) {
      setSelectedProject(null);
    }
  }, [filteredProjects, selectedProject]);

  const isCompact = containerWidth < 560;

  const handleCardKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = (index + 1) % filteredProjects.length;
      cardRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prev =
        (index - 1 + filteredProjects.length) % filteredProjects.length;
      cardRefs.current[prev]?.focus();
    }
  };

  return (
    <div
      ref={containerRef}
      aria-label={app.title}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selectedProject) {
          e.stopPropagation();
          setSelectedProject(null);
        }
      }}
      className="flex h-full min-h-full flex-col bg-bg text-text"
    >
      {/* Explorer Address / Status Strip */}
      <div className="flex items-center justify-between border-b border-accent/15 bg-surface px-4 py-2 font-code text-xs text-muted">
        <div className="flex items-center gap-2 truncate">
          <Folder size={14} className="shrink-0 text-accent" />
          <span className="truncate">
            C:\Vithaha.OS\Projects\{activeFilter}
            {selectedProject ? `\\${selectedProject.title}` : ""}
          </span>
        </div>
        <span className="shrink-0 text-[11px] text-accent">
          {filteredProjects.length} items
        </span>
      </div>

      {/* Body: Sidebar + Main + Detail */}
      <div
        className={`flex flex-1 overflow-hidden ${
          isCompact ? "flex-col" : "flex-row"
        }`}
      >
        {/* Left Sidebar (collapses to top bar on narrow windows) */}
        <aside
          aria-label="Project categories"
          className={`shrink-0 border-accent/15 bg-bg2 p-3 ${
            isCompact
              ? "flex flex-wrap gap-2 border-b"
              : "w-48 space-y-1.5 border-r"
          }`}
        >
          {!isCompact && (
            <p className="px-2 pb-1 font-code text-[10px] uppercase tracking-widest text-muted">
              Categories
            </p>
          )}
          {FILTERS.map((filter) => {
            const isSelected = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                aria-pressed={isSelected}
                className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 font-code text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                  isCompact ? "" : "w-full"
                } ${
                  isSelected
                    ? "border-accent bg-accent font-semibold text-bg"
                    : "border-accent/20 bg-surface text-muted hover:border-accent/50 hover:text-text"
                }`}
              >
                <span className="truncate">{filter}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    isSelected
                      ? "bg-bg/20 text-bg"
                      : "bg-bg text-accent"
                  }`}
                >
                  {counts[filter]}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Main Content + Detail Split */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* Cards Grid */}
          {(!isCompact || !selectedProject) && (
            <div className="flex-1 overflow-y-auto p-4">
              <div
                className="grid gap-3.5"
                style={{
                  gridTemplateColumns:
                    containerWidth >= 680 && !selectedProject
                      ? "repeat(2, minmax(0, 1fr))"
                      : "minmax(0, 1fr)",
                }}
              >
                {filteredProjects.map((project, index) => {
                  const isActive = selectedProject?.id === project.id;
                  return (
                    <button
                      key={project.id}
                      ref={(el) => {
                        cardRefs.current[index] = el;
                      }}
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      onKeyDown={(e) => handleCardKeyDown(e, index)}
                      style={{
                        borderTop: `3px solid ${project.accentHex}`,
                      }}
                      className={`group flex flex-col rounded-lg border p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                        isActive
                          ? "border-accent bg-surface2 ring-1 ring-accent/50"
                          : "border-accent/20 bg-surface hover:border-accent/50 hover:bg-surface2"
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <div>
                          <h3 className="font-space-grotesk text-base font-bold text-text group-hover:text-accent">
                            {project.title}
                          </h3>
                          <p className="mt-0.5 font-code text-[11px] uppercase tracking-wider text-accent">
                            {project.domain}
                          </p>
                        </div>
                        <span className="shrink-0 rounded border border-accent/25 bg-bg px-2 py-0.5 font-code text-[10px] uppercase text-muted">
                          {project.category}
                        </span>
                      </div>

                      <p className="mt-2.5 font-lora text-xs leading-relaxed text-muted">
                        {project.problem}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-accent/15 bg-bg px-2 py-0.5 font-code text-[10px] text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Detail Pane */}
          {selectedProject && (
            <section
              aria-label={`${selectedProject.title} details`}
              className={`flex flex-col overflow-y-auto border-accent/20 bg-surface p-5 ${
                isCompact ? "w-full" : "w-[330px] shrink-0 border-l"
              }`}
            >
              <div className="flex items-start justify-between gap-2 border-b border-accent/15 pb-3">
                <div>
                  {isCompact && (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      className="mb-2 inline-flex items-center gap-1 font-code text-xs text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <ArrowLeft size={13} />
                      Back to projects
                    </button>
                  )}
                  <h3 className="font-space-grotesk text-xl font-bold text-text">
                    {selectedProject.title}
                  </h3>
                  <p className="mt-1 font-code text-xs uppercase tracking-wider text-accent">
                    {selectedProject.domain} · {selectedProject.category}
                  </p>
                </div>

                {!isCompact && (
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                    className="rounded border border-accent/25 bg-bg p-1 text-muted transition hover:border-accent hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="mt-4 flex-1 space-y-4">
                <div>
                  <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                    Problem
                  </p>
                  <p className="mt-1 font-lora text-sm leading-relaxed text-muted">
                    {selectedProject.problem}
                  </p>
                </div>

                <div>
                  <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                    Solution
                  </p>
                  <p className="mt-1 font-lora text-sm leading-relaxed text-text/90">
                    {selectedProject.description}
                  </p>
                </div>

                <div>
                  <p className="font-code text-[11px] uppercase tracking-widest text-accent">
                    Stack
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-accent/25 bg-bg px-2.5 py-1 font-code text-[11px] text-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href={selectedProject.github}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded border border-accent bg-accent px-4 py-2.5 font-code text-xs font-semibold text-bg transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <GitBranch size={14} />
                View on GitHub
                <ExternalLink size={12} />
              </a>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProjectsApp;
