"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/shared/lib/utils";
import { isNavActive, navItems } from "./nav-items";

function NavList({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex flex-col gap-1">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname !== null && isNavActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors",
                active
                  ? "bg-secondary text-foreground shadow-[inset_3px_0_0_var(--primary)]"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <Icon aria-hidden className="size-4.5" strokeWidth={2} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SideNav() {
  return <NavList pathname={usePathname()} />;
}

/** Fallback statis: usePathname di rute dinamis adalah data runtime. */
export function SideNavFallback() {
  return <NavList pathname={null} />;
}
