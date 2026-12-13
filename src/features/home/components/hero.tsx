"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Info, Pause, Play } from "lucide-react";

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

const INTERVAL_MS = 7000;
const SWIPE_PX = 50;

const chip = "rounded-md bg-white/10 px-2.5 py-1.5 backdrop-blur-sm";

function Slide({ slide, active, index, count }: { slide: HeroSlide; active: boolean; index: number; count: number }) {
  const href = seriesHref(slide.catalog, slide.slug);
  const blurb = slide.synopsis || slide.genres.join(", ");
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} dari ${count}`}
      aria-hidden={!active}
      inert={!active}
      className={cn("relative isolate [grid-area:1/1] transition-opacity duration-700", active ? "opacity-100" : "pointer-events-none opacity-0")}
    >
      {/* Latar: poster buram untuk warna, poster tajam di kanan, dan judul raksasa samar. */}
      <Poster src={slide.poster} title={slide.title} sizes="40vw" className="absolute inset-0 -z-30 scale-125" imgClassName="blur-3xl opacity-50 saturate-150" />
      <Poster
        src={slide.poster}
        title={slide.title}
        priority={index === 0}
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="absolute inset-0 -z-20 md:left-auto md:w-[62%] md:mask-[linear-gradient(90deg,transparent,black_45%)]"
        imgClassName={cn("object-[center_20%] transition-transform duration-[8000ms] ease-out", active && "scale-105")}
      />
      <p
        aria-hidden
        className="display pointer-events-none absolute top-16 -left-2 -z-10 line-clamp-2 w-[110%] text-[6.5rem] leading-[0.85] text-foreground/[0.07] italic select-none md:top-6 md:-right-10 md:left-auto md:w-[60%] md:text-right md:text-[10rem]"
      >
        {slide.title}
      </p>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-background from-4% via-background/60 via-45% to-transparent to-75% md:bg-linear-to-r md:from-background/95 md:from-10% md:via-background/55 md:via-50% md:to-transparent md:to-85%" />

      <div className="flex min-h-124 flex-col justify-end px-4 pt-24 pb-6 sm:px-6 md:min-h-110 md:max-w-136 md:justify-start md:p-10">
        <p className="text-[0.7rem] font-extrabold tracking-[0.18em] text-primary uppercase">
          Sorotan minggu ini<span className="hidden md:inline"> · {index + 1} / {count}</span>
        </p>
        <h2 className="mt-3 line-clamp-3 text-[2rem] leading-[0.98] font-black tracking-[-0.03em] text-balance md:mt-3.5 md:text-5xl">
          <Link href={href} className="transition-colors hover:text-primary">
            {slide.title}
          </Link>
        </h2>
        <div className="mt-4 flex flex-wrap gap-1.5 text-xs font-bold md:mt-4.5 md:gap-2 md:text-[0.8rem]">
          {slide.year && <span className={chip}>{slide.year}</span>}
          {slide.type && <span className={chip}>{slide.type}</span>}
          {slide.status && <span className={chip}>{slide.status}</span>}
          {slide.score && <span className="rounded-md bg-primary px-2.5 py-1.5 text-primary-foreground">★ {slide.score}</span>}
        </div>
        {blurb && <p className="mt-3.5 hidden text-[0.94rem] leading-relaxed text-foreground/75 md:line-clamp-3">{blurb}</p>}
        <div className="mt-4.5 flex gap-2.5 md:mt-auto md:pt-6">
          <Link
            href={href}
            className="flex h-12 flex-1 items-center justify-center gap-2.5 rounded-[0.875rem] bg-primary px-6 text-[0.94rem] font-extrabold text-primary-foreground transition hover:brightness-110 md:flex-none md:rounded-full"
          >
            <Play aria-hidden className="size-4 fill-current" /> Tonton sekarang
          </Link>
          <Link
            href={href}
            aria-label={`Detail ${slide.title}`}
            className="grid size-12 shrink-0 place-items-center rounded-[0.875rem] border border-foreground/30 transition-colors hover:border-foreground md:hidden"
          >
            <Info aria-hidden className="size-4.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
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

  // Bilah progres: penuh untuk slide yang sudah lewat, beranimasi untuk slide aktif.
  const bar = (i: number) =>
    i < index ? (
      <span className="block h-full rounded-full bg-primary" />
    ) : i === index ? (
      <span
        key={`${index}-${autoplay}`}
        className={cn("block h-full rounded-full bg-primary", autoplay ? "progress-fill" : "w-full")}
        style={{ "--slide-ms": `${INTERVAL_MS}ms` } as React.CSSProperties}
      />
    ) : null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan minggu ini"
      className="relative overflow-hidden bg-card md:rounded-3xl"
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
        <>
          {/* Mobile: bilah cerita di atas. */}
          <div className="absolute inset-x-4 top-4 flex gap-1 sm:inset-x-6 md:hidden">
            {slides.map((s, i) => (
              <button
                key={`${s.catalog}:${s.slug}`}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ke slide ${i + 1}: ${s.title}`}
                aria-current={i === index || undefined}
                className="h-4 flex-1 py-1.5"
              >
                <span className="block h-0.75 overflow-hidden rounded-full bg-white/20">{bar(i)}</span>
              </button>
            ))}
          </div>

          {/* Desktop: deret thumbnail dengan progres di kanan bawah. */}
          <div className="absolute right-8 bottom-8 hidden items-end gap-2.5 md:flex">
            {slides.slice(0, 6).map((s, i) => (
              <button
                key={`${s.catalog}:${s.slug}`}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ke slide ${i + 1}: ${s.title}`}
                aria-current={i === index || undefined}
                className="group hidden w-18 text-left lg:block"
              >
                <Poster
                  src={s.poster}
                  title={s.title}
                  sizes="72px"
                  className={cn(
                    "aspect-78/110 rounded-[0.625rem] transition",
                    i === index ? "outline-2 outline-offset-[3px] outline-primary" : "opacity-60 group-hover:opacity-100",
                  )}
                />
                <span className="mt-2 block h-0.75 overflow-hidden rounded-full bg-white/18">{bar(i)}</span>
              </button>
            ))}
            <div className="flex flex-col gap-1.5 pl-1">
              <button type="button" onClick={() => go(index - 1)} aria-label="Slide sebelumnya" className="grid size-8 place-items-center rounded-full bg-background/60 text-foreground/80 backdrop-blur transition-colors hover:text-primary">
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label="Slide berikutnya" className="grid size-8 place-items-center rounded-full bg-background/60 text-foreground/80 backdrop-blur transition-colors hover:text-primary">
                <ChevronRight aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Putar slide otomatis" : "Jeda slide otomatis"}
                aria-pressed={paused}
                className="grid size-8 place-items-center rounded-full bg-background/60 text-foreground/80 backdrop-blur transition-colors hover:text-primary"
              >
                {paused ? <Play aria-hidden className="size-3.5 fill-current" /> : <Pause aria-hidden className="size-3.5 fill-current" />}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative min-h-124 animate-pulse bg-card md:min-h-110 md:rounded-3xl">
      <div className="absolute inset-x-4 bottom-6 space-y-3 sm:inset-x-6 md:top-10 md:left-10 md:w-md">
        <div className="h-3 w-32 rounded bg-secondary" />
        <div className="h-10 w-4/5 rounded-lg bg-secondary" />
        <div className="h-7 w-48 rounded-lg bg-secondary" />
        <div className="h-12 w-44 rounded-full bg-secondary" />
      </div>
    </div>
  );
}
