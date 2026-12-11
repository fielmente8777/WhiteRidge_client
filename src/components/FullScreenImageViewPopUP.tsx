"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BsFullscreen, BsFullscreenExit } from "react-icons/bs";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { IoClose } from "react-icons/io5";

interface FullScreenImageViewPopUPProps {
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  src: string;
  showModal: boolean;
  imageArray: string[];
  title?: string;
}

const iconButton =
  "flex items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const FullScreenImageViewPopUP: React.FC<FullScreenImageViewPopUPProps> = ({
  setShowModal,
  src,
  imageArray,
  title,
}) => {
  const images = useMemo(
    () => Array.from(new Set(imageArray.filter(Boolean))),
    [imageArray]
  );
  const total = images.length;

  const [index, setIndex] = useState(() => Math.max(0, images.indexOf(src)));
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setShowModal(false);
  }, [setShowModal]);

  const next = useCallback(
    () => setIndex((i) => (i + 1) % total),
    [total]
  );
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + total) % total),
    [total]
  );

  // Keyboard, scroll lock and focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) close();
      else if (e.key === "ArrowRight" && total > 1) next();
      else if (e.key === "ArrowLeft" && total > 1) prev();
    };
    const onFullscreen = () => setIsFullscreen(!!document.fullscreenElement);

    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFullscreen);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    // The chat widget iframe uses the maximum z-index, so hide it while open.
    const chat = document.getElementById("chatbot-iframe");
    const previousChatVisibility = chat?.style.visibility ?? "";
    if (chat) chat.style.visibility = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.body.style.overflow = previousOverflow;
      if (chat) chat.style.visibility = previousChatVisibility;
    };
  }, [close, next, prev, total]);

  // Keep the active thumbnail in view.
  useEffect(() => {
    const thumb = thumbsRef.current?.children[index] as HTMLElement | undefined;
    thumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      dialogRef.current?.requestFullscreen?.().catch(() => {});
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null || total < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  };

  if (total === 0) return null;

  const current = images[index];
  // Render the neighbours too (hidden) so they are already loaded on next/prev.
  const preload = new Set(
    total > 1 ? [images[(index + 1) % total], images[(index - 1 + total) % total]] : []
  );

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} gallery` : "Image gallery"}
      className="fixed inset-0 z-[60] flex flex-col bg-[#120d09]/95 backdrop-blur-md animate-fade-in motion-reduce:animate-none"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8 md:py-5">
        <div className="min-w-0">
          {title && (
            <h3 className="truncate font-montaga text-lg capitalize text-white md:text-2xl">
              {title}
            </h3>
          )}
          {total > 1 && (
            <p className="text-xs tracking-[0.2em] text-white/60 tabular-nums md:text-sm">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
            className={`${iconButton} h-10 w-10 max-md:hidden`}
          >
            {isFullscreen ? <BsFullscreenExit /> : <BsFullscreen />}
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close gallery"
            className={`${iconButton} h-10 w-10 text-2xl hover:bg-primary`}
          >
            <IoClose />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div
        className="relative flex-1 min-h-0 px-2 md:px-24"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        <div className="relative h-full w-full select-none">
          {!loaded[current] && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-primary" />
            </div>
          )}
          {images.map((image) =>
            image === current || preload.has(image) ? (
              <Image
                key={image}
                src={image}
                alt={title ? `${title} photo` : "Gallery photo"}
                fill
                sizes="100vw"
                quality={80}
                onLoad={() => setLoaded((l) => (l[image] ? l : { ...l, [image]: true }))}
                className={`object-contain transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                  image === current && loaded[image]
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-[0.98]"
                }`}
              />
            ) : null
          )}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className={`${iconButton} absolute left-3 top-1/2 h-11 w-11 -translate-y-1/2 text-2xl md:left-8 md:h-14 md:w-14 md:text-3xl hover:bg-primary`}
            >
              <FiChevronLeft />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className={`${iconButton} absolute right-3 top-1/2 h-11 w-11 -translate-y-1/2 text-2xl md:right-8 md:h-14 md:w-14 md:text-3xl hover:bg-primary`}
            >
              <FiChevronRight />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {total > 1 && (
        <div className="px-4 py-4 md:py-6">
          <div
            ref={thumbsRef}
            className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center md:gap-3"
          >
            {images.map((image, i) => (
              <button
                key={image}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md transition-all duration-300 md:h-16 md:w-24 ${
                  i === index
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-[#120d09] opacity-100"
                    : "opacity-50 hover:opacity-90"
                }`}
              >
                <Image src={image} alt="" fill sizes="96px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FullScreenImageViewPopUP;
