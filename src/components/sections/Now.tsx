"use client";

import { motion } from "framer-motion";
import { SectionShell } from "@/components/SectionShell";
import { profile } from "@/data/profile";
import type { NowItem } from "@/types";

const toneStyles: Record<
  NowItem["tone"],
  { border: string; dot: string; label: string }
> = {
  amber: {
    border: "border-accent/20",
    dot: "bg-accent",
    label: "text-accent",
  },
  green: {
    border: "border-green-500/30",
    dot: "bg-green-500",
    label: "text-green-500",
  },
  orange: {
    border: "border-accent2/30",
    dot: "bg-accent2",
    label: "text-accent2",
  },
};

export function Now() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <SectionShell id="now" eyebrow="Currently" title="What I'm focused on">
      <motion.div
        className="mx-auto max-w-2xl space-y-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        {profile.now.map((item) => {
          const styles = toneStyles[item.tone];
          return (
            <motion.div
              key={item.id}
              variants={itemVariants}
              className={`flex gap-4 border ${styles.border} bg-surface p-6`}
            >
              <div
                className={`mt-1 h-3 w-3 rounded-full ${styles.dot} flex-shrink-0 ${
                  item.pulse ? "animate-pulse" : ""
                }`}
              />
              <div>
                <p
                  className={`font-code text-xs uppercase tracking-[0.15em] ${styles.label}`}
                >
                  {item.label}
                </p>
                <p className="mt-2 font-lora text-text">{item.text}</p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </SectionShell>
  );
}
