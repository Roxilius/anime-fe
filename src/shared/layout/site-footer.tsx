import Link from "next/link";

import { site } from "@/shared/lib/site";
import { Logo } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-350 gap-10 px-5 py-12 md:grid-cols-[2fr_1fr] md:px-9">
        <div>
          <Logo className="text-3xl" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{site.description}</p>
        </div>
        <div>
          <p className="eyebrow mb-4">Jelajahi</p>
          <ul className="space-y-2 text-sm">
            {site.nav.slice(1).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-foreground/80 transition-colors hover:text-primary">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-350 px-5 py-5 text-xs text-muted-foreground md:px-9">
          © {site.name}.
        </p>
      </div>
    </footer>
  );
}
