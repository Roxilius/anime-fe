"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import { site } from "@/shared/lib/site";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="no-scrollbar flex items-center gap-5 overflow-x-auto sm:gap-6 md:gap-7">
      {site.nav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href} className="relative shrink-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`block py-2 text-[0.8rem] font-semibold tracking-[0.12em] uppercase transition-colors ${
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
            {active && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
