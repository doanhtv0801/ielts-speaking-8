import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SessionProvider } from "@/components/providers/session-provider";
import { Toaster } from "@/components/ui/sonner";

// Deliberately using the system font stack (see globals.css --font-sans)
// rather than next/font/google — no external font download at build/dev
// time, works fully offline, and keeps this premium-but-plain per spec
// section 38 without adding a network dependency.

export const metadata: Metadata = {
  title: "IELTS Speaking 8.0 — Mission365",
  description: "Your AI IELTS Speaking coach. Speak daily, get real feedback, reach Band 8.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <SessionProvider>
            {children}
            <Toaster position="top-right" richColors />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
