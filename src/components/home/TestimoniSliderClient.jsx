
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

import { storageUrlClient } from "../../lib/api-client";
import { useLiveApi } from "../../lib/useLiveApi";

function getAvatar(testimoni) {
  if (testimoni?.photo) {
    return storageUrlClient(testimoni.photo);
  }

  if (testimoni?.avatar) {
    return storageUrlClient(testimoni.avatar);
  }

  return "/images/avatar-placeholder.png";
}

export default function TestimoniSliderClient() {
  const {
    data: testimoni,
    status,
  } = useLiveApi("/api/v1/testimoni");

  if (status === "loading") {
    return (
      <p className="empty-state">
        Memuat testimoni...
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="empty-state">
        Testimoni belum dapat dimuat.
      </p>
    );
  }

  if (!testimoni.length) {
    return (
      <p className="empty-state">
        Testimoni akan segera ditampilkan.
      </p>
    );
  }

  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      slidesPerView={1}
      spaceBetween={24}
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
      }}
      loop={testimoni.length > 1}
      pagination={{ clickable: true }}
      breakpoints={{
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      }}
    >
      {testimoni.map((t) => (
        <SwiperSlide key={t.id}>
          <article className="testimonial-card">
            <div className="testimonial-head">
              <img
                className="testimonial-avatar"
                src={getAvatar(t)}
                alt={t.nama ?? "Jamaah Hasan Tour"}
                loading="lazy"
              />

              <div>
                <strong className="testimonial-name">
                  {t.nama ?? "Jamaah Hasan Tour"}
                </strong>
              </div>
            </div>

            <p className="testimonial-text">
              “{t.testimoni ?? t.pesan ?? ""}”
            </p>
          </article>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
