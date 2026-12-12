"use client";

import Link from "next/link";
import { RotateCw } from "lucide-react";

import { Container } from "@/shared/ui/section";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Container className="py-24">
      <p className="eyebrow text-primary">Gangguan sementara</p>
      <h1 className="display mt-4 max-w-3xl text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.9] font-semibold italic">
        Server sedang sibuk.
      </h1>
      <p className="mt-6 max-w-xl text-muted-foreground">Halaman ini belum bisa dimuat. Tunggu sebentar lalu coba lagi.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="flex items-center gap-2 bg-foreground px-6 py-3.5 text-sm font-bold tracking-wide text-background uppercase transition-colors hover:bg-primary"
        >
          <RotateCw aria-hidden className="size-4" /> Coba lagi
        </button>
        <Link href="/" className="border border-foreground/30 px-6 py-3.5 text-sm font-bold tracking-wide uppercase transition-colors hover:border-foreground">
          Ke beranda
        </Link>
      </div>
    </Container>
  );
}
