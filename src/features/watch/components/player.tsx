"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle, TriangleAlert } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { isSafeHttpsUrl } from "@/shared/lib/validation";
import type { StreamServer } from "@/shared/sources/types";

const QUALITY_ORDER = ["Auto", "360p", "480p", "720p", "1080p", "4k"];
const DEFAULT_ID = "__default";

/**
 * Dengan cacheComponents, halaman yang ditinggalkan tetap ter-mount di dalam
 * <Activity> tersembunyi (display: none). display: none tidak menghentikan
 * player embed lintas-origin, jadi suara video terus berjalan setelah pindah
 * halaman. React melepas ref saat Activity disembunyikan dan memasangnya lagi
 * saat ditampilkan: kosongkan iframe saat disembunyikan, pulihkan src-nya saat
 * kembali. Didefinisikan di luar komponen agar ref tetap stabil antar-render.
 */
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
export function Player({ title, defaultUrl, servers }: { title: string; defaultUrl?: string; servers: StreamServer[] }) {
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

  const groups = useMemo(() => {
    const map = new Map<string, StreamServer[]>();
    for (const s of options) {
      const q = s.quality ?? "Auto";
      map.set(q, [...(map.get(q) ?? []), s]);
    }
    return [...map.entries()].sort((a, b) => QUALITY_ORDER.indexOf(a[0]) - QUALITY_ORDER.indexOf(b[0]));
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
      <div className="relative aspect-video overflow-hidden bg-black">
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

      {options.length > 0 && (
        <div className="mt-5 space-y-3">
          {groups.map(([quality, list]) => (
            <div key={quality} className="flex flex-wrap items-center gap-2">
              <span className="eyebrow w-14 shrink-0 text-[0.65rem]">{quality}</span>
              {list.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => choose(s)}
                  aria-pressed={s.id === activeId}
                  className={cn(
                    "px-3 py-2 text-xs font-semibold tracking-wider uppercase transition-colors",
                    s.id === activeId ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
