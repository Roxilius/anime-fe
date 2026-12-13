import Link from "next/link";

import { site } from "@/shared/lib/site";
import { Logo, LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="flex flex-col gap-6 px-5 py-10 md:flex-row md:items-start md:justify-between md:px-9">
        <div>
          <Link href="/" aria-label={`${site.name}, ke beranda`} className="inline-flex items-center gap-3">
            <LogoMark className="size-10 shadow-[0_0_0_1px_var(--border)]" />
            <Logo className="text-2xl" />
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{site.description}</p>
        </div>
        <nav aria-label="Tautan footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {site.nav.slice(1).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-foreground/75 transition-colors hover:text-primary">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-line px-5 py-5 text-xs text-muted-foreground md:px-9">© {site.name}.</p>
    </footer>
  );
}
