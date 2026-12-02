import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/content/site.ts";
import { display, mono, sans } from "./fonts";
import "@/styles/tokens.css";
import "@/styles/site.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          {site.skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
