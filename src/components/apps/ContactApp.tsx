"use client";

import { Check, Copy, ExternalLink, GitBranch, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import type { AppComponentProps } from "@/types";

export function ContactApp({ app }: AppComponentProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.contact.email);
        setCopied(true);
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const input = document.createElement("input");
      input.value = profile.contact.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
    } catch {
      // Ignore if clipboard is unavailable
    }
  };

  return (
    <div
      aria-label={app.title}
      className="flex min-h-full flex-col justify-between bg-bg p-5 text-text"
    >
      <div className="space-y-4">
        {/* Status Header */}
        <div className="rounded-xl border border-accent/25 bg-surface p-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
            <span className="font-code text-xs uppercase tracking-wider text-green-400">
              {profile.availability.label}
            </span>
          </div>
          <h2 className="mt-2 font-space-grotesk text-xl font-bold text-text">
            {profile.fullName}
          </h2>
          <p className="mt-1 font-lora text-sm italic text-muted">
            {profile.contact.tagline}
          </p>
        </div>

        {/* Email with Copy Button */}
        <div className="flex flex-col gap-2 rounded-xl border border-accent/25 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-bg text-accent">
              <Mail size={17} />
            </span>
            <div className="min-w-0">
              <p className="font-code text-[10px] uppercase tracking-widest text-muted">
                Email
              </p>
              <a
                href={`mailto:${profile.contact.email}`}
                className="block truncate font-lora text-sm text-text hover:text-accent hover:underline"
              >
                {profile.contact.email}
              </a>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-1.5 rounded border border-accent/35 bg-bg px-3 py-1.5 font-code text-xs text-text transition hover:border-accent hover:bg-surface2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-green-400" />
                  <span className="text-green-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} className="text-accent" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <a
              href={`mailto:${profile.contact.email}`}
              className="inline-flex items-center gap-1.5 rounded border border-accent bg-accent px-3 py-1.5 font-code text-xs font-semibold text-bg transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              Send
            </a>
          </div>
        </div>

        {/* Phone, LinkedIn, GitHub */}
        <div className="grid gap-3 sm:grid-cols-3">
          <a
            href={profile.contact.phoneHref}
            className="flex items-center gap-3 rounded-xl border border-accent/20 bg-surface p-3.5 transition hover:border-accent hover:bg-surface2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Phone size={16} className="shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="font-code text-[10px] uppercase tracking-widest text-muted">
                Phone
              </p>
              <p className="truncate font-lora text-xs text-text">
                {profile.contact.phone}
              </p>
            </div>
          </a>

          <a
            href={profile.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-2 rounded-xl border border-accent/20 bg-surface p-3.5 transition hover:border-accent hover:bg-surface2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#0a66c2] font-code text-[11px] font-bold text-white"
              >
                in
              </span>
              <div className="min-w-0">
                <p className="font-code text-[10px] uppercase tracking-widest text-muted">
                  LinkedIn
                </p>
                <p className="truncate font-lora text-xs text-text">
                  {profile.contact.linkedin.replace(/^https?:\/\/(www\.)?/, "")}
                </p>
              </div>
            </div>
            <ExternalLink size={12} className="shrink-0 text-muted" />
          </a>

          <a
            href={profile.contact.github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-2 rounded-xl border border-accent/20 bg-surface p-3.5 transition hover:border-accent hover:bg-surface2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <GitBranch size={16} className="shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="font-code text-[10px] uppercase tracking-widest text-muted">
                  GitHub
                </p>
                <p className="truncate font-lora text-xs text-text">
                  {profile.contact.github.replace(/^https?:\/\/(www\.)?/, "")}
                </p>
              </div>
            </div>
            <ExternalLink size={12} className="shrink-0 text-muted" />
          </a>
        </div>
      </div>

      <p className="mt-5 border-t border-accent/15 pt-3 text-center font-code text-[11px] text-muted">
        Based in {profile.location}
      </p>
    </div>
  );
}

export default ContactApp;
