"use client";

import { useSyncExternalStore } from "react";

// Satu interval per detik untuk semua komponen yang butuh jam berjalan.
let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

function snapshot() {
  if (!now) now = Date.now();
  return now;
}

/** Waktu sekarang (epoch ms) yang diperbarui tiap detik; null saat render di server. */
export function useNow(): number | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
