import Link from "next/link";
import { Play, Star } from "lucide-react";

import { cardHref, seriesHref, watchHref } from "@/shared/lib/routes";
import type { Card, EpisodeCard, RankedCard, SeriesCard } from "@/shared/sources/types";
import { cn } from "@/shared/lib/utils";
import { Poster } from "./poster";

export function SeriesCardView({ card, priority }: { card: SeriesCard; priority?: boolean }) {
  return (
    <Link href={seriesHref(card.catalog, card.slug)} className="group block focus-visible:outline-offset-4">
      <div className="relative">
        <Poster
          src={card.poster}
          title={card.title}
          priority={priority}
          className="aspect-2/3"
          imgClassName="transition duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {card.score && (
          <span className="absolute top-2 left-2 flex items-center gap-1 bg-background/90 px-1.5 py-0.5 text-xs font-semibold">
            <Star aria-hidden className="size-3 fill-primary text-primary" />
            {card.score}
          </span>
        )}
        {(card.label || card.type) && (
          <span className="absolute right-2 bottom-2 bg-background/90 px-1.5 py-0.5 text-[0.7rem] font-semibold tracking-wider uppercase">
            {card.label ?? card.type}
          </span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm leading-snug font-semibold transition-colors group-hover:text-primary">
        {card.title}
      </h3>
      {card.status && <p className="mt-1 text-xs text-muted-foreground">{card.status}</p>}
    </Link>
  );
}

export function EpisodeCardView({ card, priority }: { card: EpisodeCard; priority?: boolean }) {
  return (
    <Link href={watchHref(card.catalog, card.episodeSlug)} className="group block bg-card focus-visible:outline-offset-4">
      <div className="relative">
        <Poster
          src={card.poster}
          title={card.title}
          priority={priority}
          className={card.landscape ? "aspect-16/10" : "aspect-3/4"}
          imgClassName="transition duration-700 ease-out grayscale-[25%] group-hover:scale-[1.05] group-hover:grayscale-0"
        />
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
            <Play aria-hidden className="ml-0.5 size-5 fill-current" />
          </span>
        </span>
      </div>
      <div className="px-3 pt-2.5 pb-3">
        {card.episode && <span className="display text-xl leading-none font-semibold text-primary italic">Ep {card.episode}</span>}
        <h3 className="mt-1 line-clamp-2 text-[0.82rem] leading-snug font-semibold">{card.title}</h3>
        {card.released && <p className="mt-1.5 text-xs text-muted-foreground">{card.released}</p>}
      </div>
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
