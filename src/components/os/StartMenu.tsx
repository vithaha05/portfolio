"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GitBranch, Mail, ScrollText } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { TASKBAR_HEIGHT, useDesktop } from "@/context/DesktopContext";
import { apps } from "@/data/apps";
import { profile } from "@/data/profile";

export function StartMenu() {
  const {
    isStartMenuOpen,
    setStartMenuOpen,
    openWindow,
    toggleViewMode,
  } = useDesktop();
  const prefersReducedMotion = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isStartMenuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-start-button="true"]')) return;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setStartMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStartMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isStartMenuOpen, setStartMenuOpen]);

  return (
    <AnimatePresence>
      {isStartMenuOpen && (
        <motion.div
          style={{ bottom: TASKBAR_HEIGHT }}
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.14 }}
          className="fixed left-0 z-[9990] w-[min(94vw,390px)]"
        >
          <div
            ref={menuRef}
            className="overflow-hidden rounded-tr-lg border-2 border-[#0046c7] bg-white shadow-[4px_-4px_24px_rgba(0,0,0,0.45)] font-xp"
          >
          {/* User Banner */}
          <div className="xp-titlebar-active flex items-center gap-3 border-b border-[#08318f] px-3 py-2.5">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded border-2 border-white/85 shadow">
              <Image
                src={profile.avatar}
                alt={profile.fullName}
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
                {profile.fullName}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#dbeafe]">
                {profile.availability.shortLabel} · Vithaha.OS
              </p>
            </div>
          </div>

          {/* Two Columns (valid ARIA menu containing only groups & menuitems) */}
          <div
            role="menu"
            aria-label="Start menu"
            className="grid grid-cols-1 sm:grid-cols-[1.25fr_1fr]"
          >
            {/* Left Column: Apps */}
            <div
              role="group"
              aria-label="Programs"
              className="border-b border-[#d4d0c8] bg-white p-2 sm:border-b-0 sm:border-r sm:border-[#95bdee]"
            >
              <p
                aria-hidden="true"
                className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#4b5563]"
              >
                Programs
              </p>
              <div role="none" className="space-y-0.5">
                {apps.map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      role="menuitem"
                      onClick={() => openWindow(app.id)}
                      className="flex w-full items-center gap-2.5 rounded px-2 py-2 text-left text-xs text-[#111827] transition hover:bg-[#2f71cd] hover:text-white focus-visible:bg-[#2f71cd] focus-visible:text-white focus-visible:outline-none"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-black/15 text-white shadow-sm"
                        style={{ backgroundColor: app.iconBg }}
                      >
                        <Icon size={15} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">
                          {app.shortTitle}
                        </span>
                        <span className="block truncate text-[10px] opacity-75">
                          {app.title}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Links & Classic View */}
            <div
              role="group"
              aria-label="Connect and Places"
              className="flex flex-col justify-between bg-[var(--xp-start-right-bg)] p-2"
            >
              <div role="none" className="space-y-1">
                <p
                  aria-hidden="true"
                  className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#1e3a8a]"
                >
                  Connect & Places
                </p>

                <a
                  role="menuitem"
                  href={`mailto:${profile.contact.email}`}
                  onClick={() => setStartMenuOpen(false)}
                  className="flex items-center gap-2 rounded px-2 py-1.5 text-xs font-semibold text-[#0a246a] transition hover:bg-[#2f71cd] hover:text-white focus-visible:bg-[#2f71cd] focus-visible:text-white focus-visible:outline-none"
                >
                  <Mail size={14} />
                  <span>Email</span>
                </a>

                <a
                  role="menuitem"
                  href={profile.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setStartMenuOpen(false)}
                  className="flex items-center gap-2 rounded px-2 py-1.5 text-xs font-semibold text-[#0a246a] transition hover:bg-[#2f71cd] hover:text-white focus-visible:bg-[#2f71cd] focus-visible:text-white focus-visible:outline-none"
                >
                  <GitBranch size={14} />
                  <span>GitHub</span>
                </a>

                <a
                  role="menuitem"
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setStartMenuOpen(false)}
                  className="flex items-center gap-2 rounded px-2 py-1.5 text-xs font-semibold text-[#0a246a] transition hover:bg-[#2f71cd] hover:text-white focus-visible:bg-[#2f71cd] focus-visible:text-white focus-visible:outline-none"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#0a66c2] text-[9px] font-bold leading-none text-white"
                  >
                    in
                  </span>
                  <span>LinkedIn</span>
                </a>
              </div>

              <div
                role="none"
                className="mt-3 border-t border-[var(--xp-start-right-border)] pt-2"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={toggleViewMode}
                  className="flex w-full items-center gap-2 rounded border border-[#6e9be0] bg-white/80 px-2 py-2 text-left text-xs font-bold text-[#0a246a] shadow-sm transition hover:bg-[#2f71cd] hover:text-white focus-visible:bg-[#2f71cd] focus-visible:text-white focus-visible:outline-none"
                >
                  <ScrollText size={14} />
                  <span>Classic View</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between border-t border-[#1e40af] bg-gradient-to-b from-[#3c83ea] to-[#1f56c5] px-3 py-1.5 text-[11px] text-white">
            <span className="truncate font-semibold">{profile.location}</span>
            <span className="opacity-85">vithaha.os</span>
          </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
