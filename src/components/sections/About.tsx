"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { SectionShell } from "@/components/SectionShell";
import { profile } from "@/data/profile";

export function About() {
  const primaryEducation = profile.education[0];
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6 },
    },
  };

  const rightVariants = {
    hidden: { opacity: 0, x: 30 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <SectionShell id="about" eyebrow="About me" title="The story behind the code">
      <motion.div
        className="grid gap-12 lg:grid-cols-[1fr_1.2fr]"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        {/* LEFT: Photo + Bio */}
        <motion.div variants={itemVariants} className="flex flex-col items-center lg:items-start">
          {/* Photo */}
          <div className="relative w-64 h-64 mx-auto lg:mx-0">
            {/* Outer gold ring */}
            <div className="absolute inset-0 rounded-full border-2 border-amber-400/40 scale-110 animate-pulse" />
            {/* Gold glow behind */}
            <div className="absolute inset-0 rounded-full bg-amber-400/10 blur-xl scale-125" />
            {/* The actual photo */}
            <Image
              src={profile.avatar}
              alt={profile.fullName}
              fill
              sizes="256px"
              quality={100}
              className="rounded-full object-cover object-center border-2 border-amber-400/30"
              priority
            />
          </div>

          {/* Name & Role */}
          <h3 className="font-space-grotesk text-3xl font-bold text-text">{profile.firstName}</h3>
          <p className="font-lora italic text-muted">{profile.subtitle}</p>

          {/* Bio */}
          <p className="mt-6 max-w-sm font-lora text-lg leading-7 text-muted">
            {profile.bio}
          </p>
        </motion.div>

        {/* RIGHT: Stats + Education */}
        <motion.div variants={rightVariants} className="flex flex-col gap-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {profile.stats.map((stat) => (
              <motion.div
                key={stat.id}
                className="border-l-4 border-accent bg-surface p-5"
                whileHover={{ y: -4 }}
              >
                <p className="font-space-grotesk text-4xl font-bold text-accent">{stat.number}</p>
                <p className="mt-1 font-code text-sm text-muted">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Education Card */}
          <motion.div
            className="border border-accent/30 bg-surface p-6"
            whileHover={{ borderColor: "rgba(245, 158, 11, 0.6)" }}
          >
            <p className="font-code text-xs uppercase tracking-[0.15em] text-accent">Education</p>
            <p className="mt-3 font-space-grotesk font-semibold text-text">
              {primaryEducation.degree}
            </p>
            <p className="mt-1 font-lora text-muted">{primaryEducation.institution}</p>
            <div className="mt-3 flex items-center justify-between border-t border-accent/20 pt-3">
              <span className="font-code text-xs text-muted">{primaryEducation.year}</span>
              <span className="font-code font-semibold text-accent">{primaryEducation.grade}</span>
            </div>
          </motion.div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <motion.a
              href={`mailto:${profile.contact.email}`}
              className="border border-accent/30 bg-surface p-4 transition hover:border-accent hover:bg-surface2"
              whileHover={{ y: -2 }}
            >
              <p className="font-code text-xs uppercase tracking-[0.1em] text-muted">Email</p>
              <p className="mt-1 font-lora text-text">{profile.contact.email}</p>
            </motion.a>
            <motion.a
              href={profile.contact.phoneHref}
              className="border border-accent/30 bg-surface p-4 transition hover:border-accent hover:bg-surface2"
              whileHover={{ y: -2 }}
            >
              <p className="font-code text-xs uppercase tracking-[0.1em] text-muted">Phone</p>
              <p className="mt-1 font-lora text-text">{profile.contact.phone}</p>
            </motion.a>
          </div>
        </motion.div>
      </motion.div>
    </SectionShell>
  );
}
