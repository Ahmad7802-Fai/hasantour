import { useEffect, useMemo, useState } from "react";
import {
  appUrl,
  fetchApiClient,
  storageUrlClient,
} from "../../lib/api-client";

const PRICE_LOW_MAX = 35_000_000;
const PRICE_MID_MAX = 45_000_000;

function isActive(paket) {
  return (
    paket?.is_active === 1 ||
    paket?.is_active === "1" ||
    paket?.is_active === true
  );
}

function localTodayIso() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatPrice(value) {
  return Number(value ?? 0).toLocaleString("id-ID");
}

export default function PaketPageClient() {
  const [paket, setPaket] = useState([]);
  const [status, setStatus] = useState("loading");

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [price, setPrice] = useState("");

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

  const activeSortedPaket = useMemo(() => {
    return [...paket]
      .filter(isActive)
      .sort((a, b) => {
        const dateA = a?.tglberangkat ?? "9999-12-31";
        const dateB = b?.tglberangkat ?? "9999-12-31";

        const dateCompare = dateA.localeCompare(dateB);

        if (dateCompare !== 0) {
          return dateCompare;
        }

        return Number(a?.id ?? 0) - Number(b?.id ?? 0);
      });
  }, [paket]);

  const nearestId = useMemo(() => {
    const today = localTodayIso();

    return (
      activeSortedPaket.find(
        (p) => p?.tglberangkat && p.tglberangkat >= today
      )?.id ?? null
    );
  }, [activeSortedPaket]);

  const filteredPaket = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return activeSortedPaket.filter((p) => {
      if (
        keyword &&
        !String(p?.title ?? "")
          .toLowerCase()
          .includes(keyword)
      ) {
        return false;
      }

      if (date && p?.tglberangkat !== date) {
        return false;
      }

      const quad = Number(p?.quad ?? 0);

      if (price === "low" && !(quad < PRICE_LOW_MAX)) {
        return false;
      }

      if (
        price === "mid" &&
        !(quad >= PRICE_LOW_MAX && quad <= PRICE_MID_MAX)
      ) {
        return false;
      }

      if (price === "high" && !(quad > PRICE_MID_MAX)) {
        return false;
      }

      return true;
    });
  }, [activeSortedPaket, search, date, price]);

  return (
    <>
      <section className="paket-filter">
        <div className="container filter-grid">
          <input
            type="text"
            id="search"
            placeholder="Cari nama paket..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <input
            type="date"
            id="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />

          <select
            id="price"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          >
            <option value="">Semua Harga</option>
            <option value="low">&lt; 35 Juta</option>
            <option value="mid">35–45 Juta</option>
            <option value="high">&gt; 45 Juta</option>
          </select>
        </div>
      </section>

      <section className="section container">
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

        {status === "success" && filteredPaket.length === 0 && (
          <p className="empty-state">
            Tidak ada paket yang sesuai.
          </p>
        )}

        {status === "success" && filteredPaket.length > 0 && (
          <div className="paket-grid">
            {filteredPaket.map((p) => (
              <article
                key={p.id ?? p.slug}
                className={`paket-card ${
                  p.id === nearestId ? "is-nearest" : ""
                }`}
                data-title={String(p.title ?? "").toLowerCase()}
                data-date={p.tglberangkat ?? ""}
                data-price={p.quad ?? 0}
              >
                {p.id === nearestId && (
                  <div className="paket-badge">
                    🔥 Berangkat Terdekat
                  </div>
                )}

                <div className="paket-media">
                  <img
                    src={storageUrlClient(
                      p.photo,
                      "/images/paket-placeholder.png"
                    )}
                    alt={p.title ?? "Paket Umrah Hasan Tour"}
                    loading="lazy"
                  />
                </div>

                <div className="paket-content">
                  <h3>{p.title}</h3>

                  {p.tglberangkat && (
                    <p className="paket-date">
                      📅 {p.tglberangkat}
                    </p>
                  )}

                  <div className="paket-price">
                    Mulai
                    <strong>
                      {" "}Rp {formatPrice(p.quad)}
                    </strong>
                  </div>

                  <a
                    href={appUrl(`/paket-umrah/${p.slug}`)}
                    className="paket-cta"
                  >
                    Detail Paket →
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
