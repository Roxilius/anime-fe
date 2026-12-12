import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal, Stagger, StaggerItem } from "@/shared/motion/reveal";
import { cardKey, type Card } from "@/shared/sources/types";
import { cn } from "@/shared/lib/utils";
import { CardView } from "./cards";

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-350 px-5 md:px-9", className)}>{children}</div>;
}

export function SectionHeader({
  title,
  accent,
  href,
  hrefLabel = "Lihat semua",
  eyebrow,
  as: Tag = "h2",
}: {
  title: string;
  accent?: string;
  href?: string;
  hrefLabel?: string;
  eyebrow?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal className="mb-6 flex items-end justify-between gap-4 border-b border-foreground/70 pb-3 sm:gap-6">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <Tag className="display text-[2rem] leading-[0.95] font-medium text-balance sm:text-5xl">
          {title} {accent && <em className="font-normal text-primary">{accent}</em>}
        </Tag>
      </div>
      {href && (
        <Link
          href={href}
          className="group flex shrink-0 items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          {hrefLabel}
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </Reveal>
  );
}

const GRID = {
  portrait: "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
  landscape: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6",
  compact: "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3",
} as const;

export function CardGrid({ items, variant, priorityCount = 0 }: { items: Card[]; variant?: keyof typeof GRID; priorityCount?: number }) {
  const v = variant ?? (items.every((i) => i.kind === "episode" && i.landscape) ? "landscape" : "portrait");
  const keys = items.map(cardKey);
  // Key the Stagger on its item set: on client navigation (pagination, tabs, search) React reuses this
  // node, and because `whileInView` runs once, new items would mount in the "hidden" variant and stay
  // invisible. Remounting replays the reveal for the new list.
  return (
    <Stagger key={keys.join("|")} className={GRID[v]}>
      {items.map((card, i) => (
        <StaggerItem key={keys[i]}>
          <CardView card={card} priority={i < priorityCount} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-line px-6 py-16 text-center">
      <p className="display text-3xl italic">{title}</p>
      {children && <div className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
