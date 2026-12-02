"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { appMap, apps } from "@/data/apps";
import { siteConfig } from "@/data/site";
import type { WindowId, WindowPosition, WindowSize, WindowState } from "@/types";

export const TASKBAR_HEIGHT = 40;
const VIEW_MODE_STORAGE_KEY = "vithaha-os-view-mode";

export type ViewMode = "os" | "classic";

interface DesktopContextValue {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  isMobile: boolean;
  windows: WindowState[];
  activeWindowId: WindowId | null;
  isStartMenuOpen: boolean;
  setStartMenuOpen: (open: boolean) => void;
  toggleStartMenu: () => void;
  openWindow: (id: WindowId, initialProps?: Record<string, unknown>) => void;
  closeWindow: (id: WindowId) => void;
  focusWindow: (id: WindowId) => void;
  minimizeWindow: (id: WindowId) => void;
  toggleMaximizeWindow: (id: WindowId) => void;
  toggleTaskbarWindow: (id: WindowId) => void;
  moveWindow: (id: WindowId, position: WindowPosition) => void;
  resizeWindow: (id: WindowId, size: WindowSize) => void;
}

const DesktopContext = createContext<DesktopContextValue | null>(null);

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function getViewportBounds(): { width: number; height: number } {
  if (typeof window === "undefined") {
    return { width: 1280, height: 800 };
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

export function DesktopProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewModeState] = useState<ViewMode>("os");
  const [isMobile, setIsMobile] = useState(false);
  const [windowMap, setWindowMap] = useState<Record<WindowId, WindowState>>({});
  const [isStartMenuOpen, setStartMenuOpen] = useState(false);

  const zCounterRef = useRef(10);
  const cascadeIndexRef = useRef(0);
  const hasAutoOpenedRef = useRef(false);
  const openerByWindowRef = useRef<Record<WindowId, HTMLElement | null>>({});

  const nextZ = useCallback(() => {
    zCounterRef.current += 1;
    return zCounterRef.current;
  }, []);

  const setViewMode = useCallback(
    (mode: ViewMode) => {
      setViewModeState(mode);
      setStartMenuOpen(false);
      try {
        window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
      } catch {
        // Ignore storage errors (private browsing / restricted storage)
      }
      if (
        mode === "os" &&
        !isMobile &&
        !hasAutoOpenedRef.current &&
        apps[0]
      ) {
        hasAutoOpenedRef.current = true;
        // Delay slightly or invoke openWindow directly via state update
        setWindowMap((prev) => {
          const hasOpen = Object.values(prev).some((w) => w.isOpen);
          if (hasOpen) return prev;
          const app = apps[0];
          const vp = getViewportBounds();
          const width = Math.min(app.defaultSize.width, Math.max(300, vp.width - 24));
          const height = Math.min(
            app.defaultSize.height,
            Math.max(240, vp.height - TASKBAR_HEIGHT - 24)
          );
          const z = nextZ();
          cascadeIndexRef.current += 1;
          return {
            ...prev,
            [app.id]: {
              id: app.id,
              title: app.title,
              isOpen: true,
              isMinimized: false,
              isMaximized: false,
              zIndex: z,
              position: {
                x: clamp(128, 12, Math.max(12, vp.width - width - 12)),
                y: clamp(32, 12, Math.max(12, vp.height - TASKBAR_HEIGHT - height - 12)),
              },
              size: { width, height },
            },
          };
        });
      }
    },
    [isMobile, nextZ]
  );

  const toggleViewMode = useCallback(() => {
    setViewModeState((prev) => {
      const next: ViewMode = prev === "os" ? "classic" : "os";
      try {
        window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    setStartMenuOpen(false);
  }, []);

  const toggleStartMenu = useCallback(() => {
    setStartMenuOpen((prev) => !prev);
  }, []);

  const openWindow = useCallback(
    (id: WindowId, initialProps?: Record<string, unknown>) => {
      const app = appMap[id];
      if (!app) return;

      if (typeof document !== "undefined") {
        const active = document.activeElement as HTMLElement | null;
        if (active && !active.closest('[role="dialog"]')) {
          openerByWindowRef.current[id] = active;
        }
      }

      setStartMenuOpen(false);
      const z = nextZ();

      setWindowMap((prev) => {
        const existing = prev[id];
        if (existing && existing.isOpen) {
          return {
            ...prev,
            [id]: {
              ...existing,
              isMinimized: false,
              zIndex: z,
              ...(initialProps !== undefined ? { initialProps } : {}),
            },
          };
        }

        const vp = getViewportBounds();
        const availableW = Math.max(300, vp.width - 24);
        const availableH = Math.max(240, vp.height - TASKBAR_HEIGHT - 24);

        const width = Math.min(app.defaultSize.width, availableW);
        const height = Math.min(app.defaultSize.height, availableH);

        const step = (cascadeIndexRef.current % 6) * 28;
        cascadeIndexRef.current += 1;

        const maxX = Math.max(12, vp.width - width - 12);
        const maxY = Math.max(12, vp.height - TASKBAR_HEIGHT - height - 12);

        const x = clamp(128 + step, 12, maxX);
        const y = clamp(32 + step, 12, maxY);

        return {
          ...prev,
          [id]: {
            id,
            title: app.title,
            isOpen: true,
            isMinimized: false,
            isMaximized: false,
            zIndex: z,
            position: { x, y },
            size: { width, height },
            initialProps,
          },
        };
      });
    },
    [nextZ]
  );

  // Hydrate persisted view mode, viewport breakpoint, and default desktop window safely
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    let resolvedMode: ViewMode = mq.matches
      ? siteConfig.defaultViewMobile
      : siteConfig.defaultViewDesktop;

    try {
      const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (saved === "classic" || saved === "os") {
        resolvedMode = saved;
      }
    } catch {
      // Ignore storage errors
    }

    setViewModeState(resolvedMode);

    const syncViewport = () => {
      const mobile = mq.matches;
      setIsMobile(mobile);

      if (!mobile) {
        const vp = getViewportBounds();
        setWindowMap((prev) => {
          const next: Record<WindowId, WindowState> = {};
          let changed = false;
          for (const [key, win] of Object.entries(prev)) {
            if (!win.isOpen) {
              next[key] = win;
              continue;
            }
            const app = appMap[key];
            const minW = app?.minSize?.width ?? 280;
            const minH = app?.minSize?.height ?? 200;
            const width = clamp(win.size.width, minW, Math.max(minW, vp.width - 16));
            const height = clamp(
              win.size.height,
              minH,
              Math.max(minH, vp.height - TASKBAR_HEIGHT - 16)
            );
            const x = clamp(win.position.x, 0, Math.max(0, vp.width - width));
            const y = clamp(
              win.position.y,
              0,
              Math.max(0, vp.height - TASKBAR_HEIGHT - height)
            );
            if (
              width !== win.size.width ||
              height !== win.size.height ||
              x !== win.position.x ||
              y !== win.position.y
            ) {
              changed = true;
              next[key] = { ...win, size: { width, height }, position: { x, y } };
            } else {
              next[key] = win;
            }
          }
          return changed ? next : prev;
        });
      }
    };

    syncViewport();

    if (!hasAutoOpenedRef.current && resolvedMode === "os" && !mq.matches && apps[0]) {
      hasAutoOpenedRef.current = true;
      openWindow(apps[0].id);
    }

    mq.addEventListener("change", syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => {
      mq.removeEventListener("change", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, [openWindow]);

  const closeWindow = useCallback((id: WindowId) => {
    setWindowMap((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      return {
        ...prev,
        [id]: {
          ...existing,
          isOpen: false,
          isMinimized: false,
          isMaximized: false,
        },
      };
    });

    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        const storedOpener = openerByWindowRef.current[id];
        if (storedOpener && storedOpener.isConnected) {
          storedOpener.focus({ preventScroll: true });
          return;
        }
        const shortcut = document.querySelector<HTMLElement>(
          `[data-app-shortcut="${id}"]`
        );
        shortcut?.focus({ preventScroll: true });
      });
    }
  }, []);

  const focusWindow = useCallback(
    (id: WindowId) => {
      const z = nextZ();
      setWindowMap((prev) => {
        const existing = prev[id];
        if (!existing || !existing.isOpen) return prev;
        return {
          ...prev,
          [id]: {
            ...existing,
            isMinimized: false,
            zIndex: z,
          },
        };
      });
    },
    [nextZ]
  );

  const minimizeWindow = useCallback((id: WindowId) => {
    setWindowMap((prev) => {
      const existing = prev[id];
      if (!existing || !existing.isOpen) return prev;
      return {
        ...prev,
        [id]: {
          ...existing,
          isMinimized: true,
        },
      };
    });
  }, []);

  const toggleMaximizeWindow = useCallback(
    (id: WindowId) => {
      const z = nextZ();
      setWindowMap((prev) => {
        const existing = prev[id];
        if (!existing || !existing.isOpen) return prev;
        return {
          ...prev,
          [id]: {
            ...existing,
            isMaximized: !existing.isMaximized,
            isMinimized: false,
            zIndex: z,
          },
        };
      });
    },
    [nextZ]
  );

  const windows = useMemo(
    () =>
      Object.values(windowMap)
        .filter((w) => w.isOpen)
        .sort((a, b) => a.zIndex - b.zIndex),
    [windowMap]
  );

  const activeWindowId = useMemo(() => {
    const visible = windows.filter((w) => !w.isMinimized);
    if (visible.length === 0) return null;
    return visible[visible.length - 1].id;
  }, [windows]);

  const toggleTaskbarWindow = useCallback(
    (id: WindowId) => {
      setStartMenuOpen(false);
      const existing = windowMap[id];
      if (!existing || !existing.isOpen) {
        openWindow(id);
        return;
      }
      if (existing.isMinimized || activeWindowId !== id) {
        focusWindow(id);
      } else {
        minimizeWindow(id);
      }
    },
    [windowMap, activeWindowId, openWindow, focusWindow, minimizeWindow]
  );

  const moveWindow = useCallback((id: WindowId, position: WindowPosition) => {
    const vp = getViewportBounds();
    setWindowMap((prev) => {
      const existing = prev[id];
      if (!existing || !existing.isOpen || existing.isMaximized) return prev;

      const maxX = Math.max(0, vp.width - existing.size.width);
      const maxY = Math.max(0, vp.height - TASKBAR_HEIGHT - existing.size.height);

      return {
        ...prev,
        [id]: {
          ...existing,
          position: {
            x: clamp(position.x, 0, maxX),
            y: clamp(position.y, 0, maxY),
          },
        },
      };
    });
  }, []);

  const resizeWindow = useCallback((id: WindowId, size: WindowSize) => {
    const vp = getViewportBounds();
    const app = appMap[id];
    const minW = app?.minSize?.width ?? 280;
    const minH = app?.minSize?.height ?? 200;

    setWindowMap((prev) => {
      const existing = prev[id];
      if (!existing || !existing.isOpen || existing.isMaximized) return prev;

      const maxW = Math.max(minW, vp.width - existing.position.x);
      const maxH = Math.max(minH, vp.height - TASKBAR_HEIGHT - existing.position.y);

      return {
        ...prev,
        [id]: {
          ...existing,
          size: {
            width: clamp(size.width, minW, maxW),
            height: clamp(size.height, minH, maxH),
          },
        },
      };
    });
  }, []);

  const value = useMemo<DesktopContextValue>(
    () => ({
      viewMode,
      setViewMode,
      toggleViewMode,
      isMobile,
      windows,
      activeWindowId,
      isStartMenuOpen,
      setStartMenuOpen,
      toggleStartMenu,
      openWindow,
      closeWindow,
      focusWindow,
      minimizeWindow,
      toggleMaximizeWindow,
      toggleTaskbarWindow,
      moveWindow,
      resizeWindow,
    }),
    [
      viewMode,
      setViewMode,
      toggleViewMode,
      isMobile,
      windows,
      activeWindowId,
      isStartMenuOpen,
      toggleStartMenu,
      openWindow,
      closeWindow,
      focusWindow,
      minimizeWindow,
      toggleMaximizeWindow,
      toggleTaskbarWindow,
      moveWindow,
      resizeWindow,
    ]
  );

  return (
    <DesktopContext.Provider value={value}>{children}</DesktopContext.Provider>
  );
}

export function useDesktop(): DesktopContextValue {
  const ctx = useContext(DesktopContext);
  if (!ctx) {
    throw new Error("useDesktop must be used within a DesktopProvider");
  }
  return ctx;
}
