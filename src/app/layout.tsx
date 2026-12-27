import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  metadataBase: new URL("https://www.metalmerchindex.com"),
  title: {
    default: "Official Underground Metal Vinyl & Merch Directory",
    template: "%s",
  },
  description:
    "Direct links to official label stores for underground metal vinyl, merch, CDs, and patches. No resellers. No bloat.",
  verification: {
    google: "K5oYPqz1me_UN-AGcO6n_eZqaXJx5t4rXL900vKHuxc",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-zinc-100">
        <header className="border-b border-zinc-900">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
            <Link href="/" className="group">
              <span className="block text-[10px] uppercase tracking-[0.28em] text-red-400/90">
                Underground directory
              </span>
              <span className="block text-lg font-semibold tracking-tight text-zinc-50 group-hover:text-white">
                Metal Vinyl & Merch
              </span>
            </Link>
            <nav
              aria-label="Primary"
              className="flex items-center gap-5 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400"
            >
              <Link href="/" className="hover:text-zinc-100">
                Directory
              </Link>
              <Link href="/merch" className="hover:text-zinc-100">
                Merch
              </Link>
              <Link href="/tours" className="hover:text-zinc-100">
                Tours
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <footer className="border-t border-zinc-900">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
            <span>Direct-to-label underground metal catalog.</span>
            <span>Links open official distros. No affiliate storefront.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
