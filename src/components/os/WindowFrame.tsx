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

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const rafRef = useRef<number | null>(null);

  const app = appMap[win.id];
  const isActive = activeWindowId === win.id;
  const isFullscreen = isMobile || win.isMaximized;

  // Move keyboard focus into the window when opened
  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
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
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const originX = win.position.x;
    const originY = win.position.y;
    const maxX = Math.max(0, window.innerWidth - win.size.width);
    const maxY = Math.max(
      0,
      window.innerHeight - TASKBAR_HEIGHT - win.size.height
    );

    let latestX = originX;
    let latestY = originY;

    const applyTransform = () => {
      rafRef.current = null;
      const dx = latestX - originX;
      const dy = latestY - originY;
      wrapper.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      latestX = clamp(originX + (moveEvent.clientX - startX), 0, maxX);
      latestY = clamp(originY + (moveEvent.clientY - startY), 0, maxY);
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(applyTransform);
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      wrapper.style.transform = "";
      if (latestX !== originX || latestY !== originY) {
        moveWindow(win.id, { x: latestX, y: latestY });
      }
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

    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = win.size.width;
    const startH = win.size.height;
    const minW = app.minSize?.width ?? 280;
    const minH = app.minSize?.height ?? 200;
    const maxW = Math.max(minW, window.innerWidth - win.position.x);
    const maxH = Math.max(
      minH,
      window.innerHeight - TASKBAR_HEIGHT - win.position.y
    );

    let latestW = startW;
    let latestH = startH;

    const applySize = () => {
      rafRef.current = null;
      wrapper.style.width = `${latestW}px`;
      wrapper.style.height = `${latestH}px`;
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      latestW = clamp(startW + (moveEvent.clientX - startX), minW, maxW);
      latestH = clamp(startH + (moveEvent.clientY - startY), minH, maxH);
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(applySize);
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (latestW !== startW || latestH !== startH) {
        resizeWindow(win.id, { width: latestW, height: latestH });
      }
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
    <div
      ref={wrapperRef}
      style={frameStyle}
      className="fixed will-change-transform"
    >
      <motion.section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-label={win.title}
        onPointerDown={() => focusWindow(win.id)}
        initial={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 0, scale: 0.96, y: 10 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.96, y: 8 }
        }
        transition={{
          duration: prefersReducedMotion ? 0 : 0.16,
          ease: "easeOut",
        }}
        className={`relative flex h-full w-full flex-col overflow-hidden bg-[var(--xp-window-bg)] xp-window-shadow focus:outline-none ${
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
              className="flex h-[21px] w-[21px] items-center justify-center rounded-[3px] border border-white/75 bg-gradient-to-b from-[#3d7ce8] to-[#1346a8] text-white shadow-inner transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Minus size={12} strokeWidth={2.5} />
            </button>

            {!isMobile && (
              <button
                type="button"
                onClick={() => toggleMaximizeWindow(win.id)}
                aria-label={
                  win.isMaximized
                    ? `Restore ${win.title}`
                    : `Maximize ${win.title}`
                }
                className="flex h-[21px] w-[21px] items-center justify-center rounded-[3px] border border-white/75 bg-gradient-to-b from-[#3d7ce8] to-[#1346a8] text-white shadow-inner transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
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
          <AppComponent app={app} initialProps={win.initialProps} />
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
              className="text-[#4b5563]"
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
    </div>
  );
}
