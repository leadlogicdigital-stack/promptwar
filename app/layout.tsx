import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "PrepPal — Your Cooking To-Do Planner",
  description:
    "Answer a few questions about your day and get a personal breakfast, lunch, and dinner plan with a grocery list, smart substitutions, and budget feasibility.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <header className="border-b border-emerald-900/10 dark:border-emerald-100/10">
          <div className="mx-auto flex w-full max-w-4xl items-center gap-2 px-4 py-4">
            <span aria-hidden="true" className="text-2xl">
              🥕
            </span>
            <span className="text-lg font-semibold tracking-tight">
              PrepPal
            </span>
            <span className="ml-auto text-sm text-emerald-700 dark:text-emerald-400">
              Cooking To-Do Planner
            </span>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-emerald-900/10 px-4 py-6 text-center text-sm text-zinc-500 dark:border-emerald-100/10">
          Built for PromptWars · Plans are estimates — adjust to taste.
        </footer>
      </body>
    </html>
  );
}
