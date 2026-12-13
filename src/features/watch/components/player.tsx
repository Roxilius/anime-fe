"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, LoaderCircle, TriangleAlert } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { isSafeHttpsUrl } from "@/shared/lib/validation";
import type { StreamServer } from "@/shared/sources/types";

const QUALITY_ORDER = ["Auto", "360p", "480p", "720p", "1080p", "4k"];
const DEFAULT_ID = "__default";

/** Kosongkan iframe saat halaman disembunyikan <Activity> agar video berhenti; pulihkan saat tampil lagi. */
function unloadWhenHidden(iframe: HTMLIFrameElement | null) {
  if (!iframe) return;
  const src = iframe.dataset.src ?? iframe.getAttribute("src") ?? "";
  iframe.dataset.src = src;
  if (iframe.getAttribute("src") !== src) iframe.setAttribute("src", src);
  return () => iframe.setAttribute("src", "about:blank");
}

/**
 * Player iframe + pemilih server. Server tanpa URL (Samehadaku) di-resolve
 * lewat /api/stream/:id saat dipilih, jadi kuota upstream hanya terpakai bila
 * pengguna benar-benar mengganti server.
 */
export function Player({
  title,
  defaultUrl,
  servers,
  downloadHref,
  children,
}: {
  title: string;
  defaultUrl?: string;
  servers: StreamServer[];
  /** Tautan ke bagian unduhan di halaman, bila ada. */
  downloadHref?: string;
  /** Diletakkan di antara video dan bilah server (judul, tombol episode). */
  children?: React.ReactNode;
}) {
  const options = useMemo(() => {
    const list = [...servers];
    if (defaultUrl && !list.some((s) => s.url === defaultUrl)) list.unshift({ id: DEFAULT_ID, label: "Default", url: defaultUrl });
    return list;
  }, [servers, defaultUrl]);

  const initial = options.find((s) => s.url && s.url === defaultUrl) ?? options.find((s) => s.url);
  const [activeId, setActiveId] = useState(initial?.id);
  const [url, setUrl] = useState(initial?.url);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);

  const sorted = useMemo(() => {
    const rank = (s: StreamServer) => QUALITY_ORDER.indexOf(s.quality ?? "Auto");
    return [...options].sort((a, b) => rank(a) - rank(b));
  }, [options]);

  async function choose(server: StreamServer) {
    if (server.id === activeId && !error) return;
    const id = ++request.current;
    setActiveId(server.id);
    setError(null);
    if (server.url) {
      setUrl(server.url);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/stream/${encodeURIComponent(server.id)}`);
      const body = (await res.json().catch(() => null)) as { url?: unknown } | null;
      if (!res.ok || !isSafeHttpsUrl(body?.url)) throw new Error("server tidak tersedia");
      if (id === request.current) setUrl(body.url);
    } catch {
      if (id === request.current) setError("Server ini sedang tidak bisa dipakai. Coba server lain.");
    } finally {
      if (id === request.current) setLoading(false);
    }
  }

  return (
    <div>
      <div className="relative -mx-4 aspect-video overflow-hidden bg-[radial-gradient(ellipse_at_60%_40%,hsl(350_40%_20%),#050506_70%)] shadow-[0_30px_80px_rgba(255,46,77,0.08)] sm:mx-0 sm:rounded-[1.25rem]">
        {url && !error ? (
          <iframe
            key={url}
            ref={unloadWhenHidden}
            src={url}
            title={`Pemutar: ${title}`}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy="origin"
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <TriangleAlert aria-hidden className="mx-auto size-8 text-primary" />
              <p className="mt-3 text-sm text-muted-foreground">{error ?? "Belum ada server pemutar untuk episode ini."}</p>
            </div>
          </div>
        )}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 grid place-items-center bg-black/80"
              role="status"
            >
              <LoaderCircle aria-hidden className="size-8 animate-spin text-primary" />
              <span className="sr-only">Memuat server…</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {children}

      {(sorted.length > 0 || downloadHref) && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-card p-2.5">
          <span className="hidden px-2 text-xs font-extrabold tracking-[0.12em] text-muted-foreground uppercase sm:block">Server</span>
          <div role="group" aria-label="Pilih server" className="no-scrollbar relative flex min-w-0 flex-1 gap-2 overflow-x-auto">
            {sorted.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => choose(s)}
                aria-pressed={s.id === activeId}
                className={cn(
                  "h-9.5 shrink-0 rounded-[0.625rem] px-3.5 text-[0.8rem] font-bold whitespace-nowrap transition-colors",
                  s.id === activeId ? "bg-primary text-primary-foreground" : "bg-[#1c1c20] text-[#c8c3ba] hover:text-foreground",
                )}
              >
                {s.label} {s.quality && <span className="opacity-60">{s.quality}</span>}
              </button>
            ))}
          </div>
          {downloadHref && (
            <a
              href={downloadHref}
              className="flex h-9.5 shrink-0 items-center gap-1.5 rounded-[0.625rem] border border-input px-3.5 text-[0.8rem] font-bold transition-colors hover:border-foreground"
            >
              <Download aria-hidden className="size-3.5" /> <span className="hidden sm:inline">Unduh</span>
              <span className="sr-only sm:hidden">Unduh episode</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
