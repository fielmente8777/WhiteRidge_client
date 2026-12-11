"use client";
import React, { useState } from "react";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Navigation, Pagination, Thumbs } from "swiper/modules";
// Import Swiper styles
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "swiper/css/pagination";
import Image from "next/image";
import { BsArrowsFullscreen } from "react-icons/bs";
import { NextIcon, PrevIcon } from "@/icons/icons";
import FullScreenImageViewPopUP from "../FullScreenImageViewPopUP";

const toSrc = (src) => (typeof src === "string" ? src : src.src);
const altFor = (title, image, i) =>
  title ? `${title} photo ${i + 1}` : image.alt;

const ThumbsCardsSlider = ({ images, index, title = "" }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState("");

  const imageArray = images.map((image) => toSrc(image.src));

  const openPopup = (src) => {
    setSelected(src);
    setShowModal(true);
  };

  return (
    <div className="w-full thumbs">
      <Swiper
        style={{
          "--swiper-navigation-color": "#fff",
          "--swiper-pagination-color": "#000",
        }}
        speed={600}
        grabCursor
        spaceBetween={10}
        navigation={{
          nextEl: ".thumbs-next" + index,
          prevEl: ".thumbs-prev" + index,
        }}
        thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
        modules={[FreeMode, Navigation, Thumbs, Pagination]}
        pagination={{
          el: ".thumb-page" + index,
          clickable: true,
          type: "fraction",
          renderFraction: (currentClass, totalClass) => {
            return `<span class="${currentClass} font-montaga text-[#262626]"></span><span class="text-[#262626] inline-block"> /</span> <span class="${totalClass} font-montaga text-[#262626]"></span>`;
          },
        }}
        className="mySwiper2"
      >
        {images.map((image, i) => (
          <SwiperSlide key={i} className="relative aspect-[4/3] w-full">
            <button
              type="button"
              onClick={() => openPopup(toSrc(image.src))}
              aria-label={`View ${title || "room"} photo ${i + 1} in full screen`}
              className="group absolute inset-0 block w-full cursor-zoom-in overflow-hidden"
            >
              <Image
                src={image.src}
                alt={altFor(title, image, i)}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-all duration-300 group-hover:bg-primary md:opacity-0 md:group-hover:opacity-100">
                <BsArrowsFullscreen className="h-4 w-4" />
              </span>
            </button>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="flex mt-6 items-center justify-between w-full">
        <button
          type="button"
          aria-label="Previous photo"
          className={`disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:active:scale-100 thumbs-prev${index} text-primary hover:scale-105 active:scale-95 w-8 aspect-square flex items-center justify-center`}
        >
          <PrevIcon />
        </button>
        <Swiper
          onSwiper={setThumbsSwiper}
          spaceBetween={10}
          slidesPerView={images?.length > 7 ? 5 : images?.length}
          freeMode={true}
          watchSlidesProgress={true}
          modules={[FreeMode, Navigation, Thumbs, Pagination]}
          className=" w-full"
        >
          {images?.map((image, i) => (
            <SwiperSlide
              key={i}
              className="relative aspect-[4/3] !w-[3.5rem] !h-[4rem] border cursor-pointer"
            >
              <Image
                src={image.src}
                alt={altFor(title, image, i)}
                fill
                sizes="64px"
                className="object-cover"
              />
            </SwiperSlide>
          ))}
        </Swiper>
        <div
          className={`thumb-page${index} font-montaga !w-[3.5rem] text-[#262626]`}
        >
          <span className="swiper-pagination-current"></span> <span className="text-[#262626] inline-block">/</span>{" "}
          <span className="swiper-pagination-total"></span>
        </div>
        <button
          type="button"
          aria-label="Next photo"
          className={`disabled:opacity-50 thumbs-next${index} text-primary hover:scale-105 w-8 aspect-square active:scale-95 flex items-center justify-center`}
        >
          <NextIcon />
        </button>
      </div>

      {showModal && (
        <FullScreenImageViewPopUP
          setShowModal={setShowModal}
          src={selected}
          showModal={showModal}
          imageArray={imageArray}
          title={title}
        />
      )}
    </div>
  );
};

export default ThumbsCardsSlider;
