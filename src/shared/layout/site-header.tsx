import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";

import { site } from "@/shared/lib/site";
import { NavLinks } from "./nav-links";

function StaticNav() {
  return (
    <ul className="no-scrollbar flex items-center gap-5 overflow-x-auto sm:gap-6 md:gap-7">
      {site.nav.map((item) => (
        <li key={item.href} className="shrink-0">
          <Link
            href={item.href}
            className="block py-2 text-[0.8rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`display leading-none font-semibold whitespace-nowrap italic ${className || "text-[1.7rem]"}`}>
      Roxilius<span className="not-italic text-primary">·</span>Anime
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid max-w-350 grid-cols-[1fr_auto] items-center gap-x-4 px-5 md:grid-cols-[auto_1fr_auto] md:gap-x-8 md:px-9">
        <Link href="/" aria-label="Roxilius·Anime, ke beranda" className="min-w-0 py-4">
          <Logo className="text-[1.45rem] sm:text-[1.7rem]" />
        </Link>
        <nav aria-label="Navigasi utama" className="order-3 col-span-2 -mt-1 md:order-0 md:col-span-1 md:mt-0">
          {/* usePathname pada rute dinamis adalah data runtime: beri fallback statis. */}
          <Suspense fallback={<StaticNav />}>
            <NavLinks />
          </Suspense>
        </nav>
        <Link
          href="/search"
          aria-label="Cari anime atau donghua"
          className="grid size-10 place-items-center bg-secondary text-muted-foreground transition-colors hover:text-foreground sm:hidden"
        >
          <Search aria-hidden className="size-4" />
        </Link>
        <form action="/search" role="search" className="group relative hidden sm:block">
          <label htmlFor="q-header" className="sr-only">
            Cari anime atau donghua
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
          />
          <input
            id="q-header"
            name="q"
            type="search"
            required
            minLength={2}
            maxLength={100}
            placeholder="Cari judul…"
            autoComplete="off"
            className="h-10 w-52 bg-secondary pr-3 pl-9 text-sm placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-64"
          />
        </form>
      </div>
    </header>
  );
}
