"use client";
import React, {
  useEffect,
  useRef,
  useState,
  createContext,
  useContext,
} from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faXmark,
  faCircleCheck,
  faBolt,
  faWifi,
  faTruckRampBox,
  faStore,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "@/lib/utils";
import { acquirePageScrollLock, releasePageScrollLock } from "@/lib/smoothScroll";
import { AnimatePresence, motion } from "motion/react";

interface CarouselProps {
  items: React.ReactNode[];
  initialScroll?: number;
}

export type CarouselCardData = {
  src: string;
  title: string;
  category: string;
  price?: string;
  badge: string;
  dimensions: string;
  features: string[];
  specs: { fiber: string; power: string; passes: string; freight: string };
  content: React.ReactNode | ((close: () => void) => React.ReactNode);
};

export const CarouselContext = createContext<{
  onCardClose: (index: number) => void;
  currentIndex: number;
}>({
  onCardClose: () => {},
  currentIndex: 0,
});

export const Carousel = ({ items, initialScroll = 0 }: CarouselProps) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollLeft = initialScroll;
      checkScrollability();
    }
  }, [initialScroll]);

  const checkScrollability = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  const scrollLeft = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -340, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: 340, behavior: "smooth" });
    }
  };

  const handleCardClose = (index: number) => {
    if (carouselRef.current) {
      const cardWidth = window.innerWidth < 768 ? 260 : 380;
      const gap = 24;
      const scrollPosition = (cardWidth + gap) * index;
      carouselRef.current.scrollTo({
        left: scrollPosition,
        behavior: "smooth",
      });
      setCurrentIndex(index);
    }
  };

  return (
    <CarouselContext.Provider
      value={{ onCardClose: handleCardClose, currentIndex }}
    >
      <div className="relative w-full">
        {/* Navigation Arrows */}
        <div className="flex items-center justify-between px-4 sm:px-8 mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Swipe or use controls to browse booth packages
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="h-10 w-10 rounded-full bg-surface hover:bg-surface-hover border border-subtle text-ink-primary flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-lg active:scale-95"
              onClick={scrollLeft}
              disabled={!canScrollLeft}
              title="Scroll Left"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5 text-ink-primary" />
            </button>
            <button
              className="h-10 w-10 rounded-full bg-surface hover:bg-surface-hover border border-subtle text-ink-primary flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-lg active:scale-95"
              onClick={scrollRight}
              disabled={!canScrollRight}
              title="Scroll Right"
            >
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 text-ink-primary" />
            </button>
          </div>
        </div>

        {/* Carousel Horizontal Scroll Track */}
        <div
          className="flex w-full overflow-x-auto py-4 sm:py-6 scroll-smooth [scrollbar-width:none] no-scrollbar px-4 sm:px-8"
          ref={carouselRef}
          onScroll={checkScrollability}
        >
          <div className="flex flex-row justify-start gap-5 sm:gap-6 w-max">
            {items.map((item, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.5,
                    delay: 0.1 * index,
                    ease: "easeOut",
                  },
                }}
                key={"carousel-card-" + index}
                className="shrink-0"
              >
                {item}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </CarouselContext.Provider>
  );
};

export const AppleCard = ({
  card,
  index,
}: {
  card: CarouselCardData;
  index: number;
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { onCardClose } = useContext(CarouselContext);

  useEffect(() => {
    if (!open) return;

    acquirePageScrollLock();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        onCardClose(index);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      releasePageScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, index, onCardClose]);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    onCardClose(index);
  };

  const modalPortal = (
    <div
      data-lenis-prevent={open ? "" : undefined}
      className={cn(
        "fixed inset-0 h-screen z-[90] overflow-auto flex items-center justify-center p-4",
        !open && "pointer-events-none"
      )}
    >
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.14, ease: "easeOut" } }}
              onClick={handleClose}
              className="bg-[#111112]/75 backdrop-blur-xl h-full w-full fixed inset-0 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.14, ease: "easeOut" } }}
              ref={containerRef}
              className="max-w-4xl w-full bg-sidebar border border-subtle shadow-2xl z-[60] my-8 p-6 sm:p-10 rounded-3xl font-sans relative max-h-[90vh] overflow-y-auto"
            >
              <button
                className="sticky top-2 ml-auto h-9 w-9 bg-ink-primary/[0.09] hover:bg-ink-primary/[0.09] rounded-full flex items-center justify-center transition-colors cursor-pointer text-ink-primary"
                onClick={handleClose}
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono uppercase px-2.5 py-0.5 rounded-full bg-brand/20 text-brand-deep border border-brand/30 font-semibold">
                  {card.category}
                </span>
                <span className="text-xs font-mono text-ink-secondary">
                  {card.dimensions}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary mt-2 mb-6">
                {card.title}
              </h2>

              {typeof card.content === "function" ? card.content(handleClose) : card.content}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      {typeof document !== "undefined" ? createPortal(modalPortal, document.body) : null}

      {/* Outer Card Button matching Apple Cards Carousel */}
      <motion.button
        onClick={handleOpen}
        className="rounded-3xl bg-sidebar border border-subtle hover:border-subtle h-[480px] w-[290px] sm:w-[350px] overflow-hidden flex flex-col justify-between p-6 sm:p-7 relative z-10 transition-all duration-300 shadow-2xl text-left group cursor-pointer active:scale-[0.98]"
      >
        {/* Background Image with Dark Vignette Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={card.src}
            alt={card.title}
            loading="lazy"
            decoding="async"
            className="object-cover w-full h-full transition-transform duration-700 ease-out group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/85 to-surface-deep/65" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:16px_16px]" />
        </div>

        {/* Top Header */}
        <div className="relative z-10">
          <div className="flex items-center justify-between pb-3 border-b border-subtle">
            <span className="text-[11px] font-mono uppercase tracking-wider text-brand-deep font-semibold">
              {card.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface/90 backdrop-blur-md border border-subtle text-[10px] font-mono text-ink-primary">
              {card.dimensions}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold font-display text-ink-primary mt-4 mb-1 group-hover:text-brand-deep transition-colors leading-tight">
            {card.title}
          </h3>
          <span className="text-xs font-sans font-semibold text-brand-deep">
            {card.badge}
          </span>
        </div>

        {/* Bottom Specs & Action Hint */}
        <div className="relative z-10">
          <div className="space-y-1.5 text-xs font-mono text-ink-primary mb-5">
            {card.features.slice(0, 3).map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs shrink-0" />
                <span className="truncate">{f}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-subtle flex items-center justify-between text-xs font-mono text-ink-secondary group-hover:text-ink-primary transition-colors">
            <span>Tap to inspect booth blueprint</span>
            <div className="w-6 h-6 rounded-full bg-ink-primary/[0.09] flex items-center justify-center text-ink-primary group-hover:bg-brand group-hover:text-on-brand transition-colors">
              <FontAwesomeIcon icon={faStore} className="text-[10px]" />
            </div>
          </div>
        </div>
      </motion.button>
    </>
  );
};
