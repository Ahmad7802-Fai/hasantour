import { useEffect, useMemo, useState } from "react";
import {
  appUrl,
  fetchApiClient,
  storageUrlClient,
} from "../../lib/api-client";

export default function PaketUmrahClient() {
  const [paket, setPaket] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    let requestInFlight = false;

    async function loadPaket({ showLoading = false } = {}) {
      if (requestInFlight) {
        return;
      }

      requestInFlight = true;

      try {
        if (showLoading) {
          setStatus("loading");
        }

        const data = await fetchApiClient("/api/v1/paket-umrah");

        if (!active) {
          return;
        }

        setPaket(data);
        setStatus("success");
      } catch (error) {
        console.error("Gagal mengambil paket umrah:", error);

        if (!active) {
          return;
        }

        // Saat initial load gagal, tampilkan error.
        // Saat background refresh gagal, pertahankan data lama.
        if (showLoading) {
          setPaket([]);
          setStatus("error");
        }
      } finally {
        requestInFlight = false;
      }
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") {
        loadPaket();
      }
    }

    // Initial request
    loadPaket({ showLoading: true });

    // Re-fetch saat user kembali ke tab website.
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    // Re-fetch berkala selama tab aktif.
    const intervalId = window.setInterval(
      refreshWhenVisible,
      60_000
    );

    return () => {
      active = false;

      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener(
        "visibilitychange",
        refreshWhenVisible
      );
    };
  }, []);

  const paketHome = useMemo(() => {
    return [...paket]
      .filter((p) => p.is_active === "1" || p.is_active === 1)
      .sort((a, b) => {
        if (a.tglberangkat && b.tglberangkat) {
          return (
            new Date(a.tglberangkat).getTime() -
            new Date(b.tglberangkat).getTime()
          );
        }

        return (a.id ?? 0) - (b.id ?? 0);
      })
      .slice(0, 3);
  }, [paket]);

  return (
    <section id="paket" className="section container paket-featured">
      <header className="section-header">
        <h2 className="section-title">Paket Umrah</h2>

        <p className="section-desc">
          Pilihan paket terbaik dengan keberangkatan terjadwal
        </p>
      </header>

      {status === "loading" && (
        <p className="empty-state">
          Memuat paket umrah...
        </p>
      )}

      {status === "error" && (
        <p className="empty-state">
          Paket belum dapat dimuat. Silakan muat ulang halaman.
        </p>
      )}

      {status === "success" && paketHome.length === 0 && (
        <p className="empty-state">
          Paket belum tersedia saat ini.
        </p>
      )}

      {status === "success" && paketHome.length > 0 && (
        <div className="paket-grid">
          {paketHome.map((p, index) => (
            <article
              key={p.id ?? p.slug}
              className={`paket-card ${index === 0 ? "highlight" : ""}`}
            >
              <div className="paket-media">
                <img
                  src={storageUrlClient(
                    p.photo,
                    "/images/paket-placeholder.png"
                  )}
                  alt={p.title ?? "Paket Umrah"}
                  loading="lazy"
                />
              </div>

              <div className="paket-content">
                <h3 className="paket-title">
                  {p.title}
                </h3>

                {p.tglberangkat && (
                  <p className="paket-date">
                    Berangkat: {p.tglberangkat}
                  </p>
                )}

                <div className="paket-price">
                  Mulai
                  <strong>
                    {" "}
                    Rp{" "}
                    {Number(p.quad ?? 0).toLocaleString("id-ID")}
                  </strong>
                </div>

                <a
                  className="paket-cta"
                  href={appUrl(`/paket-umrah/${p.slug}`)}
                >
                  Detail Paket →
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
