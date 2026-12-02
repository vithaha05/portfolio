"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Copy, Minus, Square, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { TASKBAR_HEIGHT, useDesktop } from "@/context/DesktopContext";
import { appMap } from "@/data/apps";
import type { WindowState } from "@/types";

interface WindowFrameProps {
  win: WindowState;
}

export function WindowFrame({ win }: WindowFrameProps) {
  const {
    activeWindowId,
    isMobile,
    isStartMenuOpen,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    moveWindow,
    resizeWindow,
  } = useDesktop();

  const prefersReducedMotion = useReducedMotion();
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const app = appMap[win.id];
  const isActive = activeWindowId === win.id;
  const isFullscreen = isMobile || win.isMaximized;

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!isActive || isStartMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeWindow(win.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, isStartMenuOpen, closeWindow, win.id]);

  if (!app) return null;

  const AppComponent = app.component;
  const Icon = app.icon;

  const handleTitleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    focusWindow(win.id);

    if (isFullscreen) return;

    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const originX = win.position.x;
    const originY = win.position.y;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      moveWindow(win.id, { x: originX + dx, y: originY + dy });
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      dragCleanupRef.current = null;
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isFullscreen || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    focusWindow(win.id);

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = win.size.width;
    const startH = win.size.height;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      resizeWindow(win.id, {
        width: startW + dx,
        height: startH + dy,
      });
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      dragCleanupRef.current = null;
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  };

  const frameStyle = isFullscreen
    ? {
        left: 0,
        top: 0,
        width: "100%",
        height: `calc(100dvh - ${TASKBAR_HEIGHT}px)`,
        zIndex: win.zIndex,
      }
    : {
        left: win.position.x,
        top: win.position.y,
        width: win.size.width,
        height: win.size.height,
        zIndex: win.zIndex,
      };

  return (
    <motion.section
      role="dialog"
      aria-label={win.title}
      onPointerDown={() => focusWindow(win.id)}
      style={frameStyle}
      initial={
        prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }
      }
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={
        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }
      }
      transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: "easeOut" }}
      className={`fixed flex flex-col overflow-hidden bg-[var(--xp-window-bg)] xp-window-shadow ${
        isFullscreen ? "rounded-none border-0" : "rounded-t-lg border-[3px]"
      } ${
        isActive
          ? "border-[var(--xp-window-border)]"
          : "border-[var(--xp-window-border-inactive)]"
      }`}
    >
      {/* XP Titlebar */}
      <div
        onPointerDown={handleTitleBarPointerDown}
        onDoubleClick={() => {
          if (!isMobile) toggleMaximizeWindow(win.id);
        }}
        className={`flex h-8 shrink-0 select-none items-center justify-between gap-2 px-2 ${
          isFullscreen ? "" : "cursor-move"
        } ${isActive ? "xp-titlebar-active" : "xp-titlebar-inactive"}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-white shadow-sm"
            style={{ backgroundColor: app.iconBg }}
          >
            <Icon size={11} />
          </span>
          <h2 className="truncate text-xs font-bold tracking-wide text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
            {win.title}
          </h2>
        </div>

        {/* XP Titlebar Controls */}
        <div
          className="flex shrink-0 items-center gap-1"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => minimizeWindow(win.id)}
            aria-label={`Minimize ${win.title}`}
            className="flex h-[21px] w-[21px] items-center justify-center rounded-[3px] border border-white/75 bg-gradient-to-b from-[#5594ff] to-[#1a56cf] text-white shadow-inner transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <Minus size={12} strokeWidth={2.5} />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={() => toggleMaximizeWindow(win.id)}
              aria-label={
                win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`
              }
              className="flex h-[21px] w-[21px] items-center justify-center rounded-[3px] border border-white/75 bg-gradient-to-b from-[#5594ff] to-[#1a56cf] text-white shadow-inner transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              {win.isMaximized ? (
                <Copy size={11} strokeWidth={2.5} />
              ) : (
                <Square size={11} strokeWidth={2.5} />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => closeWindow(win.id)}
            aria-label={`Close ${win.title}`}
            className="flex h-[21px] w-[21px] items-center justify-center rounded-[3px] border border-white/80 bg-gradient-to-b from-[var(--xp-close-start)] to-[var(--xp-close-end)] text-white shadow-inner transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <X size={13} strokeWidth={2.75} />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="relative flex-1 overflow-auto border-t border-white/60 bg-[var(--xp-window-bg)]">
        <AppComponent app={app} />
      </div>

      {/* Corner Resize Handle (desktop, non-maximized) */}
      {!isFullscreen && (
        <button
          type="button"
          onPointerDown={handleResizePointerDown}
          aria-label={`Resize ${win.title}`}
          title="Drag to resize"
          className="absolute bottom-0 right-0 z-10 flex h-4 w-4 cursor-nwse-resize items-end justify-end p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0054e3]"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            aria-hidden="true"
            className="text-[#6b7280]"
          >
            <path
              d="M9 1L1 9M9 4.5L4.5 9M9 8L8 9"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </motion.section>
  );
}
