import type { Metadata } from "next";
import { Fraunces, Schibsted_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { AppFrame } from "@/components/app-frame";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display-g",
});
const ui = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-ui-g" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-mono-g",
});

export const metadata: Metadata = {
  title: "Rezie QA Laboratory",
  description:
    "Requirements-first QA lab for Rezie claims workspace — RTM, golden fixture CLM-458799, live probes, defect register.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} ${mono.variable}`}>
      <body>
        <div className="grain" />
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
