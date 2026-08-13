import { storageUrlClient } from "../../lib/api-client";
import { useLiveApi } from "../../lib/useLiveApi";

export default function BeritaGridClient() {
  const {
    data: berita,
    status,
  } = useLiveApi("/api/v1/berita");

  return (
    <section className="section container">
      {status === "loading" && (
        <p className="empty-state">
          Memuat berita...
        </p>
      )}

      {status === "error" && (
        <p className="empty-state">
          Berita belum dapat dimuat.
        </p>
      )}

      {status === "success" && berita.length === 0 && (
        <p className="empty-state">
          Berita akan segera diperbarui.
        </p>
      )}

      {status === "success" && berita.length > 0 && (
        <div className="berita-grid">
          {berita.map((b) => (
            <article
              className="berita-card"
              key={b.id ?? b.slug}
            >
              {b.thumbnail && (
                <div className="berita-media">
                  <img
                    src={storageUrlClient(b.thumbnail)}
                    alt={b.judul ?? "Berita Hasan Tour"}
                    loading="lazy"
                  />
                </div>
              )}

              <div className="berita-content">
                <h3 className="berita-title">
                  {b.judul}
                </h3>

                <p className="berita-excerpt">
                  {String(b.konten ?? "")
                    .replace(/<br\s*\/?>/gi, " ")
                    .replace(/<[^>]*>/g, "")
                    .slice(0, 160)}
                  …
                </p>

                <a
                  href={`/berita/detail?slug=${encodeURIComponent(
                    b.slug ?? ""
                  )}`}
                  className="berita-link"
                >
                  Baca Selengkapnya →
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
