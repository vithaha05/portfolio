"use client";

import { CustomCursor } from "@/components/CustomCursor";
import { Navbar } from "@/components/Navbar";
import { ScrollProgress } from "@/components/ScrollProgress";
import { DesktopShell } from "@/components/os/DesktopShell";
import { About } from "@/components/sections/About";
import { Activities } from "@/components/sections/Activities";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Hero } from "@/components/sections/Hero";
import { Now } from "@/components/sections/Now";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { DesktopProvider, useDesktop } from "@/context/DesktopContext";

function PortfolioView() {
  const { viewMode, setViewMode } = useDesktop();

  if (viewMode === "classic") {
    return (
      <div className="classic-view-root">
        <ScrollProgress />
        <CustomCursor />
        <Navbar onSwitchToOS={() => setViewMode("os")} />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Education />
          <Activities />
          <Now />
          <Contact />
        </main>
      </div>
    );
  }

  return <DesktopShell />;
}

export function PortfolioRoot() {
  return (
    <DesktopProvider>
      <PortfolioView />
    </DesktopProvider>
  );
}
