import { Geist, Geist_Mono, Unbounded } from "next/font/google";

// Downloaded at build and self-hosted: no runtime request to Google.
export const display = Unbounded({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--nf-display",
  display: "swap",
});

export const sans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--nf-sans",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--nf-mono",
  display: "swap",
});
