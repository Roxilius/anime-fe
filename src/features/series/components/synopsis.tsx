"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/utils";

/** Sinopsis dipotong sekitar lima baris, dengan tombol Selengkapnya bila teksnya lebih panjang. */
export function Synopsis({ paragraphs }: { paragraphs: string[] }) {
  const id = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  // null = belum diukur; selama itu teks tetap dipotong agar tidak melompat setelah hidrasi.
  const [overflows, setOverflows] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el || expanded) return;
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded]);

  const clamped = !expanded && overflows !== false;

  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-xl font-black">
        Sinopsis
      </h2>
      <div
        ref={bodyRef}
        id={`${id}-body`}
        className={cn(
          "mt-3 space-y-3 text-[0.94rem] leading-[1.7] text-[#cfcac2]",
          clamped && "max-h-[8.5em] overflow-hidden mask-[linear-gradient(to_bottom,#000_55%,transparent)]",
        )}
      >
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {(overflows || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`${id}-body`}
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-primary transition-colors hover:text-foreground"
        >
          {expanded ? "Sembunyikan" : "Selengkapnya"}
          <ChevronDown aria-hidden className={cn("size-4 transition-transform", expanded && "rotate-180")} />
        </button>
      )}
    </section>
  );
}
