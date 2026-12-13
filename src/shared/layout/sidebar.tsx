import Link from "next/link";
import { Suspense } from "react";

import { ResumeList } from "@/shared/history/resume";
import { Logo, LogoMark } from "./logo";
import { SideNav, SideNavFallback } from "./side-nav";
import { GenrePills } from "./sidebar-genres";

export function Sidebar() {
  return (
    <aside className="no-scrollbar sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-[#0e0e10] px-4 py-6 lg:flex">
      <Link href="/" aria-label="Roxilius·Anime, ke beranda" className="flex items-center gap-2.5 px-1.5">
        <LogoMark className="size-8 shadow-[0_0_0_1px_var(--border)]" />
        <Logo className="text-[1.3rem]" />
      </Link>
      <nav aria-label="Navigasi utama" className="mt-7">
        <Suspense fallback={<SideNavFallback />}>
          <SideNav />
        </Suspense>
      </nav>
      <ResumeList className="mt-8" />
      <section className="mt-8">
        <h2 className="eyebrow mb-3 px-3 text-[0.68rem] text-muted-foreground/70">Genre populer</h2>
        <Suspense fallback={<div className="h-24" />}>
          <GenrePills className="px-2" />
        </Suspense>
      </section>
    </aside>
  );
}
