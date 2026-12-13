"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { History, LoaderCircle, Search, X } from "lucide-react";

import type { Suggestion } from "@/app/api/search/route";
import { useRecentSearches } from "@/shared/history/store";
import { searchHref, seriesHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Poster } from "@/shared/ui/poster";

const DEBOUNCE_MS = 250;

interface Option {
  id: string;
  href: string;
  render: React.ReactNode;
}

/**
 * Kotak pencarian dengan saran instan (combobox). Tanpa JavaScript tetap
 * berfungsi sebagai form GET ke /search.
 */
export function SearchBox({
  defaultValue = "",
  autoFocus,
  className,
  placeholder = "Cari judul anime…",
}: {
  defaultValue?: string;
  autoFocus?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const uid = useId();
  const router = useRouter();
  const recent = useRecentSearches() ?? [];
  const [query, setQuery] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [results, setResults] = useState<{ q: string; items: Suggestion[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const rootRef = useRef<HTMLFormElement>(null);

  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        const body = (await res.json()) as { items?: Suggestion[] };
        setResults({ q, items: Array.isArray(body.items) ? body.items : [] });
      } catch {
        if (!controller.signal.aborted) setResults({ q, items: [] });
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [q]);

  const fresh = results && results.q === q ? results.items : [];
  const options: Option[] =
    q.length >= 2
      ? fresh.map((s) => ({
          id: `${s.catalog}:${s.slug}`,
          href: seriesHref(s.catalog, s.slug),
          render: (
            <>
              <Poster src={s.poster} title={s.title} sizes="36px" className="aspect-3/4 w-9 shrink-0 rounded-md" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-bold">{s.title}</span>
                {s.meta && <span className="mt-0.5 block text-xs text-muted-foreground">{s.meta}</span>}
              </span>
            </>
          ),
        }))
      : recent.map((r) => ({
          id: `r:${r}`,
          href: searchHref(r),
          render: (
            <>
              <History aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 truncate text-sm">{r}</span>
            </>
          ),
        }));

  const showAll = q.length >= 2;
  const expanded = open && (options.length > 0 || (showAll && !loading && results?.q === q));
  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-opt-${i}`;

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      const len = options.length;
      // -1 berarti fokus kembali ke input.
      setActive((i) => (e.key === "ArrowDown" ? (i + 1 >= len ? -1 : i + 1) : i - 1 < -1 ? len - 1 : i - 1));
    } else if (e.key === "Enter" && open && active >= 0 && active < options.length) {
      e.preventDefault();
      go(options[active].href);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <form
      ref={rootRef}
      action="/search"
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (q.length >= 2) go(searchHref(q));
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor={`${uid}-q`} className="sr-only">
        Cari anime
      </label>
      <div className="flex h-11 items-center gap-2.5 rounded-xl bg-secondary px-4 ring-primary transition-shadow focus-within:ring-2">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          id={`${uid}-q`}
          name="q"
          type="search"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && active >= 0 && active < options.length ? optionId(active) : undefined}
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          minLength={2}
          maxLength={100}
          autoComplete="off"
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {loading ? (
          <LoaderCircle aria-hidden className="size-4 shrink-0 animate-spin text-muted-foreground" />
        ) : (
          query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActive(-1);
              }}
              aria-label="Hapus kata kunci"
              className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          )
        )}
      </div>

      <div
        className={cn(
          "absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 rounded-2xl border border-white/8 bg-popover p-2 shadow-[0_24px_60px_rgba(0,0,0,0.6)]",
          !expanded && "hidden",
        )}
      >
        {!showAll && options.length > 0 && <p className="px-2 pt-1 pb-2 text-xs text-muted-foreground">Pencarian terakhir</p>}
        <ul id={listId} role="listbox" aria-label="Saran pencarian">
          {options.map((o, i) => (
            <li
              key={o.id}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(o.href)}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2", i === active && "bg-white/6")}
            >
              {o.render}
            </li>
          ))}
        </ul>
        {showAll && !options.length && <p className="px-2 py-3 text-sm text-muted-foreground">Tidak ada saran untuk “{q}”.</p>}
        {showAll && (
          <button
            type="submit"
            onMouseDown={(e) => e.preventDefault()}
            className="mt-1 flex w-full items-center justify-between gap-3 rounded-xl border-t border-white/8 px-2 pt-3 pb-1.5 text-left text-sm font-bold text-primary"
          >
            <span className="truncate">Lihat semua hasil untuk “{q}”</span>
            <kbd className="rounded-md border border-white/15 px-1.5 py-0.5 font-sans text-[0.68rem] text-muted-foreground">Enter</kbd>
          </button>
        )}
      </div>
    </form>
  );
}
