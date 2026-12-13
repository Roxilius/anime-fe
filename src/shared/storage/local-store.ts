"use client";

import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "roxilius:storage";

/**
 * Data kecil di localStorage yang bisa dibaca banyak komponen dan ikut
 * berubah saat tab lain mengubahnya. Isi selalu divalidasi lewat `parse`
 * karena localStorage bisa berisi apa saja.
 */
export function createLocalStore<T>(key: string, parse: (raw: unknown) => T, empty: T) {
  let cachedRaw: string | null | undefined;
  let cachedValue: T = empty;

  function read(): T {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return empty;
    }
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    try {
      cachedValue = raw ? parse(JSON.parse(raw)) : empty;
    } catch {
      cachedValue = empty;
    }
    return cachedValue;
  }

  function write(value: T) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Penyimpanan penuh atau diblokir: abaikan, fitur ini bersifat tambahan.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  function subscribe(listener: () => void) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === key) listener();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(CHANGE_EVENT, listener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(CHANGE_EVENT, listener);
    };
  }

  /** Nilai tersimpan; null saat render di server (belum diketahui). */
  function useValue(): T | null {
    return useSyncExternalStore(subscribe, read, () => null);
  }

  return { read, write, useValue, update: (fn: (v: T) => T) => write(fn(read())) };
}
