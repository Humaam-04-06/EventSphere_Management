"use client";
import React, {
  useEffect,
  useRef,
  useState,
  createContext,
  useContext,
} from "react";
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
import { AnimatePresence, motion } from "motion/react";

interface CarouselProps {
  items: React.ReactNode[];
  initialScroll?: number;
}

export type CarouselCardData = {
  src: string;
  title: string;
  category: string;
  price: string;
  badge: string;
  dimensions: string;
  features: string[];
  specs: { fiber: string; power: string; passes: string; freight: string };
  content: React.ReactNode;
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
            <span className="w-2.5 h-2.5 rounded-full bg-[#c86142] animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Swipe or use controls to browse booth packages
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="h-10 w-10 rounded-full bg-[#1e2025] hover:bg-[#25282e] border border-white/[0.1] text-[#f4f1eb] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-lg active:scale-95"
              onClick={scrollLeft}
              disabled={!canScrollLeft}
              title="Scroll Left"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5 text-[#f4f1eb]" />
            </button>
            <button
              className="h-10 w-10 rounded-full bg-[#1e2025] hover:bg-[#25282e] border border-white/[0.1] text-[#f4f1eb] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-lg active:scale-95"
              onClick={scrollRight}
              disabled={!canScrollRight}
              title="Scroll Right"
            >
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 text-[#f4f1eb]" />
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
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }

    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    onCardClose(index);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 h-screen z-50 overflow-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="bg-black/85 backdrop-blur-xl h-full w-full fixed inset-0 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              ref={containerRef}
              className="max-w-4xl w-full bg-[#16181b] border border-white/[0.14] shadow-2xl z-[60] my-8 p-6 sm:p-10 rounded-3xl font-sans relative max-h-[90vh] overflow-y-auto"
            >
              <button
                className="sticky top-2 ml-auto h-9 w-9 bg-white/[0.08] hover:bg-white/[0.16] rounded-full flex items-center justify-center transition-colors cursor-pointer text-[#f4f1eb]"
                onClick={handleClose}
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#c86142]/20 text-[#c86142] border border-[#c86142]/30 font-semibold">
                  {card.category}
                </span>
                <span className="text-xs font-mono text-[#a19d95]">
                  {card.dimensions}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-bold font-display text-[#f4f1eb] mt-2 mb-2">
                {card.title}
              </h2>

              <div className="text-2xl font-mono font-bold text-[#c86142] mb-6">
                {card.price} <span className="text-xs text-[#a19d95] font-normal">/ expo duration</span>
              </div>

              {card.content}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Outer Card Button matching Apple Cards Carousel */}
      <motion.button
        onClick={handleOpen}
        className="rounded-3xl bg-[#16181b] border border-white/[0.1] hover:border-white/[0.22] h-[480px] w-[290px] sm:w-[350px] overflow-hidden flex flex-col justify-between p-6 sm:p-7 relative z-10 transition-all duration-300 shadow-2xl text-left group cursor-pointer active:scale-[0.98]"
      >
        {/* Background Image with Dark Vignette Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={card.src}
            alt={card.title}
            className="object-cover w-full h-full transition-transform duration-700 ease-out group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#121316]/85 to-[#121316]/65" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:16px_16px]" />
        </div>

        {/* Top Header */}
        <div className="relative z-10">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.1]">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#c86142] font-semibold">
              {card.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/[0.1] text-[10px] font-mono text-[#f4f1eb]">
              {card.dimensions}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold font-display text-[#f4f1eb] mt-4 mb-1 group-hover:text-[#c86142] transition-colors leading-tight">
            {card.title}
          </h3>
          <div className="text-lg font-mono font-bold text-[#c86142]">
            {card.price}
          </div>
        </div>

        {/* Bottom Specs & Action Hint */}
        <div className="relative z-10">
          <div className="space-y-1.5 text-xs font-mono text-[#d1cec7] mb-5">
            {card.features.slice(0, 3).map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] text-xs shrink-0" />
                <span className="truncate">{f}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-white/[0.1] flex items-center justify-between text-xs font-mono text-[#a19d95] group-hover:text-[#f4f1eb] transition-colors">
            <span>Tap to inspect booth blueprint</span>
            <div className="w-6 h-6 rounded-full bg-white/[0.1] flex items-center justify-center text-white group-hover:bg-[#c86142] transition-colors">
              <FontAwesomeIcon icon={faStore} className="text-[10px]" />
            </div>
          </div>
        </div>
      </motion.button>
    </>
  );
};
