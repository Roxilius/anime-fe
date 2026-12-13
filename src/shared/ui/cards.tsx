import Link from "next/link";
import { Flame, Play, Star } from "lucide-react";

import { cardHref, seriesHref, watchHref } from "@/shared/lib/routes";
import type { Card, EpisodeCard, RankedCard, SeriesCard } from "@/shared/sources/types";
import { cn } from "@/shared/lib/utils";
import { Poster } from "./poster";

const BADGE = "absolute rounded-md px-1.5 py-1 text-[0.68rem] leading-none font-bold tracking-wide uppercase";

function CardPoster({
  card,
  priority,
  landscape,
  children,
}: {
  card: Card;
  priority?: boolean;
  landscape?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-[0.875rem] bg-card ring-1 ring-line transition-shadow group-hover:ring-primary/60">
      <Poster
        src={card.poster}
        title={card.title}
        priority={priority}
        className={landscape ? "aspect-16/10" : "aspect-2/3"}
        imgClassName="transition duration-700 ease-out group-hover:scale-[1.05]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/85 to-transparent" />
      {card.hot && (
        <span className="absolute top-2 left-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground shadow">
          <Flame aria-hidden className="size-4 fill-current" />
          <span className="sr-only">Populer</span>
        </span>
      )}
      {card.type && <span className={cn(BADGE, "top-2 right-2 bg-background/85 backdrop-blur-sm")}>{card.type}</span>}
      {children}
    </div>
  );
}

export function SeriesCardView({ card, priority }: { card: SeriesCard; priority?: boolean }) {
  return (
    <Link href={seriesHref(card.catalog, card.slug)} className="group block focus-visible:outline-offset-4">
      <CardPoster card={card} priority={priority}>
        {card.score && (
          <span className={cn(BADGE, "bottom-2 left-2 flex items-center gap-1 bg-background/85 backdrop-blur-sm")}>
            <Star aria-hidden className="size-3 fill-primary text-primary" />
            {card.score}
          </span>
        )}
        {card.label && <span className={cn(BADGE, "right-2 bottom-2 bg-primary text-primary-foreground")}>{card.label}</span>}
      </CardPoster>
      <h3 className="mt-2.5 line-clamp-2 text-sm leading-snug font-bold transition-colors group-hover:text-primary">
        {card.title}
      </h3>
      {card.status &&<p className="mt-1 text-xs text-muted-foreground">{card.status}</p>}
    </Link>
  );
}

export function EpisodeCardView({ card, priority }: { card: EpisodeCard; priority?: boolean }) {
  return (
    <Link href={watchHref(card.catalog, card.episodeSlug)} className="group block focus-visible:outline-offset-4">
      <CardPoster card={card} priority={priority} landscape={card.landscape}>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
            <Play aria-hidden className="ml-0.5 size-5 fill-current" />
          </span>
        </span>
        {card.episode && (
          <span className={cn(BADGE, "bottom-2 left-2 bg-primary px-2 text-xs text-primary-foreground normal-case")}>Ep {card.episode}</span>
        )}
      </CardPoster>
      <h3 className="mt-2.5 line-clamp-2 text-sm leading-snug font-bold transition-colors group-hover:text-primary">
        {card.title}
      </h3>
      {card.released && <p className="mt-1 text-xs text-muted-foreground">{card.released}</p>}
    </Link>
  );
}

export function CardView({ card, priority }: { card: Card; priority?: boolean }) {
  return card.kind === "series" ? (
    <SeriesCardView card={card} priority={priority} />
  ) : (
    <EpisodeCardView card={card} priority={priority} />
  );
}

/** Kartu peringkat untuk rail Top 10: angka bergaris, poster, judul, dan skor. */
export function RankCardView({ card }: { card: RankedCard }) {
  const podium = card.rank <= 3;
  const meta = [card.type, card.score && `★ ${card.score}`].filter(Boolean).join(" · ");
  return (
    <Link
      href={cardHref(card)}
      className="group relative flex h-full items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-transparent transition hover:ring-primary/50"
    >
      <span
        aria-hidden
        className={cn(
          "w-11 shrink-0 text-center text-[2.5rem] leading-none font-black text-transparent tabular-nums select-none [-webkit-text-stroke:1.5px_var(--rank-stroke)]",
          podium ? "[--rank-stroke:var(--primary)]" : "[--rank-stroke:#4a4a52]",
        )}
      >
        {card.rank}
      </span>
      <Poster src={card.poster} title={card.title} sizes="56px" className="aspect-56/78 w-14 shrink-0 rounded-[0.55rem]" />
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm leading-snug font-extrabold transition-colors group-hover:text-primary">
          <span className="sr-only">Peringkat {card.rank}: </span>
          {card.title}
        </span>
        {meta && <span className="mt-1 block text-xs text-muted-foreground">{meta}</span>}
      </span>
    </Link>
  );
}

export function RankRowView({ card }: { card: RankedCard }) {
  const first = card.rank === 1;
  return (
    <Link
      href={cardHref(card)}
      className="group grid grid-cols-[3rem_2.75rem_1fr_auto] items-center gap-3 border-b border-line py-3 sm:grid-cols-[4.5rem_3.5rem_1fr_auto] sm:gap-4"
    >
      <span
        aria-hidden
        className={cn(
          "display text-[2.6rem] leading-none italic select-none sm:text-6xl",
          first ? "font-semibold text-primary" : "font-light text-outline",
        )}
      >
        {String(card.rank).padStart(2, "0")}
      </span>
      <Poster src={card.poster} title={card.title} sizes="56px" className="aspect-3/4" imgClassName="transition duration-500 group-hover:scale-[1.06]" />
      <span className="line-clamp-2 text-sm leading-snug font-semibold transition-colors group-hover:text-primary sm:text-[0.95rem]">
        <span className="sr-only">Peringkat {card.rank}: </span>
        {card.title}
      </span>
      {card.score ? (
        <span className="flex items-center gap-1 text-sm text-muted-foreground tabular-nums">
          <Star aria-hidden className="size-3 fill-current" /> {card.score}
        </span>
      ) : (
        <span />
      )}
    </Link>
  );
}
