import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { pageList } from "@/shared/lib/pages";
import { cn } from "@/shared/lib/utils";
import type { Genre, Pagination } from "@/shared/sources/types";

/** Tab bergaris bawah; `aside` tampil di kanan (mis. "Halaman 1 dari 42"). */
export function TabLinks({
  tabs,
  label,
  aside,
  className,
}: {
  tabs: { href: string; label: string; active: boolean }[];
  label: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-b border-line", className)}>
      <nav aria-label={label} className="no-scrollbar relative -mx-4 flex overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3.5 py-3 text-sm font-extrabold transition-colors sm:px-4",
              t.active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {aside && <span className="hidden shrink-0 text-[0.8rem] text-muted-foreground sm:block">{aside}</span>}
    </div>
  );
}

export const pageLabel = ({ page, totalPages }: Pagination) => `Halaman ${page}${totalPages ? ` dari ${totalPages}` : ""}`;

const cell = "grid h-10.5 min-w-10.5 place-items-center rounded-xl px-3 text-sm font-extrabold transition-colors";

export function Pager({ pagination, hrefFor }: { pagination: Pagination; hrefFor: (page: number) => string }) {
  const { page, hasNext, totalPages } = pagination;
  if (page <= 1 && !hasNext) return null;
  const total = totalPages && totalPages >= page ? totalPages : null;
  const slots = total ? pageList(page, total) : [page];
  const compact = total ? pageList(page, total, 0) : [page];

  // Deret ringkas untuk mobile dan deret lengkap untuk layar lebar; kunci diberi awalan agar tidak bentrok.
  const number = (p: number | "gap", i: number, mobileOnly: boolean) =>
    p === "gap" ? (
      <span key={`${mobileOnly ? "m" : "d"}-gap-${i}`} aria-hidden className={cn(cell, "px-1 text-muted-foreground", mobileOnly ? "sm:hidden" : "hidden sm:grid")}>
        …
      </span>
    ) : (
      <Link
        key={`${mobileOnly ? "m" : "d"}-${p}`}
        href={hrefFor(p)}
        aria-current={p === page ? "page" : undefined}
        aria-label={`Halaman ${p}`}
        className={cn(cell, p === page ? "bg-primary text-primary-foreground" : "bg-popover hover:bg-secondary", mobileOnly ? "sm:hidden" : "hidden sm:grid")}
      >
        {p}
      </Link>
    );

  return (
    <nav aria-label="Halaman" className="mt-9 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" aria-label="Halaman sebelumnya" className={cn(cell, "bg-popover hover:bg-secondary")}>
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-hidden className={cn(cell, "bg-popover opacity-35")}>
          <ChevronLeft className="size-4" />
        </span>
      )}
      {compact.map((p, i) => number(p, i, true))}
      {slots.map((p, i) => number(p, i, false))}
      {hasNext ? (
        <Link href={hrefFor(page + 1)} rel="next" aria-label="Halaman berikutnya" className={cn(cell, "bg-popover hover:bg-secondary")}>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-hidden className={cn(cell, "bg-popover opacity-35")}>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

export function GenreChips({ genres, hrefFor, className }: { genres: Genre[]; hrefFor: (id: string) => string; className?: string }) {
  if (!genres.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {genres.map((g) => (
        <li key={g.id}>
          <Link
            href={hrefFor(g.id)}
            className="block rounded-full bg-white/8 px-3 py-1.5 text-xs font-semibold text-[#c8c3ba] transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {g.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
