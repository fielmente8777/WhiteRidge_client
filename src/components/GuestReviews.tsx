"use client";
import { GuestReviewsProps } from "@/@types/types";
import { Section, Heading, Paragraph } from "@/components";
import { GuestReviewCard } from "./cards";
import SliderSwip from "./SliderSwip";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { NextIcon, PrevIcon } from "@/icons/icons";

const GuestReviews: React.FC<GuestReviewsProps> = ({
  title,
  description,
  items,
}) => {
  const data = items?.length <= 3 ? items.concat(items, items) : items;

  return (
    <Section className="bg-bgClr">
      <div className="flex flex-col items-center justify-center gap-14">
        <div>
          <Heading
            level={2}
            className="text-center text-primary uppercase font-medium heading4"
          >
            {title}
          </Heading>

          <Paragraph className="text-white text-center font-montaga heading3 px-4 mt-3">
            {description}
          </Paragraph>
        </div>
        <div className="w-full flex items-center justify-center gap-4 lg:max-width max-md:px-2 reviews">
          <button aria-label="Previous review" className="reviews-prev text-white lg:block hidden hover:scale-105 active:scale-95 disabled:text-tertiary">
            <PrevIcon />
          </button>
          <SliderSwip
            data={data}
            modules={[Navigation, Pagination, Autoplay]}
            loop={true}
            pagination={{ clickable: true, el: ".reviews-pagination" }}
            navigation={{
              nextEl: ".reviews-next",
              prevEl: ".reviews-prev",
            }}
            autoplay={{ delay: 4000, pauseOnMouseEnter: true }}
            slidesPerView={1}
            spaceBetween={15}
            breakpoints={{
              720: {
                slidesPerView: 1,
                spaceBetween: 20,
                centeredSlides: false,
                loop: false,
                autoplay: false,
              },
            }}
            classNameSwiperSlide="w-full"
          >
            {(item) => <GuestReviewCard {...item} />}
          </SliderSwip>
          <button aria-label="Next review" className="reviews-next text-white lg:block hidden hover:scale-105 active:scale-95 disabled:text-tertiary">
            <NextIcon />
          </button>
        </div>
        <div className="pagination reviews-pagination flex items-center justify-center gap-1 -mt-8 "></div>
      </div>
    </Section>
  );
};

export default GuestReviews;
