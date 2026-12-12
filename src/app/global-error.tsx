"use client";

// Menggantikan root layout saat layout itu sendiri gagal: tidak ada CSS global
// di sini, jadi gaya ditulis inline.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0a0a0b", color: "#edeae4", fontFamily: "system-ui, sans-serif" }}>
        <title>Terjadi kesalahan · Roxilius·Anime</title>
        <main style={{ padding: 24, maxWidth: 520 }}>
          <p style={{ color: "#ff2e4d", letterSpacing: "0.14em", textTransform: "uppercase", fontSize: 12, fontWeight: 700 }}>Gangguan</p>
          <h1 style={{ fontSize: 40, lineHeight: 1, fontStyle: "italic", margin: "12px 0 16px" }}>Situs gagal dimuat.</h1>
          <p style={{ color: "#8b877f" }}>Coba muat ulang beberapa saat lagi.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 24, padding: "14px 24px", background: "#edeae4", color: "#0a0a0b", border: 0, fontWeight: 700, textTransform: "uppercase", cursor: "pointer" }}
          >
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
