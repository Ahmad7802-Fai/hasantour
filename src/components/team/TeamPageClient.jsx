import { storageUrlClient } from "../../lib/api-client";
import { useLiveApi } from "../../lib/useLiveApi";

function initials(name = "") {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return "HT";
  }

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function TeamPageClient() {
  const {
    data: team,
    status,
  } = useLiveApi("/api/v1/team");

  return (
    <section className="section container team-list">
      {status === "loading" && (
        <p className="empty-state">
          Memuat data tim...
        </p>
      )}

      {status === "error" && (
        <p className="empty-state">
          Data tim belum dapat dimuat.
        </p>
      )}

      {status === "success" && team.length === 0 && (
        <p className="empty-state">
          Data tim sedang diperbarui.
        </p>
      )}

      {status === "success" && team.length > 0 && (
        <div className="team-grid">
          {team.map((t) => (
            <article
              className="team-card"
              key={t.id}
            >
              <div className="team-photo">
                {t.photo ? (
                  <img
                    src={storageUrlClient(t.photo)}
                    alt={t.nama ?? "Tim Hasan Tour"}
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="team-avatar-placeholder"
                    aria-label={t.nama ?? "Tim Hasan Tour"}
                  >
                    {initials(t.nama)}
                  </div>
                )}
              </div>

              <div className="team-content">
                <h3>{t.nama}</h3>

                <p className="team-role">
                  {t.jabatan}
                </p>

                {t.deskripsi && (
                  <p className="team-desc">
                    {t.deskripsi}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
