"use client";
import { Heading, Paragraph, SectionWithContainer } from "@/components";
import { NextIcon, PrevIcon } from "@/icons/icons";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface IAmenities {
  title: string;
  description: string;
  items: {
    title: string;
    description: string;
    icon: string;
    src: string;
    color: string;
  }[];
}

// Keep in sync with the duration-[600ms] classes below.
const ANIM_MS = 600;
// Angle between neighbouring icons on the arc, in degrees.
const STEP_DEG = 30;
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

const Amenities: React.FC<IAmenities> = ({ title, description, items }) => {
  const count = items.length;
  const half = Math.floor(count / 2);
  // Icons beyond this distance from the active one are faded out. One hidden
  // slot is kept on each side so the icon that wraps from top to bottom
  // always does it while invisible.
  const visibleRange = Math.max(0, Math.min(2, Math.floor((count - 1) / 2) - 1));

  const [current, setCurrent] = useState(0);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchX = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  // Moves one item at a time and ignores clicks while a move is running, so
  // fast clicking can't leave icons mid-flight or let one cross the arc.
  const run = useCallback(
    (dir: 1 | -1, times: number) => {
      if (busy.current || times <= 0) return;
      busy.current = true;
      setCurrent((c) => (c + dir + count) % count);
      timer.current = setTimeout(() => {
        busy.current = false;
        run(dir, times - 1);
      }, ANIM_MS);
    },
    [count]
  );

  const offsetOf = (index: number) => {
    let o = (((index - current) % count) + count) % count;
    if (o > half) o -= count;
    return o; // 0 = active, positive = upcoming (below), negative = previous (above)
  };

  const goTo = (index: number) => {
    const o = offsetOf(index);
    if (o !== 0) run(o > 0 ? 1 : -1, Math.abs(o));
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) run(dx < 0 ? 1 : -1, 1);
  };

  const active = items[current];

  return (
    <SectionWithContainer sectionClassName="bg-bgClr lg:pb-28">
      <div className="w-full flex flex-col items-center justify-center gap-4">
        <Heading
          level={2}
          className="text-center text-primary uppercase font-medium heading4"
        >
          {title}
        </Heading>
        <Paragraph className="text-center text-white heading3 font-montaga capitalize tracking-wider">
          {description}
        </Paragraph>

        <div className="w-full lg:grid grid-cols-2 gap-4 flex flex-col-reverse items-center mt-8">
          {/* Left: text and controls */}
          <div className="w-full flex-col h-full justify-center flex gap-4">
            <div
              key={current}
              aria-live="polite"
              className="flex flex-col lg:gap-4 gap-2 min-h-[10rem] animate-fade-up motion-reduce:animate-none"
            >
              <Heading
                level={3}
                className="text-white capitalize font-montaga text-2xl"
              >
                {active.title}
              </Heading>
              <Paragraph className="description1 text-white/90">
                {active.description.trim()}
              </Paragraph>
            </div>
            <div className="flex gap-1 items-center">
              <button
                type="button"
                onClick={() => run(-1, 1)}
                aria-label="Previous amenity"
                className="text-white hover:scale-110 active:scale-95 transition-transform w-8 aspect-square flex items-center justify-center"
              >
                <PrevIcon />
              </button>
              <button
                type="button"
                onClick={() => run(1, 1)}
                aria-label="Next amenity"
                className="text-white hover:scale-110 active:scale-95 transition-transform w-8 aspect-square flex items-center justify-center"
              >
                <NextIcon />
              </button>
              <div className="text-white heading4 flex gap-1 tabular-nums">
                <span>{current + 1}</span>/<span>{count}</span>
              </div>
            </div>
          </div>

          {/* Right: image with orbiting icons */}
          <div className="w-full flex items-center justify-center overflow-hidden pl-8 lg:pl-16 py-6">
            <div
              className="relative shrink-0 w-[292px] lg:w-[496px] aspect-square [--r:146px] lg:[--r:248px] touch-pan-y"
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={onTouchEnd}
            >
              {/* Orbit arc */}
              <div className="absolute inset-0 rounded-full border-l-2 border-[#A0A0A0]" />

              {/* All images are stacked and cross-faded, so they load once and
                  switching is instant. `sizes` keeps the files small. */}
              <div className="absolute inset-[36px] lg:inset-[44px] rounded-full overflow-hidden ring-4 ring-bgClr bg-[#3a2e24]">
                {items.map((item, index) => (
                  <Image
                    key={item.src}
                    src={item.src}
                    alt={index === current ? item.title : ""}
                    aria-hidden={index !== current}
                    fill
                    sizes="(min-width: 1024px) 400px, 220px"
                    loading={index === 0 ? "eager" : "lazy"}
                    className={`object-cover transition-[opacity,transform] duration-[600ms] ${EASE} motion-reduce:transition-none ${
                      index === current
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-[1.06]"
                    }`}
                  />
                ))}
              </div>

              {/* Icons. Each one is rotated around the centre and then
                  counter-rotated, so it travels along the arc and stays upright. */}
              {items.map((item, index) => {
                const o = offsetOf(index);
                const distance = Math.abs(o);
                const isActive = o === 0;
                const isVisible = distance <= visibleRange;
                const angle = -o * STEP_DEG;
                const scale = isActive ? 1 : isVisible ? 0.78 : 0.5;
                const opacity = isActive
                  ? 1
                  : isVisible
                    ? 1 - distance * 0.15
                    : 0;

                return (
                  <button
                    key={item.title}
                    type="button"
                    tabIndex={isVisible ? 0 : -1}
                    aria-label={`Show ${item.title}`}
                    aria-current={isActive}
                    onClick={() => goTo(index)}
                    className={`absolute left-1/2 top-1/2 z-10 lg:w-16 w-11 aspect-square rounded-full flex items-center justify-center will-change-transform transition-[transform,opacity,box-shadow] duration-[600ms] ${EASE} motion-reduce:transition-none ${
                      isActive
                        ? "border-[3px] border-white shadow-[0_0_0_6px_rgba(214,89,23,0.35)]"
                        : "border-2 border-white/80 hover:border-white"
                    } ${isVisible ? "cursor-pointer" : "pointer-events-none"}`}
                    style={{
                      backgroundColor: item.color,
                      opacity,
                      transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(calc(var(--r) * -1)) rotate(${-angle}deg) scale(${scale})`,
                    }}
                  >
                    <span className="relative lg:w-8 w-6 aspect-square">
                      <Image
                        src={item.icon}
                        alt=""
                        fill
                        sizes="32px"
                        // Tiny PNGs: serve as-is rather than waiting on the optimizer.
                        unoptimized
                        className="object-contain"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </SectionWithContainer>
  );
};

export default Amenities;
