"use client";

import { ScrollText } from "lucide-react";
import { useEffect, useState } from "react";
import { TASKBAR_HEIGHT, useDesktop } from "@/context/DesktopContext";
import { appMap } from "@/data/apps";
import { profile } from "@/data/profile";

export function Taskbar() {
  const {
    windows,
    activeWindowId,
    isStartMenuOpen,
    toggleStartMenu,
    toggleTaskbarWindow,
    toggleViewMode,
  } = useDesktop();

  const [clock, setClock] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };

    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <footer
      style={{ height: TASKBAR_HEIGHT }}
      className="xp-taskbar-bg fixed inset-x-0 bottom-0 z-[9995] flex items-center justify-between select-none font-xp"
    >
      {/* Left: Start Button + Open Windows */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5 pr-2">
        <button
          type="button"
          data-start-button="true"
          onClick={toggleStartMenu}
          aria-expanded={isStartMenuOpen}
          aria-haspopup="menu"
          className="xp-start-btn flex h-[40px] shrink-0 items-center gap-2 rounded-r-xl px-3.5 text-sm font-bold italic tracking-wide text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <span
            aria-hidden="true"
            className="grid h-4 w-4 grid-cols-2 gap-[1.5px] -skew-x-6"
          >
            <span className="rounded-[1px] bg-[#f25022]" />
            <span className="rounded-[1px] bg-[#7fba00]" />
            <span className="rounded-[1px] bg-[#00a4ef]" />
            <span className="rounded-[1px] bg-[#ffb900]" />
          </span>
          <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">Start</span>
        </button>

        {/* Open Window Tabs */}
        <nav
          aria-label="Open applications"
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1"
        >
          {windows.map((win) => {
            const app = appMap[win.id];
            if (!app) return null;
            const Icon = app.icon;
            const isFocused = activeWindowId === win.id && !win.isMinimized;

            return (
              <button
                key={win.id}
                type="button"
                onClick={() => toggleTaskbarWindow(win.id)}
                title={win.title}
                className={`flex h-7 min-w-[96px] max-w-[170px] flex-1 items-center gap-1.5 rounded-[3px] border px-2 text-left text-xs text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                  isFocused
                    ? "border-[#0b276b] bg-[var(--xp-taskbar-btn-active)] font-bold shadow-[inset_1px_1px_3px_rgba(0,0,0,0.45)]"
                    : "border-[#5d99ff]/80 bg-[var(--xp-taskbar-btn)] hover:bg-[var(--xp-taskbar-btn-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                }`}
              >
                <Icon size={13} className="shrink-0" />
                <span className="truncate">{app.shortTitle}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right: Classic View Toggle + System Tray */}
      <div className="flex h-full shrink-0 items-center">
        <button
          type="button"
          onClick={toggleViewMode}
          title="Switch to Classic Scroll View"
          className="mr-1.5 flex h-7 items-center gap-1.5 rounded-[3px] border border-white/40 bg-[#1c56c7] px-2.5 text-[11px] font-semibold text-white shadow-inner transition hover:bg-[#2a6ae3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <ScrollText size={13} />
          <span className="hidden sm:inline">Classic View</span>
        </button>

        <div
          className="xp-tray-bg flex h-full items-center gap-2 px-3 text-xs text-white"
          title={profile.availability.label}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[#4ade80] shadow-[0_0_6px_rgba(74,222,128,0.85)]"
          />
          <span className="sr-only">{profile.availability.label}</span>
          <time className="min-w-[46px] text-right font-medium tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
            {clock || "12:00"}
          </time>
        </div>
      </div>
    </footer>
  );
}
