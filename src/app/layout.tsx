import type { Metadata } from "next";
import "./globals.css";
import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site";
import { skillCategories } from "@/data/skills";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.title,
  description: siteConfig.description,
  alternates: {
    canonical: siteConfig.url,
  },
  keywords: [
    profile.fullName,
    siteConfig.shortName,
    profile.title,
    "AI Developer",
    "Data Analyst",
    "Machine Learning",
    "PSG College of Technology",
    "InsightsBricks AI",
    "Portfolio",
  ],
  authors: [{ name: profile.fullName, url: profile.contact.github }],
  creator: profile.fullName,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: `${profile.heroSummary} ${profile.availability.label}.`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    url: siteConfig.url,
    image: `${siteConfig.url}${profile.avatar}`,
    email: `mailto:${profile.contact.email}`,
    telephone: profile.contact.phone,
    jobTitle: profile.title,
    description: profile.heroSummary,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
      addressCountry: "IN",
    },
    worksFor: profile.experience[0]
      ? {
          "@type": "Organization",
          name: profile.experience[0].organization,
        }
      : undefined,
    alumniOf: profile.education[0]
      ? {
          "@type": "CollegeOrUniversity",
          name: profile.education[0].institution,
        }
      : undefined,
    knowsAbout: skillCategories.flatMap((category) => category.skills),
    sameAs: [profile.contact.github, profile.contact.linkedin],
  };

  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${fontVariables} antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
