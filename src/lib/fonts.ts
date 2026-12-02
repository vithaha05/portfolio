import localFont from "next/font/local";

export const spaceGrotesk = localFont({
  src: "../app/fonts/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  style: "normal",
  variable: "--font-space-grotesk",
  display: "swap",
});

export const firaCode = localFont({
  src: "../app/fonts/fira-code-latin-wght-normal.woff2",
  weight: "300 700",
  style: "normal",
  variable: "--font-fira-code",
  display: "swap",
});

export const lora = localFont({
  src: [
    {
      path: "../app/fonts/lora-latin-wght-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../app/fonts/lora-latin-wght-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-lora",
  display: "swap",
});

/**
 * Combined CSS variable classes applied to <body> in layout.tsx.
 * Add new OS/HUD fonts above and append `.variable` here.
 */
export const fontVariables = [
  spaceGrotesk.variable,
  firaCode.variable,
  lora.variable,
].join(" ");
