"use client";
import Image from "next/image";
import { Heading } from "@/components";
import SliderSwip from "../SliderSwip";
import { Autoplay, EffectFade } from "swiper/modules";

interface DoAtHotelProps {
  title: string;
  description: string;
  images: string[];
  index?: number;
}
const DoAtHotelCard: React.FC<DoAtHotelProps> = ({
  title,
  description,
  images,
  index = 0,
}) => {
  return (
    <div className="flex flex-col gap-6 bg-white">
      <SliderSwip
        data={images}
        modules={[Autoplay, EffectFade]}
        loop={true}
        effect="fade"
        fadeEffect={{
          crossFade: true,
        }}
        autoplay={{ delay: 3500 + index * 500, disableOnInteraction: false }}
        speed={1200}
        allowTouchMove={false}
        slidesPerView={1}
        classNameSwiper="w-full"
        classNameSwiperSlide="w-full"
      >
        {(image) => (
          <div className="relative md:aspect-[4/1.5] aspect-[4/3.08] w-full">
            <Image
              src={image}
              alt={title}
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </SliderSwip>

      <div className="w-full bg-white pb-4 px-2 min-h-[180px] flex flex-col gap-4 max-md:pb-12">
        <Heading level={3} className="capitalize font-montaga heading3">
          {title}
        </Heading>
        <p className="text-light">{description}</p>
      </div>
    </div>
  );
};

export default DoAtHotelCard;
