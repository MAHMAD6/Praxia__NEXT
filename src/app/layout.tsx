import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "PRAXIA", template: "%s · PRAXIA" },
  description: "Solar project execution: plans, field updates, progress and issues.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f6f5f1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`}>
      <body className="flex flex-col min-block-dvh">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
