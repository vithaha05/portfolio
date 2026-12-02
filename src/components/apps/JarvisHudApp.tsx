"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Send, Terminal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDesktop } from "@/context/DesktopContext";
import { apps } from "@/data/apps";
import { profile } from "@/data/profile";
import { skillCategories } from "@/data/skills";
import {
  createDefaultJarvisContext,
  getJarvisGreeting,
  JARVIS_QUICK_COMMANDS,
  queryJarvis,
  type JarvisAction,
  type JarvisResponse,
} from "@/lib/jarvisEngine";
import type { AppComponentProps } from "@/types";

interface ChatMessage {
  id: string;
  sender: "jarvis" | "user";
  fullText: string;
  displayedText: string;
  suggestions?: string[];
  actions?: JarvisAction[];
}

export function JarvisHudApp({ app }: AppComponentProps) {
  const { openWindow } = useDesktop();
  const prefersReducedMotion = useReducedMotion();

  const context = useMemo(
    () =>
      createDefaultJarvisContext(
        apps.map(({ id, title, shortTitle, description }) => ({
          id,
          title,
          shortTitle,
          description,
        }))
      ),
    []
  );

  const initialGreeting = useMemo(() => getJarvisGreeting(context), [context]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "greeting",
      sender: "jarvis",
      fullText: initialGreeting.text,
      displayedText: initialGreeting.text,
      suggestions: initialGreeting.suggestions,
      actions: initialGreeting.actions,
    },
  ]);

  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [containerWidth, setContainerWidth] = useState(660);

  const containerRef = useRef<HTMLDivElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Observe container width for narrow-window reflow (status panel stacks below chat)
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

  const lastMessage = messages[messages.length - 1];
  const lastMessageId = lastMessage?.id;
  const lastMessageIsComplete =
    !lastMessage ||
    lastMessage.sender !== "jarvis" ||
    lastMessage.displayedText.length >= lastMessage.fullText.length;

  // Typing animation for the newest Jarvis message (respects prefers-reduced-motion)
  useEffect(() => {
    if (lastMessageIsComplete) {
      return;
    }

    if (prefersReducedMotion) {
      setMessages((prev) =>
        prev.map((m, idx) =>
          idx === prev.length - 1 ? { ...m, displayedText: m.fullText } : m
        )
      );
      return;
    }

    const fullLen = lastMessage?.fullText.length ?? 0;
    const stepSize = Math.max(2, Math.ceil(fullLen / 24));
    const timer = window.setInterval(() => {
      setMessages((prev) => {
        const idx = prev.length - 1;
        const current = prev[idx];
        if (!current || current.displayedText.length >= current.fullText.length) {
          window.clearInterval(timer);
          return prev;
        }
        const nextLen = Math.min(
          current.fullText.length,
          current.displayedText.length + stepSize
        );
        return prev.map((m, i) =>
          i === idx
            ? { ...m, displayedText: m.fullText.slice(0, nextLen) }
            : m
        );
      });
    }, 14);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastMessageId, lastMessageIsComplete, prefersReducedMotion]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages.length]);

  const maxSkills = useMemo(
    () =>
      Math.max(1, ...skillCategories.map((category) => category.skills.length)),
    []
  );

  const runAction = (action: JarvisAction) => {
    if (action.type === "open_window") {
      openWindow(action.windowId, action.initialProps);
    }
  };

  const submitQuery = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed || isProcessing) return;

    setInput("");
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryCursor(-1);
    setIsProcessing(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      fullText: trimmed,
      displayedText: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const res: JarvisResponse = await queryJarvis(trimmed, context);

      const jarvisMsg: ChatMessage = {
        id: `j-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        sender: "jarvis",
        fullText: res.text,
        displayedText: prefersReducedMotion ? res.text : "",
        suggestions: res.suggestions,
        actions: res.actions,
      };

      setMessages((prev) => [...prev, jarvisMsg]);

      // Auto-trigger OS actions when user issued an explicit open command
      if (res.matchedIntent === "open_target" && res.actions) {
        for (const action of res.actions) {
          runAction(action);
        }
      }
    } catch {
      const errorText = "Telemetry query failed. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `j-err-${Date.now()}`,
          sender: "jarvis",
          fullText: errorText,
          displayedText: errorText,
        },
      ]);
    } finally {
      setIsProcessing(false);
    }

    inputRef.current?.focus();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      if (history.length === 0) return;
      e.preventDefault();
      const nextCursor = Math.min(history.length - 1, historyCursor + 1);
      setHistoryCursor(nextCursor);
      setInput(history[nextCursor]);
    } else if (e.key === "ArrowDown") {
      if (historyCursor < 0) return;
      e.preventDefault();
      const nextCursor = historyCursor - 1;
      setHistoryCursor(nextCursor);
      setInput(nextCursor >= 0 ? history[nextCursor] : "");
    }
  };

  const isNarrow = containerWidth < 620;

  return (
    <div
      ref={containerRef}
      aria-label={app.title}
      className="flex h-full min-h-full flex-col bg-[#080b10] font-code text-text"
    >
      {/* Top HUD Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/25 bg-[#0c1118] px-4 py-2 text-[11px]">
        <div className="flex items-center gap-2 text-cyan-300">
          <Terminal size={13} className="text-cyan-400" />
          <span className="font-semibold tracking-wider">
            J.A.R.V.I.S. // OFFLINE TELEMETRY CORE
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted">
          <span className="inline-flex items-center gap-1.5 text-green-400">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
            {profile.availability.shortLabel}
          </span>
          <span>MODULES: {apps.length}</span>
        </div>
      </div>

      {/* Main Split: Terminal + System Status (stacks on narrow widths) */}
      <div
        className={`flex flex-1 overflow-hidden ${
          isNarrow ? "flex-col overflow-y-auto" : "flex-row"
        }`}
      >
        {/* Chat / Terminal Area */}
        <section
          data-testid="jarvis-chat-pane"
          aria-label="Jarvis Terminal"
          className={`flex flex-col ${
            isNarrow ? "min-h-[290px] w-full flex-1" : "flex-1 overflow-hidden"
          }`}
        >
          {/* Quick-command chips */}
          <div className="flex flex-wrap gap-1.5 border-b border-cyan-500/15 bg-[#0b1017] px-3 py-2">
            {JARVIS_QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => submitQuery(cmd)}
                className="rounded border border-cyan-500/30 bg-[#0e1621] px-2 py-1 text-[10px] text-cyan-200 transition hover:border-amber-400/70 hover:text-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Message Feed */}
          <div
            role="log"
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-lg border p-3 ${
                  msg.sender === "user"
                    ? "ml-6 border-amber-500/30 bg-[#17130d] text-amber-100"
                    : "mr-4 border-cyan-500/25 bg-[#0d141d] text-cyan-50"
                }`}
              >
                <p className="mb-1 text-[10px] uppercase tracking-widest opacity-70">
                  {msg.sender === "user" ? "USER@VITHAHA.OS" : "J.A.R.V.I.S."}
                </p>
                <p className="whitespace-pre-line leading-relaxed">
                  {msg.displayedText}
                </p>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.actions.map((action) => (
                      <button
                        key={`${msg.id}-${action.label}`}
                        type="button"
                        onClick={() => runAction(action)}
                        className="inline-flex items-center gap-1 rounded border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                      >
                        <span>{action.label}</span>
                        <ArrowUpRight size={12} />
                      </button>
                    ))}
                  </div>
                )}

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-cyan-500/15 pt-2">
                    {msg.suggestions.map((suggestion) => (
                      <button
                        key={`${msg.id}-${suggestion}`}
                        type="button"
                        onClick={() => submitQuery(suggestion)}
                        className="rounded border border-cyan-500/25 bg-[#080c12] px-2 py-0.5 text-[10px] text-cyan-300 transition hover:border-cyan-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {/* Prompt Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(input);
            }}
            className="flex items-center gap-2 border-t border-cyan-500/25 bg-[#0c1118] px-3 py-2.5"
          >
            <span className="flex items-center gap-1 text-xs font-bold text-cyan-400">
              <span>&gt;</span>
              <span
                aria-hidden="true"
                className={`inline-block h-3.5 w-1.5 bg-cyan-400 ${
                  prefersReducedMotion ? "" : "animate-pulse"
                }`}
              />
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Ask Jarvis (e.g. 'RAG projects', 'open projects')..."
              aria-label="Jarvis command input"
              className="min-w-0 flex-1 bg-transparent text-xs text-text placeholder:text-muted/70 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isProcessing}
              aria-label="Run command"
              className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <Send size={12} />
              <span>Run</span>
            </button>
          </form>
        </section>

        {/* System Status Panel (moves below chat on narrow windows) */}
        <aside
          data-testid="jarvis-status-pane"
          aria-label="System Status HUD"
          className={`flex flex-col justify-between bg-[#0a0f16] p-3.5 ${
            isNarrow
              ? "w-full border-t border-cyan-500/25"
              : "w-56 shrink-0 overflow-y-auto border-l border-cyan-500/25"
          }`}
        >
          <div>
            <p className="text-[10px] uppercase tracking-widest text-cyan-400">
              System Status
            </p>

            {/* Animated SVG Rings & Reticle */}
            <div className="my-3 flex items-center justify-center">
              <div className="relative h-28 w-28">
                <svg
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                  className="h-full w-full"
                >
                  {/* Static outer tick ring */}
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="rgba(34,211,238,0.22)"
                    strokeWidth="1"
                  />
                  {/* Reticle crosshairs */}
                  <path
                    d="M60 4V14M60 106V116M4 60H14M106 60H116"
                    stroke="rgba(245,158,11,0.55)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />

                  {/* Outer rotating cyan arc ring */}
                  <motion.g
                    style={{ originX: "60px", originY: "60px" }}
                    animate={
                      prefersReducedMotion ? undefined : { rotate: 360 }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 18, repeat: Infinity, ease: "linear" }
                    }
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2"
                      strokeDasharray="55 24 18 24"
                      strokeOpacity="0.8"
                    />
                  </motion.g>

                  {/* Inner counter-rotating amber ring */}
                  <motion.g
                    style={{ originX: "60px", originY: "60px" }}
                    animate={
                      prefersReducedMotion ? undefined : { rotate: -360 }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 12, repeat: Infinity, ease: "linear" }
                    }
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="33"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeDasharray="30 16"
                      strokeOpacity="0.85"
                    />
                  </motion.g>

                  {/* Core node */}
                  <circle
                    cx="60"
                    cy="60"
                    r="11"
                    fill="rgba(34,211,238,0.14)"
                    stroke="#22d3ee"
                    strokeWidth="1.5"
                  />
                  <circle cx="60" cy="60" r="3.5" fill="#F59E0B" />
                </svg>
              </div>
            </div>

            {/* Skill Category Gauges derived from src/data/skills.ts */}
            <div className="space-y-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted">
                Skill Matrix
              </p>
              {skillCategories.map((category) => {
                const pct = Math.round(
                  (category.skills.length / maxSkills) * 100
                );
                return (
                  <div key={category.title} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-cyan-100">{category.title}</span>
                      <span className="text-amber-400">
                        {category.skills.length}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#16202e]">
                      <motion.div
                        initial={{ width: prefersReducedMotion ? `${pct}%` : 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.7,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-400"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 border-t border-cyan-500/20 pt-2.5 text-[10px] text-muted">
            <p className="truncate text-cyan-200">{profile.firstName}</p>
            <p className="truncate">{profile.location}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default JarvisHudApp;
