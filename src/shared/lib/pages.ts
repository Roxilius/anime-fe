export type PageSlot = number | "gap";

/**
 * Nomor halaman untuk pager: selalu halaman pertama dan terakhir, ditambah
 * `radius` halaman di kiri-kanan halaman aktif. Celah diganti "gap".
 * Contoh: pageList(5, 42) -> [1, "gap", 4, 5, 6, "gap", 42].
 */
export function pageList(page: number, total: number, radius = 1): PageSlot[] {
  if (total <= 1) return [1];
  const current = Math.min(Math.max(1, page), total);
  const from = Math.max(2, current - radius);
  const to = Math.min(total - 1, current + radius);
  const out: PageSlot[] = [1];
  if (from > 2) out.push(from === 3 ? 2 : "gap");
  for (let p = from; p <= to; p++) out.push(p);
  if (to < total - 1) out.push(to === total - 2 ? total - 1 : "gap");
  out.push(total);
  return out;
}
