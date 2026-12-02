"use client";

import { Menu, Monitor, X } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "@/data/profile";

interface NavbarProps {
  onSwitchToOS?: () => void;
}

const links = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#now", label: "Now" },
  { href: "#contact", label: "Contact" },
];

export function Navbar({ onSwitchToOS }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Find active section
      const sections = links.map((link) => link.href.substring(1));
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100) {
            setActiveSection(section);
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-accent/10 transition-all duration-300 ${
        isScrolled
          ? "bg-bg/85 backdrop-blur-[16px]"
          : "bg-bg border-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#home"
          className="group flex items-center gap-2"
        >
          <span className="grid h-10 w-10 place-items-center border border-accent/30 bg-surface font-code text-sm font-semibold text-text transition group-hover:border-accent group-hover:bg-surface2">
            {profile.monogram}
          </span>
          <span className="hidden font-code text-xs uppercase tracking-[0.24em] text-muted sm:inline">
            Portfolio
          </span>
          <span className="sr-only"> — {profile.fullName} home</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.href}
                href={link.href}
                className={`font-code text-sm transition relative ${
                  isActive
                    ? "text-accent font-semibold"
                    : "text-muted hover:text-text"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 bg-accent" style={{ width: `${link.label.length * 8}px` }} />
                )}
              </a>
            );
          })}
          {onSwitchToOS && (
            <button
              type="button"
              onClick={onSwitchToOS}
              className="inline-flex items-center gap-1.5 border border-accent/40 bg-surface px-3 py-1.5 font-code text-xs font-semibold text-accent transition hover:border-accent hover:bg-surface2"
            >
              <Monitor size={14} />
              Vithaha.OS
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {onSwitchToOS && (
            <button
              type="button"
              onClick={onSwitchToOS}
              className="inline-flex h-10 items-center gap-1.5 border border-accent/40 bg-surface px-3 font-code text-xs font-semibold text-accent transition hover:border-accent hover:bg-surface2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Monitor size={14} />
              <span>Vithaha.OS</span>
            </button>
          )}
          <button
            type="button"
            className="grid h-10 w-10 place-items-center border border-accent/30 text-text transition hover:border-accent"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="border-t border-accent/10 bg-bg px-5 py-4 md:hidden">
          <div className="mx-auto grid max-w-6xl gap-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="border border-accent/20 bg-surface px-4 py-3 font-code text-sm text-muted transition hover:border-accent hover:bg-surface2 hover:text-text"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
            {onSwitchToOS && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSwitchToOS();
                }}
                className="flex items-center justify-center gap-2 border border-accent bg-accent/15 px-4 py-3 font-code text-sm font-semibold text-accent transition hover:bg-accent/25"
              >
                <Monitor size={15} />
                Switch to Vithaha.OS
              </button>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
