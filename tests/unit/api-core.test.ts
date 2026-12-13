import { describe, expect, it, vi } from "vitest";

import { ApiError, apiBaseUrl, fetchApi, seg, withQuery } from "@/shared/api/core";

const BASE = "https://api.test";

function respond(status: number, body: unknown, headers: Record<string, string> = {}) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status, headers }));
}

describe("apiBaseUrl", () => {
  it("menerima https dan membuang slash akhir", () => {
    expect(apiBaseUrl({ ANIME_API_URL: "https://x.vercel.app/" })).toBe("https://x.vercel.app");
  });

  it("menerima http hanya untuk localhost", () => {
    expect(apiBaseUrl({ ANIME_API_URL: "http://localhost:4010" })).toBe("http://localhost:4010");
    expect(() => apiBaseUrl({ ANIME_API_URL: "http://evil.com" })).toThrow(/https/);
  });

  it("gagal jika kosong atau tidak valid", () => {
    expect(() => apiBaseUrl({})).toThrow(/ANIME_API_URL/);
    expect(() => apiBaseUrl({ ANIME_API_URL: "bukan url" })).toThrow();
  });
});

describe("fetchApi", () => {
  it("memanggil prefix /api/v1/anime dan mengembalikan data + meta", async () => {
    const fetchImpl = respond(200, { success: true, data: { a: 1 }, meta: { source: "samehadaku" } });
    const res = await fetchApi("/samehadaku/home", { baseUrl: BASE, fetchImpl });
    expect(fetchImpl).toHaveBeenCalledWith(`${BASE}/api/v1/anime/samehadaku/home`, expect.anything());
    expect(res).toEqual({ ok: true, data: { a: 1 }, meta: { source: "samehadaku" } });
  });

  it("404 menjadi nilai, bukan error", async () => {
    const res = await fetchApi("/x", { baseUrl: BASE, fetchImpl: respond(404, { success: false }) });
    expect(res).toEqual({ ok: false, status: 404 });
  });

  it("503 menjadi ApiError busy dengan Retry-After", async () => {
    const fetchImpl = respond(503, { success: false, message: "upstream rate limited" }, { "retry-after": "60" });
    const err = await fetchApi("/x", { baseUrl: BASE, fetchImpl }).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(503);
    expect(err.busy).toBe(true);
    expect(err.retryAfter).toBe(60);
    expect(err.message).toBe("upstream rate limited");
  });

  it("429 juga busy, 502 tidak", async () => {
    const e429 = await fetchApi("/x", { baseUrl: BASE, fetchImpl: respond(429, {}) }).catch((e) => e);
    const e502 = await fetchApi("/x", { baseUrl: BASE, fetchImpl: respond(502, {}) }).catch((e) => e);
    expect(e429.busy).toBe(true);
    expect(e502.busy).toBe(false);
  });

  it("200 dengan success:false atau body rusak menjadi 502", async () => {
    const bad = await fetchApi("/x", { baseUrl: BASE, fetchImpl: respond(200, { success: false }) }).catch((e) => e);
    expect(bad.status).toBe(502);
    const broken = vi.fn(async () => new Response("<html>", { status: 200 }));
    const err = await fetchApi("/x", { baseUrl: BASE, fetchImpl: broken }).catch((e) => e);
    expect(err.status).toBe(502);
  });

  it("gagal jaringan menjadi 504", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    const err = await fetchApi("/x", { baseUrl: BASE, fetchImpl }).catch((e) => e);
    expect(err.status).toBe(504);
  });

  it.each(["samehadaku/home", "//evil.com/x", "/a/../b"])("menolak path %s tanpa memanggil jaringan", async (p) => {
    const fetchImpl = respond(200, {});
    await expect(fetchApi(p, { baseUrl: BASE, fetchImpl })).rejects.toThrow(/path/);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe("seg / withQuery", () => {
  it("meng-escape segmen path", () => {
    expect(seg`/animekompi/search/${"one piece/../x"}`).toBe("/animekompi/search/one%20piece%2F..%2Fx");
  });

  it("menyusun query dan membuang nilai kosong", () => {
    expect(withQuery("/samehadaku/search", { q: "one piece", page: 2, x: undefined })).toBe(
      "/samehadaku/search?q=one%20piece&page=2",
    );
    expect(withQuery("/a", {})).toBe("/a");
  });
});
