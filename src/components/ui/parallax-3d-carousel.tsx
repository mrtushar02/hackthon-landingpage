"use client";

import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Swiper as SwiperInstance } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  A11y,
  Autoplay,
  EffectCoverflow,
  Mousewheel,
  Parallax,
  Scrollbar,
} from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/scrollbar";
import "./parallax-3d-carousel.css";

export interface Parallax3dCardItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  bio: string;
  image?: string;
  badgeLogo?: string;
  badgeText?: string;
  ctaLabel?: string;
}

export interface Parallax3dCarouselProps {
  items: Parallax3dCardItem[];
  onSelect: (id: string) => void;
  ariaLabel?: string;
}

export function Parallax3dCarousel({
  items,
  onSelect,
  ariaLabel = "Visionaries carousel",
}: Parallax3dCarouselProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  return (
    <div className="p3d-wrapper" aria-label={ariaLabel}>
      <Swiper
        className="p3d-swiper"
        modules={[A11y, Autoplay, EffectCoverflow, Mousewheel, Parallax, Scrollbar]}
        onSwiper={(s) => {
          swiperRef.current = s;
        }}
        direction="horizontal"
        loop={false}
        rewind
        speed={1100}
        initialSlide={items.length >= 3 ? 1 : 0}
        slidesPerView="auto"
        spaceBetween={24}
        centeredSlides
        parallax
        mousewheel={{ forceToAxis: true }}
        effect="coverflow"
        coverflowEffect={{
          rotate: 28,
          stretch: 0,
          depth: 90,
          modifier: 1,
          slideShadows: true,
        }}
        autoplay={{
          delay: 3000,
          pauseOnMouseEnter: true,
          disableOnInteraction: false,
        }}
        scrollbar={{ draggable: true }}
        breakpoints={{
          0: { spaceBetween: 16 },
          640: { spaceBetween: 24 },
          1024: { spaceBetween: 30 },
          1360: { spaceBetween: 36 },
        }}
      >
        <div
          slot="container-start"
          className="p3d-parallax-bg"
          data-swiper-parallax="550"
          data-swiper-parallax-scale="0.86"
          aria-hidden="true"
        />

        {items.map((item) => {
          const initials = item.name
            .replace(/\b(Prof\.|Dr\.|\(Dr\.\))\s*/gi, "")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0] ?? "")
            .join("")
            .toUpperCase();

          return (
            <SwiperSlide key={item.id} className="p3d-slide" tag="figure">
              <div
                className="p3d-popout"
                data-swiper-parallax="30"
                data-swiper-parallax-scale="0.92"
                data-swiper-parallax-opacity="0.82"
                data-swiper-parallax-duration="950"
              >
                <div
                  className="p3d-media"
                  data-swiper-parallax="70"
                  data-swiper-parallax-duration="1500"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="p3d-media-img"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  ) : (
                    <div className="p3d-media-fallback">{initials}</div>
                  )}

                  {item.badgeLogo || item.badgeText ? (
                    <span className="p3d-crest-badge">
                      {item.badgeLogo ? (
                        <span className="p3d-crest-circle" aria-hidden="true">
                          <img
                            src={item.badgeLogo}
                            alt=""
                            loading="lazy"
                            draggable={false}
                          />
                        </span>
                      ) : null}
                      <span>{item.badgeText ?? item.organization}</span>
                    </span>
                  ) : null}
                </div>

                <h3
                  className="p3d-title"
                  data-swiper-parallax="75"
                  data-swiper-parallax-duration="1000"
                >
                  {item.name}
                </h3>

                <h4
                  className="p3d-subtitle"
                  data-swiper-parallax="75"
                  data-swiper-parallax-duration="1350"
                >
                  {item.role}
                </h4>

                <figcaption
                  className="p3d-caption"
                  data-swiper-parallax="75"
                  data-swiper-parallax-duration="1200"
                >
                  <p>{item.bio}</p>
                </figcaption>

                <button
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className="p3d-action"
                  data-swiper-parallax="75"
                  data-swiper-parallax-opacity="0.35"
                  data-swiper-parallax-duration="1600"
                >
                  <span>{item.ctaLabel ?? "Visit Site"}</span>
                  <ArrowRight aria-hidden="true" />
                </button>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      <div className="p3d-nav-row" aria-label="Visionaries carousel controls">
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Previous visionary"
          className="p3d-nav-btn"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/55">
          Drag or click arrows · {items.length} visionaries
        </span>
        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          aria-label="Next visionary"
          className="p3d-nav-btn"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
