
import { useLiveApi } from "../../lib/useLiveApi";

export default function GalleryGridClient() {
  const {
    data: gallery,
    status,
  } = useLiveApi("/api/v1/gallery");

  return (
    <section className="section container">
      {status === "loading" && (
        <p className="empty-state">
          Memuat galeri...
        </p>
      )}

      {status === "error" && (
        <p className="empty-state">
          Galeri belum dapat dimuat.
        </p>
      )}

      {status === "success" && gallery.length === 0 && (
        <p className="empty-state">
          Galeri akan segera ditampilkan.
        </p>
      )}

      {status === "success" && gallery.length > 0 && (
        <div className="gallery-grid">
          {gallery.map((g) => (
            <figure
              className="gallery-item"
              key={g.id}
            >
              <img
                src={g.photo_url}
                alt={
                  g.title ??
                  "Dokumentasi Umrah Hasan Tour"
                }
                loading="lazy"
              />

              {(g.title || g.category) && (
                <figcaption>
                  {g.title && (
                    <strong>{g.title}</strong>
                  )}

                  {g.category && (
                    <span>{g.category}</span>
                  )}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
