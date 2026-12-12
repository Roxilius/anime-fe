import Link from "next/link";

import { Container } from "@/shared/ui/section";

export default function NotFound() {
  return (
    <Container className="py-24">
      <p className="display text-outline text-[clamp(7rem,22vw,16rem)] leading-[0.8] font-bold italic select-none" aria-hidden>
        404
      </p>
      <h1 className="display mt-6 text-4xl font-semibold italic md:text-5xl">Halaman ini tidak ada.</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Judul atau episode yang kamu cari mungkin sudah dipindah, dihapus, atau alamatnya salah ketik.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="bg-foreground px-6 py-3.5 text-sm font-bold tracking-wide text-background uppercase transition-colors hover:bg-primary">
          Ke beranda
        </Link>
        <Link href="/search" className="border border-foreground/30 px-6 py-3.5 text-sm font-bold tracking-wide uppercase transition-colors hover:border-foreground">
          Cari judul
        </Link>
      </div>
    </Container>
  );
}
