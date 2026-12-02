"use client";

import type { AppComponentProps } from "@/types";

export function PlaceholderApp({ app }: AppComponentProps) {
  const Icon = app.icon;

  return (
    <div className="flex h-full flex-col justify-between bg-[#f4f3ee] p-5 text-[#1f2937] font-xp">
      <div>
        <div className="flex items-start gap-3 border-b border-[#d4d0c8] pb-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-black/15 text-white shadow-sm"
            style={{ backgroundColor: app.iconBg }}
          >
            <Icon size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0a246a]">{app.title}</h2>
            <p className="mt-0.5 text-xs text-[#4b5563]">{app.description}</p>
          </div>
        </div>

        <div className="mt-4 rounded border border-[#aca899] bg-white p-4 shadow-inner">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0054e3]">
            Vithaha.OS Window Ready
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#374151]">
            This is the placeholder container for <strong>{app.title}</strong>. Window
            dragging, resizing, focus stacking, minimize/maximize controls, and taskbar
            integration are active.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#d4d0c8] pt-3 text-[11px] text-[#6b7280]">
        <span>Module ID: {app.id}</span>
        <span>XP Shell · Step 2</span>
      </div>
    </div>
  );
}

export default PlaceholderApp;
