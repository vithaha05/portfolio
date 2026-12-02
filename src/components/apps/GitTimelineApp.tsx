"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, GitBranch, GitCommitHorizontal, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  getShortHash,
  TIMELINE_BRANCH_LIST,
  TIMELINE_BRANCHES,
  TIMELINE_MAIN_COLOR,
  timelineCommits,
} from "@/data/timeline";
import type {
  AppComponentProps,
  TimelineBranch,
  TimelineCommit,
} from "@/types";

type BranchFilter = "all" | TimelineBranch;

const MAIN_X = 16;
const LANE_SPACING = 18;

function getLaneX(lane: number): number {
  return MAIN_X + lane * LANE_SPACING;
}

export function GitTimelineApp({ app }: AppComponentProps) {
  const prefersReducedMotion = useReducedMotion();

  const [activeFilter, setActiveFilter] = useState<BranchFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(740);
  const [rowCenters, setRowCenters] = useState<number[]>([]);
  const [listHeight, setListHeight] = useState(600);

  const containerRef = useRef<HTMLDivElement>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Sort newest -> oldest deterministically from data
  const sortedCommits = useMemo(
    () =>
      [...timelineCommits].sort((a, b) => b.sortDate.localeCompare(a.sortDate)),
    []
  );

  const branchCounts = useMemo(() => {
    const counts: Record<BranchFilter, number> = {
      all: sortedCommits.length,
      internship: 0,
      projects: 0,
      hackathons: 0,
      education: 0,
    };
    for (const commit of sortedCommits) {
      counts[commit.branch] += 1;
    }
    return counts;
  }, [sortedCommits]);

  const visibleCommits = useMemo(() => {
    if (activeFilter === "all") return sortedCommits;
    return sortedCommits.filter((c) => c.branch === activeFilter);
  }, [sortedCommits, activeFilter]);

  const selectedCommit = useMemo(
    () => visibleCommits.find((c) => c.id === selectedId) ?? null,
    [visibleCommits, selectedId]
  );

  // Clear selection if filtered out
  useEffect(() => {
    if (selectedId && !visibleCommits.some((c) => c.id === selectedId)) {
      setSelectedId(null);
    }
  }, [visibleCommits, selectedId]);

  // Observe container width for narrow reflow (detail panel moves below list)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => setContainerWidth(el.clientWidth);
    update();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const measureRows = useCallback(() => {
    const container = listContainerRef.current;
    if (!container) return;

    const centers = visibleCommits.map((_, idx) => {
      const btn = rowRefs.current[idx];
      if (!btn) return idx * 78 + 39;
      return btn.offsetTop + btn.offsetHeight / 2;
    });

    setRowCenters(centers);
    setListHeight(Math.max(container.scrollHeight, centers.length * 72));
  }, [visibleCommits]);

  useLayoutEffect(() => {
    measureRows();
  }, [measureRows, containerWidth, selectedId]);

  useEffect(() => {
    const listEl = listContainerRef.current;
    if (!listEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measureRows());
    observer.observe(listEl);
    return () => observer.disconnect();
  }, [measureRows]);

  const isNarrow = containerWidth < 640;
  const svgWidth = MAIN_X + TIMELINE_BRANCH_LIST.length * LANE_SPACING + 16;

  // Compute SVG geometry aligned to measured row centers
  const graphGeometry = useMemo(() => {
    if (visibleCommits.length === 0) {
      return { mainPath: "", branchPaths: [], nodes: [] };
    }

    const centers = visibleCommits.map(
      (_, idx) => rowCenters[idx] ?? idx * 78 + 39
    );
    const firstY = Math.max(10, centers[0] - 24);
    const lastY = Math.min(
      Math.max(listHeight - 10, centers[centers.length - 1] + 24),
      centers[centers.length - 1] + 24
    );

    const mainPath = `M ${MAIN_X} ${firstY} L ${MAIN_X} ${lastY}`;

    const indicesByBranch = new Map<TimelineBranch, number[]>();
    visibleCommits.forEach((commit, idx) => {
      const list = indicesByBranch.get(commit.branch) ?? [];
      list.push(idx);
      indicesByBranch.set(commit.branch, list);
    });

    const branchPaths: { id: TimelineBranch; color: string; d: string }[] = [];

    for (const branchCfg of TIMELINE_BRANCH_LIST) {
      const indices = indicesByBranch.get(branchCfg.id);
      if (!indices || indices.length === 0) continue;

      const bx = getLaneX(branchCfg.lane);
      const topIdx = indices[0];
      const bottomIdx = indices[indices.length - 1];
      const topY = centers[topIdx];
      const bottomY = centers[bottomIdx];

      const mergeTargetY = Math.max(6, topY - 22);
      const branchOriginY = Math.min(lastY, bottomY + 22);

      // Curved merge into main -> vertical branch rail -> curved fork from main
      const d = [
        `M ${MAIN_X} ${mergeTargetY}`,
        `C ${MAIN_X} ${mergeTargetY + 12}, ${bx} ${topY - 12}, ${bx} ${topY}`,
        `L ${bx} ${bottomY}`,
        `C ${bx} ${bottomY + 12}, ${MAIN_X} ${branchOriginY - 12}, ${MAIN_X} ${branchOriginY}`,
      ].join(" ");

      branchPaths.push({
        id: branchCfg.id,
        color: branchCfg.color,
        d,
      });
    }

    const nodes = visibleCommits.map((commit, idx) => {
      const cfg = TIMELINE_BRANCHES[commit.branch];
      return {
        id: commit.id,
        cx: getLaneX(cfg.lane),
        cy: centers[idx],
        color: cfg.color,
        isHead: Boolean(commit.isHead),
      };
    });

    return { mainPath, branchPaths, nodes };
  }, [visibleCommits, rowCenters, listHeight]);

  const handleRowKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
    commit: TimelineCommit
  ) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (index + 1) % visibleCommits.length;
      rowRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (index - 1 + visibleCommits.length) % visibleCommits.length;
      rowRefs.current[prev]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedId(commit.id);
    }
  };

  return (
    <div
      ref={containerRef}
      aria-label={app.title}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selectedCommit) {
          e.stopPropagation();
          setSelectedId(null);
        }
      }}
      className="flex h-full min-h-full flex-col bg-bg text-text"
    >
      {/* Top Bar: git log command + Branch Filter Chips */}
      <div className="border-b border-accent/15 bg-surface px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-code text-xs text-muted">
            <GitBranch size={14} className="text-accent" />
            <span>git log --graph --all --decorate</span>
          </div>
          <span className="font-code text-[11px] text-accent">
            {visibleCommits.length} commits
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter timeline by branch"
          className="mt-2.5 flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            aria-pressed={activeFilter === "all"}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-code text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              activeFilter === "all"
                ? "border-accent bg-accent font-semibold text-bg"
                : "border-accent/25 bg-bg text-muted hover:border-accent/60 hover:text-text"
            }`}
          >
            <span>all</span>
            <span
              className={`rounded px-1 text-[10px] ${
                activeFilter === "all" ? "bg-bg/20 text-bg" : "bg-surface text-accent"
              }`}
            >
              {branchCounts.all}
            </span>
          </button>

          {TIMELINE_BRANCH_LIST.map((branch) => {
            const isSelected = activeFilter === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => setActiveFilter(branch.id)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-code text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                  isSelected
                    ? "border-accent bg-surface2 font-semibold text-text ring-1 ring-accent/40"
                    : "border-accent/20 bg-bg text-muted hover:border-accent/50 hover:text-text"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: branch.color }}
                />
                <span>{branch.label}</span>
                <span className="rounded bg-surface px-1 text-[10px] text-muted">
                  {branchCounts[branch.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Area (reflows to stacked on narrow width) */}
      <div
        data-testid="timeline-layout"
        className={`flex flex-1 overflow-hidden ${
          isNarrow ? "flex-col overflow-y-auto" : "flex-row"
        }`}
      >
        {/* Commit Graph + Rows List */}
        <div
          data-testid="timeline-list-pane"
          className={`relative ${
            isNarrow ? "w-full shrink-0" : "flex-1 overflow-y-auto"
          }`}
        >
          <div ref={listContainerRef} className="relative flex min-h-full">
            {/* SVG Git Graph Gutter */}
            <svg
              aria-hidden="true"
              width={svgWidth}
              height={listHeight}
              viewBox={`0 0 ${svgWidth} ${listHeight}`}
              className="shrink-0 select-none"
            >
              {/* Main Trunk */}
              {graphGeometry.mainPath && (
                <motion.path
                  d={graphGeometry.mainPath}
                  fill="none"
                  stroke={TIMELINE_MAIN_COLOR}
                  strokeOpacity={0.35}
                  strokeWidth={2}
                  strokeLinecap="round"
                  initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.65,
                    ease: "easeInOut",
                  }}
                />
              )}

              {/* Branch Lanes & Merge Curves */}
              {graphGeometry.branchPaths.map((bp, idx) => (
                <motion.path
                  key={`${activeFilter}-${bp.id}`}
                  d={bp.d}
                  fill="none"
                  stroke={bp.color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.75,
                    delay: prefersReducedMotion ? 0 : idx * 0.06,
                    ease: "easeInOut",
                  }}
                />
              ))}

              {/* Commit Nodes */}
              {graphGeometry.nodes.map((node) => {
                const isSelected = selectedId === node.id;
                return (
                  <g key={node.id}>
                    {(node.isHead || isSelected) && (
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={8}
                        fill={node.color}
                        fillOpacity={0.22}
                      />
                    )}
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={node.isHead || isSelected ? 5.5 : 4.5}
                      fill={isSelected ? "#F5F0E8" : node.color}
                      stroke="#0f0e0c"
                      strokeWidth={2}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Commit Rows */}
            <div
              role="list"
              aria-label="Git commit history"
              className="flex-1 divide-y divide-accent/10 py-1 pr-3"
            >
              {visibleCommits.map((commit, index) => {
                const branchCfg = TIMELINE_BRANCHES[commit.branch];
                const shortHash = getShortHash(commit.id);
                const isSelected = selectedId === commit.id;

                return (
                  <motion.button
                    key={commit.id}
                    ref={(el) => {
                      rowRefs.current[index] = el;
                    }}
                    role="listitem"
                    type="button"
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? false : { opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                    onClick={() => setSelectedId(commit.id)}
                    onKeyDown={(e) => handleRowKeyDown(e, index, commit)}
                    aria-current={isSelected ? "true" : undefined}
                    className={`flex w-full flex-col gap-1.5 rounded-md px-3 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                      isSelected
                        ? "bg-surface2 ring-1 ring-accent/50"
                        : "hover:bg-surface"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded border border-accent/25 bg-bg px-1.5 py-0.5 font-code text-[11px] text-accent">
                        <GitCommitHorizontal size={11} />
                        {shortHash}
                      </span>

                      {commit.isHead && (
                        <span className="rounded border border-green-500/45 bg-green-500/15 px-1.5 py-0.5 font-code text-[10px] font-bold uppercase tracking-wider text-green-400">
                          HEAD → main
                        </span>
                      )}

                      <span
                        className="rounded border px-2 py-0.5 font-code text-[10px] font-semibold uppercase tracking-wider"
                        style={{
                          borderColor: `${branchCfg.color}55`,
                          color: branchCfg.color,
                          backgroundColor: `${branchCfg.color}14`,
                        }}
                      >
                        {branchCfg.label}
                      </span>

                      <span className="ml-auto font-code text-[11px] text-muted">
                        {commit.date}
                      </span>
                    </div>

                    <p className="font-code text-xs font-medium leading-snug text-text">
                      {commit.title}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Commit Detail Panel (git show diff view) */}
        {selectedCommit && (
          <section
            aria-label={`Commit details ${getShortHash(selectedCommit.id)}`}
            data-testid="timeline-detail-pane"
            className={`flex flex-col bg-surface p-4 ${
              isNarrow
                ? "w-full border-t border-accent/20"
                : "w-[330px] shrink-0 overflow-y-auto border-l border-accent/20"
            }`}
          >
            <div className="flex items-start justify-between gap-2 border-b border-accent/15 pb-3">
              <div className="min-w-0">
                <p className="font-code text-[11px] text-accent">
                  $ git show {getShortHash(selectedCommit.id)}
                </p>
                <h3 className="mt-1 font-space-grotesk text-base font-bold leading-snug text-text">
                  {selectedCommit.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close commit details"
                className="shrink-0 rounded border border-accent/25 bg-bg p-1 text-muted transition hover:border-accent hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X size={14} />
              </button>
            </div>

            {/* Commit Metadata */}
            <dl className="mt-3 space-y-1 border-b border-accent/15 pb-3 font-code text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Branch</dt>
                <dd
                  className="font-semibold"
                  style={{
                    color: TIMELINE_BRANCHES[selectedCommit.branch].color,
                  }}
                >
                  {TIMELINE_BRANCHES[selectedCommit.branch].label}
                  {selectedCommit.isHead ? " (HEAD)" : ""}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Date</dt>
                <dd className="text-text">{selectedCommit.date}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Hash</dt>
                <dd className="text-accent">{getShortHash(selectedCommit.id)}</dd>
              </div>
            </dl>

            {/* Summary */}
            <p className="mt-3 font-lora text-sm leading-relaxed text-muted">
              {selectedCommit.summary}
            </p>

            {/* git show diff lines */}
            <div className="mt-4 overflow-hidden rounded-lg border border-accent/20 bg-bg">
              <div className="border-b border-accent/15 bg-bg2 px-3 py-1.5 font-code text-[11px] text-muted">
                @@ -0,0 +1,{selectedCommit.details.length} @@ highlights
              </div>
              <div className="divide-y divide-green-500/10 font-code text-xs">
                {selectedCommit.details.map((line) => (
                  <div
                    key={line}
                    className="flex gap-2 bg-green-500/10 px-3 py-2 text-green-300"
                  >
                    <span aria-hidden="true" className="select-none text-green-400">
                      +
                    </span>
                    <span className="leading-relaxed">{line}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            {selectedCommit.tags && selectedCommit.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedCommit.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-accent/20 bg-bg px-2 py-0.5 font-code text-[10px] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* External Link */}
            {selectedCommit.link && (
              <a
                href={selectedCommit.link}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded border border-accent bg-accent px-3 py-2 font-code text-xs font-semibold text-bg transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <GitBranch size={13} />
                View Repository
                <ExternalLink size={12} />
              </a>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default GitTimelineApp;
