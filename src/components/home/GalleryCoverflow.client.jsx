import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-coverflow";

export default function GalleryCoverflowClient({ gallery = [] }) {
  if (!gallery.length) {
    return <p className="empty-state">Galeri akan segera ditampilkan.</p>;
  }

  return (
    <Swiper
      modules={[EffectCoverflow, Autoplay]}
      effect="coverflow"
      grabCursor={true}
      centeredSlides={true}
      slidesPerView="auto"
      loop={gallery.length > 1}
      autoplay={{ delay: 2500 }}
      coverflowEffect={{
        rotate: 30,
        stretch: 0,
        depth: 120,
        modifier: 1,
        slideShadows: true,
      }}
      className="gallery-coverflow"
    >
      {gallery.map((g) => (
        <SwiperSlide key={g.id} style={{ width: "300px" }}>
          <img
            src={g.photo_url}
            alt={g.title || "Galeri Umrah"}
            loading="lazy"
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}