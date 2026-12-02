"use client";

import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { BOOT_SESSION_KEY, BootScreen } from "@/components/os/BootScreen";
import { StartMenu } from "@/components/os/StartMenu";
import { Taskbar } from "@/components/os/Taskbar";
import { WindowFrame } from "@/components/os/WindowFrame";
import { TASKBAR_HEIGHT, useDesktop } from "@/context/DesktopContext";
import { apps } from "@/data/apps";
import { profile } from "@/data/profile";

type BootPhase = "checking" | "booting" | "done";

export function DesktopShell() {
  const {
    windows,
    isMobile,
    openWindow,
    setStartMenuOpen,
  } = useDesktop();
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [bootPhase, setBootPhase] = useState<BootPhase>("checking");

  useEffect(() => {
    const bypassParam =
      new URLSearchParams(window.location.search).get("boot") === "off";
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let alreadyBooted = false;
    try {
      alreadyBooted = window.sessionStorage.getItem(BOOT_SESSION_KEY) === "1";
    } catch {
      alreadyBooted = false;
    }

    if (bypassParam || reducedMotion || alreadyBooted) {
      setBootPhase("done");
      return;
    }

    setBootPhase("booting");
  }, []);

  const handleBootComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(BOOT_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setBootPhase("done");
  }, []);

  const visibleWindows = windows.filter((w) => !w.isMinimized);

  return (
    <div className="xp-os-root relative h-[100dvh] w-full overflow-hidden select-none">
      {bootPhase === "checking" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[10000] bg-[#080b10]"
        />
      )}
      <AnimatePresence>
        {bootPhase === "booting" && (
          <BootScreen onComplete={handleBootComplete} />
        )}
      </AnimatePresence>
      {/* Bliss-inspired CSS Gradient Wallpaper */}
      <div
        aria-hidden="true"
        className="xp-bliss-wallpaper pointer-events-none absolute inset-0"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="xpHillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#72bc3a" />
              <stop offset="100%" stopColor="#3e8b1e" />
            </linearGradient>
            <linearGradient id="xpHillFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#58ab28" />
              <stop offset="100%" stopColor="#2a6813" />
            </linearGradient>
          </defs>
          <path
            d="M0,585 C260,480 540,515 840,575 C1100,625 1280,530 1440,555 L1440,900 L0,900 Z"
            fill="url(#xpHillBack)"
            opacity="0.92"
          />
          <path
            d="M0,655 C360,570 680,695 1040,620 C1240,578 1360,610 1440,640 L1440,900 L0,900 Z"
            fill="url(#xpHillFront)"
          />
        </svg>
      </div>

      {/* Desktop Surface */}
      <main
        aria-label="Vithaha.OS Desktop"
        style={{ height: `calc(100dvh - ${TASKBAR_HEIGHT}px)` }}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedIconId(null);
            setStartMenuOpen(false);
          }
        }}
        className="relative z-10 w-full overflow-y-auto p-4 sm:p-5"
      >
        {/* Subtle OS watermark in top-right */}
        <div className="pointer-events-none absolute right-5 top-4 hidden text-right text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] md:block">
          <p className="text-xs font-bold tracking-wide">
            {profile.fullName} · Vithaha.OS
          </p>
          <p className="text-[11px] opacity-90">{profile.availability.label}</p>
        </div>

        {/* Desktop Icons: grid on mobile (<768px), column wrap on desktop */}
        <div
          role="list"
          aria-label="Desktop shortcuts"
          className={
            isMobile
              ? "grid grid-cols-3 gap-3 pb-6"
              : "flex max-h-full flex-col flex-wrap content-start gap-3"
          }
        >
          {apps.map((app) => {
            const Icon = app.icon;
            const isSelected = selectedIconId === app.id;

            return (
              <button
                key={app.id}
                type="button"
                role="listitem"
                data-app-shortcut={app.id}
                onClick={(e) => {
                  setSelectedIconId(app.id);
                  setStartMenuOpen(false);
                  if (isMobile || e.detail === 0) {
                    openWindow(app.id);
                  }
                }}
                onPointerUp={(e) => {
                  if (!isMobile && e.pointerType === "touch") {
                    openWindow(app.id);
                  }
                }}
                onDoubleClick={() => {
                  if (!isMobile) openWindow(app.id);
                }}
                title={
                  isMobile
                    ? `Tap to open ${app.title}`
                    : `Double-click to open ${app.title}`
                }
                className={`group flex w-full flex-col items-center gap-1.5 rounded p-2 text-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-white md:w-24 ${
                  isSelected
                    ? "bg-[#1e5bc6]/55 ring-1 ring-[#93c5fd]"
                    : "hover:bg-white/15"
                }`}
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-white/80 text-white shadow-[0_4px_10px_rgba(0,0,0,0.35)] transition group-hover:scale-105"
                  style={{ backgroundColor: app.iconBg }}
                >
                  <Icon size={22} />
                </span>
                <span className="line-clamp-2 rounded px-1 text-[11px] font-semibold leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  {app.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {/* Open Windows Layer */}
      <AnimatePresence>
        {visibleWindows.map((win) => (
          <WindowFrame key={win.id} win={win} />
        ))}
      </AnimatePresence>

      {/* Start Menu & Taskbar */}
      <StartMenu />
      <Taskbar />
    </div>
  );
}
