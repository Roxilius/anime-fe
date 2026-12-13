"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Crown, Pause, Play, Star } from "lucide-react";

import { seriesHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { CatalogId } from "@/shared/sources/types";
import { Poster } from "@/shared/ui/poster";

export interface HeroSlide {
  catalog: CatalogId;
  slug: string;
  title: string;
  poster?: string;
  year?: string;
  genres: string[];
  synopsis?: string;
  status?: string;
  type?: string;
  score?: string;
}

export interface HeroKing {
  catalog: CatalogId;
  slug: string;
  title: string;
  poster?: string;
}

const INTERVAL_MS = 7000;
const SWIPE_PX = 50;

function Slide({ slide, active, index, count }: { slide: HeroSlide; active: boolean; index: number; count: number }) {
  const href = seriesHref(slide.catalog, slide.slug);
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} dari ${count}`}
      aria-hidden={!active}
      inert={!active}
      className={cn("relative isolate [grid-area:1/1] transition-opacity duration-500", active ? "opacity-100" : "pointer-events-none opacity-0")}
    >
      <Poster src={slide.poster} title={slide.title} sizes="60vw" className="absolute inset-0 -z-20 scale-110" imgClassName="blur-2xl opacity-30 saturate-150" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-card via-card/85 to-card/60" />

      <div className="grid grid-cols-[6.5rem_1fr] items-center gap-4 p-4 pb-12 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:p-6 sm:pb-12 md:grid-cols-[11rem_1fr] md:p-7 md:pb-12">
        <Link href={href} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10">
          <Poster src={slide.poster} title={slide.title} priority={index === 0} sizes="(min-width: 768px) 176px, 144px" className="aspect-2/3" />
        </Link>
        <div className="min-w-0">
          <h2 className="line-clamp-2 text-xl leading-tight font-extrabold text-balance sm:text-2xl md:text-[2rem]">
            <Link href={href} className="transition-colors hover:text-primary">
              {slide.title}
            </Link>
          </h2>
          {slide.year && <span className="mt-3 inline-block rounded-md bg-secondary px-2 py-1 text-xs font-bold">{slide.year}</span>}
          {slide.genres.length > 0 && <p className="mt-2 line-clamp-1 text-sm text-primary">{slide.genres.join(", ")}</p>}
          {slide.synopsis && (
            <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:line-clamp-3">{slide.synopsis}</p>
          )}
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {slide.status && (
              <span>
                <strong className="font-semibold text-muted-foreground">Status:</strong> {slide.status}
              </span>
            )}
            {slide.type && (
              <span>
                <strong className="font-semibold text-muted-foreground">Tipe:</strong> {slide.type}
              </span>
            )}
            {slide.score && (
              <span className="flex items-center gap-1 font-semibold text-primary">
                <Star aria-hidden className="size-3.5 fill-current" /> {slide.score}
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function KingPanel({ king }: { king: HeroKing }) {
  return (
    <Link
      href={seriesHref(king.catalog, king.slug)}
      className="group relative hidden overflow-hidden rounded-[0.875rem] bg-card ring-1 ring-line md:block"
    >
      <span className="sr-only">The King minggu ini: {king.title}</span>
      <Poster src={king.poster} title={king.title} sizes="240px" className="absolute inset-0" imgClassName="transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />
      <Crown aria-hidden className="absolute top-3 right-3 size-7 fill-primary text-primary drop-shadow" />
      <div aria-hidden className="absolute inset-x-0 bottom-5 text-center leading-tight font-black tracking-wide uppercase">
        <p className="text-xl">The King</p>
        <p className="text-xl text-primary">Minggu ini</p>
      </div>
    </Link>
  );
}

export function HeroSlider({ slides, king }: { slides: HeroSlide[]; king?: HeroKing }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduceMotion = useReducedMotion();
  const pointerX = useRef<number | null>(null);

  const go = (i: number) => setIndex(((i % count) + count) % count);
  const autoplay = count > 1 && !paused && !hovering && !focused && !reduceMotion;

  useEffect(() => {
    if (!autoplay) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearTimeout(id);
  }, [autoplay, index, count]);

  if (!count) return null;

  return (
    <div className="mx-auto max-w-350 px-5 pt-6 md:px-9">
      <div className={cn("grid gap-4", king && "md:grid-cols-[1fr_14rem]")}>
        <section
          aria-roledescription="carousel"
          aria-label="Sorotan"
          className="relative overflow-hidden rounded-[0.875rem] bg-card ring-1 ring-line"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(index - 1);
            else if (e.key === "ArrowRight") go(index + 1);
          }}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") pointerX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            const start = pointerX.current;
            pointerX.current = null;
            if (start === null) return;
            const dx = e.clientX - start;
            if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="grid" aria-live={autoplay ? "off" : "polite"}>
            {slides.map((s, i) => (
              <Slide key={`${s.catalog}:${s.slug}`} slide={s} active={i === index} index={i} count={count} />
            ))}
          </div>

          {count > 1 && (
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Slide sebelumnya"
                className="hidden size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground sm:grid"
              >
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              <div className="flex items-center gap-2">
                {slides.map((s, i) => (
                  <button
                    key={`${s.catalog}:${s.slug}`}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Ke slide ${i + 1}: ${s.title}`}
                    aria-current={i === index || undefined}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      i === index ? "w-6 bg-primary" : "w-1.5 bg-foreground/35 hover:bg-foreground/60",
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Slide berikutnya"
                className="hidden size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground sm:grid"
              >
                <ChevronRight aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Putar slide otomatis" : "Jeda slide otomatis"}
                aria-pressed={paused}
                className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
              >
                {paused ? <Play aria-hidden className="size-3.5 fill-current" /> : <Pause aria-hidden className="size-3.5 fill-current" />}
              </button>
            </div>
          )}
        </section>
        {king && <KingPanel king={king} />}
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="mx-auto max-w-350 px-5 pt-6 md:px-9">
      <div className="grid gap-4 md:grid-cols-[1fr_14rem]">
        <div className="grid grid-cols-[6.5rem_1fr] gap-4 rounded-[0.875rem] bg-card p-4 pb-12 sm:grid-cols-[9rem_1fr] sm:p-6 md:grid-cols-[11rem_1fr] md:p-7">
          <div className="aspect-2/3 animate-pulse rounded-lg bg-secondary" />
          <div className="space-y-3 pt-2">
            <div className="h-8 w-4/5 animate-pulse rounded bg-secondary" />
            <div className="h-5 w-16 animate-pulse rounded bg-secondary" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-secondary" />
            <div className="h-12 w-full animate-pulse rounded bg-secondary" />
          </div>
        </div>
        <div className="hidden animate-pulse rounded-[0.875rem] bg-card md:block" />
      </div>
    </div>
  );
}
