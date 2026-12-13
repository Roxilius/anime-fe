import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Stagger, StaggerItem } from "@/shared/motion/reveal";
import { cardKey, type Card } from "@/shared/sources/types";
import { cn } from "@/shared/lib/utils";
import { CardView } from "./cards";

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-350 px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function SectionHeader({
  title,
  accent,
  href,
  hrefLabel = "Lihat semua",
  eyebrow,
  as: Tag = "h2",
  children,
}: {
  title: string;
  accent?: string;
  href?: string;
  hrefLabel?: string;
  eyebrow?: string;
  as?: "h1" | "h2";
  /** Kontrol tambahan di kanan, mis. tab atau tombol geser. */
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5 text-[0.68rem] text-primary">{eyebrow}</p>}
        <Tag className="text-xl leading-tight font-black tracking-tight text-balance sm:text-[1.4rem]">
          {title} {accent && <span className="text-primary">{accent}</span>}
        </Tag>
      </div>
      {children}
      {href && (
        <Link
          href={href}
          className="group flex shrink-0 items-center gap-1 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          {hrefLabel}
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

const GRID = {
  portrait: "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 xl:grid-cols-6",
  landscape: "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6",
  compact: "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4",
} as const;

export function CardGrid({ items, variant, priorityCount = 0 }: { items: Card[]; variant?: keyof typeof GRID; priorityCount?: number }) {
  const v = variant ?? (items.every((i) => i.kind === "episode" && i.landscape) ? "landscape" : "portrait");
  const keys = items.map(cardKey);
  // Remount saat daftar berganti agar animasi reveal (once) jalan lagi.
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
    <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <p className="text-xl font-black">{title}</p>
      {children && <div className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
