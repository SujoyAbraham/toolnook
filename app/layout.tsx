import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { themeInitScript } from "@/components/layout/ThemeToggle";

// One family for body and headings; the variables are assigned in globals.css.
const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
});
// Code / monospace surfaces.
const mono = JetBrains_Mono({
  variable: "--font-mono-src",
  subsets: ["latin"],
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.toolnook.app"),
  title: {
    default: "ToolNook — Everyday Tools for Work, Code & Life",
    template: "%s — ToolNook",
  },
  description:
    "Online tools for developers, documents, AI, images, finance and everyday productivity. No sign-up required.",
  // The image shown when a link is shared. Titles and descriptions come from each page.
  openGraph: {
    type: "website",
    siteName: "ToolNook",
    images: [{ url: "/toolnook-image.jpg", width: 1200, height: 630, alt: "ToolNook: A little nook. A lot of power." }],
  },
  twitter: { card: "summary_large_image", images: ["/toolnook-image.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${grotesk.variable} ${mono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
