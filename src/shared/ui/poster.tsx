"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/shared/lib/utils";

function hue(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % 360;
}

/**
 * Poster yang dimuat langsung dari situs sumber. Jika gagal (mis. host di
 * balik proteksi bot), tampilkan kartu tipografis sebagai pengganti.
 */
export function Poster({
  src,
  title,
  className,
  sizes = "(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 45vw",
  priority = false,
  imgClassName,
}: {
  src?: string;
  title: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const h = hue(title);

  return (
    <div className={cn("relative overflow-hidden bg-card", className)}>
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={cn("object-cover", imgClassName)}
        />
      ) : (
        <div
          aria-hidden
          className="grain absolute inset-0 flex flex-col justify-end p-3"
          style={{
            background: `radial-gradient(120% 90% at 20% 0%, hsl(${h} 45% 22%) 0%, transparent 60%), linear-gradient(160deg, hsl(${(h + 40) % 360} 30% 12%), #0d0d0f 70%)`,
          }}
        >
          <span className="display line-clamp-4 text-lg leading-[1.05] font-medium text-foreground/90 italic">{title}</span>
        </div>
      )}
    </div>
  );
}
