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

/** Satu tombol pager; dirender sebagai Link (pager URL) atau button (pager lokal). */
interface PageTarget {
  page: number;
  label: string;
  className: string;
  current?: boolean;
  rel?: "prev" | "next";
  children: React.ReactNode;
}

function PagerNav({
  page,
  total,
  hasNext,
  renderTarget,
  className,
}: {
  page: number;
  total: number | null;
  hasNext: boolean;
  renderTarget: (target: PageTarget, key: string) => React.ReactNode;
  className?: string;
}) {
  const slots = total ? pageList(page, total) : [page];
  const compact = total ? pageList(page, total, 0) : [page];

  // Deret ringkas untuk mobile dan deret lengkap untuk layar lebar; kunci diberi awalan agar tidak bentrok.
  const number = (p: number | "gap", i: number, mobileOnly: boolean) => {
    const prefix = mobileOnly ? "m" : "d";
    const visibility = mobileOnly ? "sm:hidden" : "hidden sm:grid";
    if (p === "gap") {
      return (
        <span key={`${prefix}-gap-${i}`} aria-hidden className={cn(cell, "px-1 text-muted-foreground", visibility)}>
          …
        </span>
      );
    }
    return renderTarget(
      {
        page: p,
        label: `Halaman ${p}`,
        current: p === page,
        className: cn(cell, p === page ? "bg-primary text-primary-foreground" : "bg-popover hover:bg-secondary", visibility),
        children: p,
      },
      `${prefix}-${p}`,
    );
  };

  const disabled = (icon: React.ReactNode) => (
    <span aria-hidden className={cn(cell, "bg-popover opacity-35")}>
      {icon}
    </span>
  );

  return (
    <nav aria-label="Halaman" className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}>
      {page > 1
        ? renderTarget(
            { page: page - 1, rel: "prev", label: "Halaman sebelumnya", className: cn(cell, "bg-popover hover:bg-secondary"), children: <ChevronLeft aria-hidden className="size-4" /> },
            "prev",
          )
        : disabled(<ChevronLeft className="size-4" />)}
      {compact.map((p, i) => number(p, i, true))}
      {slots.map((p, i) => number(p, i, false))}
      {hasNext
        ? renderTarget(
            { page: page + 1, rel: "next", label: "Halaman berikutnya", className: cn(cell, "bg-popover hover:bg-secondary"), children: <ChevronRight aria-hidden className="size-4" /> },
            "next",
          )
        : disabled(<ChevronRight className="size-4" />)}
    </nav>
  );
}

/** Pager berbasis URL untuk daftar dari server. */
export function Pager({ pagination, hrefFor }: { pagination: Pagination; hrefFor: (page: number) => string }) {
  const { page, hasNext, totalPages } = pagination;
  if (page <= 1 && !hasNext) return null;
  return (
    <PagerNav
      page={page}
      total={totalPages && totalPages >= page ? totalPages : null}
      hasNext={hasNext}
      className="mt-9"
      renderTarget={(t, key) => (
        <Link key={key} href={hrefFor(t.page)} rel={t.rel} aria-label={t.label} aria-current={t.current ? "page" : undefined} className={t.className}>
          {t.children}
        </Link>
      )}
    />
  );
}

/** Pager lokal tanpa mengganti URL, untuk daftar yang sudah lengkap di klien. */
export function PagerButtons({ page, total, onChange, className }: { page: number; total: number; onChange: (page: number) => void; className?: string }) {
  if (total <= 1) return null;
  return (
    <PagerNav
      page={page}
      total={total}
      hasNext={page < total}
      className={className}
      renderTarget={(t, key) => (
        <button key={key} type="button" onClick={() => onChange(t.page)} aria-label={t.label} aria-current={t.current ? "page" : undefined} className={t.className}>
          {t.children}
        </button>
      )}
    />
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
