import { isSafeHttpsUrl } from "@/shared/lib/validation";

export function cleanText(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).replace(/\s+/g, " ").trim();
}

export function optText(value: unknown): string | undefined {
  const s = cleanText(value);
  return s ? s : undefined;
}

/**
 * Judul Donghub kadang berisi dua versi dipisah tab, mis.
 * "Soul Land 2\t\t\t\tSoul Land 2 Episode 183 Subtitle Indonesia". Ambil bagian pertama.
 */
export function firstTitle(value: unknown): string {
  if (typeof value !== "string") return cleanText(value);
  return cleanText(value.split(/\t+/)[0]);
}

export function cleanScore(value: unknown): string | undefined {
  const m = cleanText(value).match(/\d+(?:[.,]\d+)?/);
  if (!m) return undefined;
  const n = Number(m[0].replace(",", "."));
  return n > 0 ? n.toFixed(2) : undefined;
}

/**
 * URL gambar yang aman. Thumbnail WordPress kecil ("-100x150.png") diganti ke
 * file aslinya agar tidak pecah di layar besar.
 */
export function posterUrl(value: unknown): string | undefined {
  if (!isSafeHttpsUrl(value)) return undefined;
  return value.replace(/-(\d{2,3})x(\d{2,3})(\.(?:jpe?g|png|webp))$/i, (all, w: string, _h, ext: string) =>
    Number(w) < 400 ? ext : all,
  );
}

export function paragraphs(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value];
  return list
    .flatMap((p) => (typeof p === "string" ? p.split(/\n\s*\n|\n/) : []))
    .map(cleanText)
    .filter(Boolean);
}

/** Ambil nomor episode dari teks/slug, mis. "episode-05-subtitle" → "5". */
export function episodeNumber(value: unknown): string | undefined {
  const s = cleanText(value);
  const m = s.match(/(?:episode|eps?)[\s-]*(\d+(?:\.\d+)?)/i) ?? s.match(/^(\d+(?:\.\d+)?)$/);
  return m ? String(Number(m[1])) : undefined;
}

/**
 * Buang item null. Dengan `key`, buang juga item yang key-nya sudah muncul:
 * upstream kadang mengirim entri ganda (mis. episode yang sama dua kali di
 * "latest"), yang membuat React key bentrok dan kartu tampil dobel.
 */
export function compact<T>(list: (T | null)[], key?: (item: T) => string): T[] {
  const seen = new Set<string>();
  return list.filter((x): x is T => {
    if (x === null) return false;
    if (!key) return true;
    const k = key(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export const bySlug = (item: { slug: string }) => item.slug;

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}
