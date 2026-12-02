import type { Metadata } from "next";
import "./globals.css";
import { ScrollProgress } from "@/components/ScrollProgress";
import { CustomCursor } from "@/components/CustomCursor";
import { profile } from "@/data/profile";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL("https://vithahaselvi.dev"),
  title: `${profile.fullName} — ${profile.title}`,
  description: profile.heroSummary,
  keywords: [
    profile.fullName,
    "ML Developer",
    "AI Developer",
    "Data Analyst",
    "Machine Learning",
    "Portfolio",
  ],
  authors: [{ name: profile.fullName, url: profile.contact.github }],
  creator: profile.fullName,
  openGraph: {
    title: `${profile.fullName} — ${profile.title}`,
    description:
      "Projects in financial analytics, fraud detection, RAG systems, predictive maintenance, mental health AI, and data engineering.",
    url: "https://vithahaselvi.dev",
    siteName: `${profile.fullName} Portfolio`,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.fullName} — ${profile.title}`,
    description: `${profile.title}. ${profile.availability.label}.`,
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
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${fontVariables} antialiased`}>
        <ScrollProgress />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
