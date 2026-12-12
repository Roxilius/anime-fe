import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { Genre, Pagination } from "@/shared/sources/types";
import { cn } from "@/shared/lib/utils";

export function TabLinks({
  tabs,
  label,
}: {
  tabs: { href: string; label: string; active: boolean }[];
  label: string;
}) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={cn(
            "shrink-0 px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition-colors",
            t.active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function Pager({ pagination, hrefFor }: { pagination: Pagination; hrefFor: (page: number) => string }) {
  const { page, hasNext, totalPages } = pagination;
  if (page <= 1 && !hasNext) return null;
  const btn =
    "flex items-center gap-2 border border-line px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase transition-colors hover:border-foreground sm:px-5";
  return (
    <nav aria-label="Halaman" className="mt-12 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={btn} rel="prev">
          <ArrowLeft aria-hidden className="size-4" /> <span className="sr-only sm:not-sr-only">Sebelumnya</span>
        </Link>
      ) : (
        <span />
      )}
      <p className="text-center text-sm text-muted-foreground">
        Halaman <span className="display text-xl text-foreground italic">{page}</span>
        {totalPages ? ` dari ${totalPages}` : ""}
      </p>
      {hasNext ? (
        <Link href={hrefFor(page + 1)} className={btn} rel="next">
          <span className="sr-only sm:not-sr-only">Berikutnya</span> <ArrowRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function GenreChips({ genres, hrefFor }: { genres: Genre[]; hrefFor: (id: string) => string }) {
  if (!genres.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {genres.map((g) => (
        <li key={g.id}>
          <Link
            href={hrefFor(g.id)}
            className="block border border-line px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors hover:border-primary hover:text-primary"
          >
            {g.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
