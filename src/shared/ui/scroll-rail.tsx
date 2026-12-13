"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/utils";

/**
 * Rail horizontal dengan tombol geser. Tombol hanya aktif bila masih ada isi
 * di arah tersebut; di layar sentuh rail tetap bisa digeser langsung.
 */
export function ScrollRail({
  title,
  label,
  children,
  className,
}: {
  title: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ResizeObserver juga terpanggil sekali saat mulai mengamati.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const button = "grid size-9 place-items-center rounded-xl border border-input text-foreground transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-35";

  return (
    <section className={cn("min-w-0", className)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        {title}
        <div className="hidden gap-1.5 sm:flex">
          <button type="button" onClick={() => scroll(-1)} disabled={edge.start} aria-label="Geser ke kiri" className={button}>
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button type="button" onClick={() => scroll(1)} disabled={edge.end} aria-label="Geser ke kanan" className={button}>
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <ol
        ref={ref}
        aria-label={label}
        onScroll={measure}
        className="no-scrollbar relative -mx-4 grid snap-x auto-cols-60 grid-flow-col gap-3 overflow-x-auto scroll-smooth px-4 sm:-mx-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:auto-cols-58 lg:px-8"
      >
        {children}
      </ol>
    </section>
  );
}
