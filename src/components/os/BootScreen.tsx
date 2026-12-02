"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { apps } from "@/data/apps";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";

export const BOOT_SESSION_KEY = "vithaha-os-booted";

interface BootScreenProps {
  onComplete: () => void;
}

export function BootScreen({ onComplete }: BootScreenProps) {
  const [progress, setProgress] = useState(8);
  const [visibleLines, setVisibleLines] = useState(1);

  const statusLines = useMemo(
    () => [
      `Loading profile telemetry: ${profile.fullName}`,
      `Mounting ${apps.length} system modules (${apps
        .map((a) => a.shortTitle)
        .join(", ")})`,
      `Indexing ${projects.length} projects & ${skillCategories.length} skill registries`,
      `Status check: ${profile.availability.label}`,
    ],
    []
  );

  // Run total sequence in ~2.2 seconds (< 3.5s limit)
  useEffect(() => {
    const start = performance.now();
    const duration = 2000;

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      setVisibleLines(
        Math.min(
          statusLines.length,
          Math.max(1, Math.ceil((pct / 100) * statusLines.length))
        )
      );

      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onComplete, 220);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [onComplete, statusLines.length]);

  return (
    <motion.div
      role="status"
      aria-label="Initializing Vithaha.OS"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#080b10] px-6 font-code text-text"
    >
      <div className="w-full max-w-lg rounded-xl border border-cyan-500/35 bg-[#0c1118] p-6 shadow-[0_0_50px_rgba(34,211,238,0.12)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-400" />
            <h1 className="text-sm font-bold tracking-wider text-cyan-300 sm:text-base">
              Initializing Vithaha.OS...
            </h1>
          </div>

          <button
            type="button"
            onClick={onComplete}
            aria-label="Skip boot sequence"
            className="rounded border border-cyan-500/40 bg-[#080c12] px-3 py-1 text-xs font-semibold text-cyan-200 transition hover:border-amber-400 hover:text-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            Skip
          </button>
        </div>

        {/* Progress Bar */}
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-5 h-2.5 w-full overflow-hidden rounded-full border border-cyan-500/25 bg-[#070a0f]"
        >
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-green-400 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
          <span>XP SHELL BOOTLOADER</span>
          <span className="text-amber-400">{progress}%</span>
        </div>

        {/* Data-generated Status Lines */}
        <ul className="mt-4 space-y-1.5 border-t border-cyan-500/20 pt-3 text-xs">
          {statusLines.slice(0, visibleLines).map((line) => (
            <li key={line} className="flex items-start gap-2 text-cyan-100">
              <span className="text-green-400">[OK]</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
