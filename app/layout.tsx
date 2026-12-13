import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ScenicBackground } from "@/components/scenic-background";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "India Trip Planner",
  description: "Create a day-by-day plan for your trip across India.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="isolate min-h-full flex flex-col">
        <ScenicBackground />
        {children}
        <footer className="mt-auto bg-slate-950/75 px-6 py-4 text-center text-sm text-slate-300">
          Powered by Sweta
        </footer>
      </body>
    </html>
  );
}
