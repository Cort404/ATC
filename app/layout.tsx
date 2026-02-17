import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ATC Radio Trainer",
  description: "Practice air traffic control radio phraseology with AI grading",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cockpit-bg">
        {/* Nav */}
        <nav className="border-b border-cockpit-border bg-cockpit-panel/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="text-xl">✈️</span>
              <span className="font-bold text-white tracking-wide group-hover:text-cockpit-green transition-colors">
                ATC<span className="text-cockpit-green">Radio</span>
              </span>
              <span className="text-cockpit-muted text-xs hidden sm:block">Trainer</span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link
                href="/scenarios"
                className="text-gray-400 hover:text-cockpit-green transition-colors"
              >
                Scenarios
              </Link>
              <span className="text-cockpit-border">|</span>
              <span className="text-cockpit-muted text-xs">MVP v0.1</span>
            </div>
          </div>
        </nav>

        {/* Main content */}
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>

        {/* Footer */}
        <footer className="border-t border-cockpit-border mt-16 py-6">
          <div className="max-w-5xl mx-auto px-4 text-center text-cockpit-muted text-xs">
            For training purposes only. Not a substitute for official FAA training.
          </div>
        </footer>
      </body>
    </html>
  );
}
