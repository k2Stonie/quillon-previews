import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "optional",
});

const sans = Archivo({
  variable: "--font-sans",
  subsets: ["latin"],
  // "optional": never swap fonts after first paint (no layout shift, no LCP re-paint).
  display: "optional",
});

// Every page is private: never indexed, never followed. next.config.ts also
// sends X-Robots-Tag on every response and app/robots.ts disallows all.
export const metadata: Metadata = {
  title: { default: "Preview", template: "%s · Preview" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
