import { useMemo } from "react";
import { storageUrlClient } from "../../lib/api-client";
import { useLiveApi } from "../../lib/useLiveApi";

function cleanContent(value = "") {
  return String(value)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export default function BeritaDetailClient() {
  const {
    data: berita,
    status,
  } = useLiveApi("/api/v1/berita");

  const slug = useMemo(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return new URLSearchParams(window.location.search).get("slug") ?? "";
  }, []);


  const artikel = useMemo(
    () => berita.find((item) => item.slug === slug) ?? null,
    [berita, slug]
  );

  if (status === "loading") {
    return (
      <section className="section container">
        <p className="empty-state">
          Memuat artikel...
        </p>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="section container">
        <p className="empty-state">
          Artikel belum dapat dimuat.
        </p>
      </section>
    );
  }

  if (!artikel) {
    return (
      <section className="section container">
        <p className="empty-state">
          Artikel tidak ditemukan.
        </p>
      </section>
    );
  }

  return (
    <article className="section container berita-detail">
      <a href="/berita" className="berita-detail-back">
        ← Kembali ke Berita
      </a>

      <header className="berita-detail-header">
        {artikel.kategori && (
          <span className="berita-detail-category">
            {artikel.kategori}
          </span>
        )}

        <h1>{artikel.judul}</h1>
      </header>

      {artikel.thumbnail && (
        <div className="berita-detail-media">
          <img
            src={storageUrlClient(artikel.thumbnail)}
            alt={artikel.judul ?? "Berita Hasan Tour"}
          />
        </div>
      )}

      <div className="berita-detail-content">
        {cleanContent(artikel.konten)}
      </div>
    </article>
  );
}
