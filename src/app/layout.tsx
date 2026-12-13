import type { Metadata, Viewport } from "next";
import { Fraunces, Hanken_Grotesk } from "next/font/google";

import { Suspense } from "react";

import { BottomNav, BottomNavFallback } from "@/shared/layout/bottom-nav";
import { Sidebar } from "@/shared/layout/sidebar";
import { GenrePills } from "@/shared/layout/sidebar-genres";
import { SiteFooter } from "@/shared/layout/site-footer";
import { TopBar } from "@/shared/layout/top-bar";
import { MotionProvider } from "@/shared/motion/motion-provider";
import { site } from "@/shared/lib/site";

import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${site.name} — Nonton anime sub Indo`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { siteName: site.name, type: "website", locale: "id_ID" },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
};

function MoreGenres() {
  return (
    <section className="mt-6">
      <h2 className="eyebrow mb-3 text-[0.68rem]">Genre populer</h2>
      <Suspense fallback={<div className="h-20" />}>
        <GenrePills limit={10} />
      </Suspense>
    </section>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fraunces.variable} ${hanken.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#konten"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Langsung ke konten
        </a>
        <MotionProvider>
          <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
            <Sidebar />
            <div className="flex min-h-dvh min-w-0 flex-col">
              <TopBar />
              <main id="konten" className="flex-1">
                {children}
              </main>
              <SiteFooter />
              <div aria-hidden className="h-28 lg:hidden" />
            </div>
          </div>
          {/* usePathname pada rute dinamis adalah data runtime: beri fallback statis. */}
          <Suspense fallback={<BottomNavFallback more={<MoreGenres />} />}>
            <BottomNav more={<MoreGenres />} />
          </Suspense>
        </MotionProvider>
      </body>
    </html>
  );
}
