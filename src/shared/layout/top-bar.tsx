import Link from "next/link";
import { Search } from "lucide-react";

import { LiveClock } from "./live-clock";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3.5 px-4 sm:px-6 lg:h-18 lg:px-8">
        <Link href="/" aria-label="Roxilius·Anime, ke beranda" className="min-w-0 lg:hidden">
          <Logo className="text-[1.4rem]" />
        </Link>
        <SearchBox className="hidden w-full max-w-110 md:block" />
        <div className="ml-auto flex items-center gap-3.5">
          <LiveClock className="hidden lg:flex" />
          <Link
            href="/search"
            aria-label="Cari anime"
            className="grid size-10 place-items-center rounded-xl bg-secondary text-muted-foreground transition-colors hover:text-foreground md:hidden"
          >
            <Search aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
