// Validasi input dari URL sebelum diteruskan ke backend. Backend juga
// memvalidasi, tapi menolak lebih awal menghemat request dan kuota upstream.

const MAX_PARAM = 200;
const MAX_QUERY = 100;
const MAX_PAGE = 10_000;

/**
 * Slug/id dari segmen URL (sudah di-decode oleh Next.js). Menolak path
 * traversal, pemisah path, spasi, dan karakter kontrol.
 */
export function isValidSlug(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > MAX_PARAM) return false;
  if (value.includes("..")) return false;
  return !/[\s/\\?#\u0000-\u001f\u007f]/.test(value);
}

export function parsePage(value: unknown): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string" || !/^\d{1,5}$/.test(raw)) return 1;
  const n = Number(raw);
  return n >= 1 && n <= MAX_PAGE ? n : 1;
}

export function parseQuery(value: unknown): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return null;
  const q = raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (q.length < 2 || q.length > MAX_QUERY) return null;
  return q;
}

/** Hanya URL https absolut yang boleh masuk ke iframe atau link keluar. */
export function isSafeHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
