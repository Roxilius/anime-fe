# Roxilius·Anime

Frontend Next.js untuk nonton anime dan donghua subtitle Indonesia. Semua data diambil dari backend Go **anime-be** lewat Server Components, jadi URL backend tidak pernah sampai ke browser.

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui, Motion (`motion/react`)
- Vitest (unit test berbasis fixture rekaman)

## Menjalankan

Butuh Node 22+ dan pnpm.

```bash
pnpm install
cp .env.example .env.local   # isi ANIME_API_URL
pnpm dev                     # http://localhost:3000
```

| Variabel | Wajib | Keterangan |
|---|---|---|
| `ANIME_API_URL` | ya | URL dasar anime-be, mis. `https://roxilius-anime-api.vercel.app`. Harus https, kecuali `http://localhost`/`127.0.0.1`. Hanya dibaca di server. |

## Script

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Server pengembangan |
| `pnpm build` / `pnpm start` | Build dan jalankan produksi |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generate tipe rute lalu `tsc --noEmit` |
| `pnpm test` | Unit test (Vitest), tanpa request ke API asli |

## Struktur

```
src/
  app/            rute tipis (re-export dari features), error/404, /api/stream/[serverId]
  features/       home, catalog, series, watch, search, schedule, genres
  shared/
    api/          klien backend + cache ('use cache', cacheLife, cacheTag)
    sources/      adapter per sumber → model bersama (types.ts)
    ui/ layout/ motion/ lib/
tests/            unit test + fixture JSON
```
