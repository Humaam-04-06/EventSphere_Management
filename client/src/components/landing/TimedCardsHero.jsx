import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Layers, MapPin, ArrowRight, Bookmark, User, Compass, Calendar, Sparkles } from "lucide-react";

const EXPO_DATA = [
  {
    venue: "Zurich Trade Fair · Hall 4 & 5",
    dates: "OCT 14 - 17, 2026",
    title: "ROBOTECH",
    title2: "WORLD EXPO",
    category: "Autonomous Systems & Industrial Robotics",
    description:
      "The premier global summit for industrial automation, robotics engineering, and embodied intelligence. Over 350 enterprise exhibitors, 4 live keynote stages, and 12,000 sqm of interactive exhibition floor space.",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1920&q=80",
    boothsAvailable: 28,
    totalBooths: 180,
  },
  {
    venue: "Boston Convention Center · Exhibition Hall A",
    dates: "NOV 03 - 06, 2026",
    title: "BIOMED",
    title2: "GLOBAL CONGRESS",
    category: "Biotechnology, Genomics & Clinical Innovation",
    description:
      "Connecting pharmaceutical leaders, biotech startups, and clinical research institutions. Features specialized B2B networking pavilions, poster presentations, and live digital demo rooms.",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1920&q=80",
    boothsAvailable: 14,
    totalBooths: 120,
  },
  {
    venue: "Milan Exhibition Hub · Fiera Milano",
    dates: "DEC 01 - 04, 2026",
    title: "ATELIER",
    title2: "DESIGN BIENNALE",
    category: "Architecture, Industrial Design & Spatial Materials",
    description:
      "A global showcase of contemporary architectural systems, sustainable materials, and industrial craft. Featuring curated designer booths, material libraries, and international design symposiums.",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80",
    boothsAvailable: 19,
    totalBooths: 140,
  },
  {
    venue: "Tokyo Big Sight · East Exhibition Hall",
    dates: "JAN 18 - 21, 2027",
    title: "FUTURE GRID",
    title2: "ENERGY EXPO",
    category: "Clean Tech, Smart Grids & Hydrogen Systems",
    description:
      "Asia-Pacific's largest exhibition dedicated to next-generation energy infrastructure, grid reliability, and decarbonization technologies with delegates from over 40 countries.",
    image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1920&q=80",
    boothsAvailable: 35,
    totalBooths: 200,
  },
  {
    venue: "ExCeL London · Royal Victoria Dock",
    dates: "FEB 10 - 13, 2027",
    title: "FINTECH",
    title2: "TRADE FORUM",
    category: "Global Financial Infrastructure & Regulatory Tech",
    description:
      "Bringing together institutional banking architects, cloud compliance leaders, and digital asset providers across 3 days of high-velocity executive deal-making and exhibition halls.",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80",
    boothsAvailable: 11,
    totalBooths: 95,
  },
  {
    venue: "Singapore EXPO · Halls 1 to 3",
    dates: "MAR 04 - 07, 2027",
    title: "AEROSPACE",
    title2: "MOBILITY SUMMIT",
    category: "Advanced Avionics, Spacecraft & Urban Flight",
    description:
      "The premier aerospace exhibition in Southeast Asia showcasing sustainable propulsion, satellite architectures, and autonomous cargo systems to global defense and commercial buyers.",
    image: "https://images.unsplash.com/photo-1517976487507-5b3b4b45a9b7?auto=format&fit=crop&w=1920&q=80",
    boothsAvailable: 22,
    totalBooths: 150,
  },
];

export default function TimedCardsHero() {
  const containerRef = useRef(null);
  const nextHandlerRef = useRef(null);
  const prevHandlerRef = useRef(null);
  const cardClickHandlerRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let ctx = gsap.context(() => {
      let order = [0, 1, 2, 3, 4, 5];
      let detailsEven = true;
      let isAnimating = false;
      let stopped = false;

      let offsetTop = 200;
      let offsetLeft = 700;
      let cardWidth = 220;
      let cardHeight = 320;
      let gap = 30;
      let numberSize = 50;
      const ease = "sine.inOut";

      function getCard(index) {
        return `#card${index}`;
      }
      function getCardContent(index) {
        return `#card-content-${index}`;
      }
      function getSliderItem(index) {
        return `#slide-item-${index}`;
      }

      function updateLayoutBounds() {
        const height = window.innerHeight;
        const width = window.innerWidth;
        offsetTop = height - 440;
        offsetLeft = Math.max(width - 860, 480);
      }

      function init() {
        updateLayoutBounds();
        const [active, ...rest] = order;
        const detailsActive = detailsEven ? "#details-even" : "#details-odd";
        const detailsInactive = detailsEven ? "#details-odd" : "#details-even";
        const width = window.innerWidth;

        gsap.set("#pagination", {
          top: offsetTop + 350,
          left: offsetLeft,
          y: 200,
          opacity: 0,
          zIndex: 60,
        });
        gsap.set("nav", { y: -100, opacity: 0 });

        gsap.set(getCard(active), {
          x: 0,
          y: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        });
        gsap.set(getCardContent(active), { x: 0, y: 0, opacity: 0 });
        gsap.set(detailsActive, { opacity: 0, zIndex: 22, x: -100 });
        gsap.set(detailsInactive, { opacity: 0, zIndex: 12 });
        gsap.set(`${detailsInactive} .text`, { y: 60 });
        gsap.set(`${detailsInactive} .title-1`, { y: 80 });
        gsap.set(`${detailsInactive} .title-2`, { y: 80 });
        gsap.set(`${detailsInactive} .desc`, { y: 40 });
        gsap.set(`${detailsInactive} .cta`, { y: 40 });

        gsap.set(".progress-sub-foreground", {
          width: 500 * (1 / order.length) * (active + 1),
        });

        rest.forEach((i, index) => {
          gsap.set(getCard(i), {
            x: offsetLeft + 400 + index * (cardWidth + gap),
            y: offsetTop,
            width: cardWidth,
            height: cardHeight,
            zIndex: 30,
            borderRadius: 16,
          });
          gsap.set(getCardContent(i), {
            x: offsetLeft + 400 + index * (cardWidth + gap),
            zIndex: 40,
            y: offsetTop + cardHeight - 110,
          });
          gsap.set(getSliderItem(i), { x: (index + 1) * numberSize });
        });

        gsap.set(".indicator", { x: -window.innerWidth });

        const startDelay = 0.5;

        gsap.to(".cover", {
          x: width + 400,
          delay: 0.4,
          ease,
          onComplete: () => {
            startAutoTimer();
          },
        });

        rest.forEach((i, index) => {
          gsap.to(getCard(i), {
            x: offsetLeft + index * (cardWidth + gap),
            zIndex: 30,
            delay: startDelay + 0.05 * index,
            ease,
          });
          gsap.to(getCardContent(i), {
            x: offsetLeft + index * (cardWidth + gap),
            zIndex: 40,
            delay: startDelay + 0.05 * index,
            ease,
          });
        });

        gsap.to("#pagination", { y: 0, opacity: 1, ease, delay: startDelay });
        gsap.to("nav", { y: 0, opacity: 1, ease, delay: startDelay });
        gsap.to(detailsActive, { opacity: 1, x: 0, ease, delay: startDelay });
      }

      function resetProgressIndicator() {
        gsap.killTweensOf(".indicator");
        gsap.set(".indicator", { x: -window.innerWidth });
      }

      function startAutoTimer() {
        if (stopped) return;
        resetProgressIndicator();
        gsap.to(".indicator", {
          x: 0,
          duration: 4.5,
          ease: "linear",
          onComplete: () => {
            if (stopped) return;
            gsap.to(".indicator", {
              x: window.innerWidth,
              duration: 0.8,
              ease,
              onComplete: () => {
                if (stopped) return;
                gsap.set(".indicator", { x: -window.innerWidth });
                stepNext().then(() => {
                  startAutoTimer();
                });
              },
            });
          },
        });
      }

      function stepNext() {
        if (isAnimating) return Promise.resolve();
        isAnimating = true;

        return new Promise((resolve) => {
          order.push(order.shift());
          detailsEven = !detailsEven;

          const detailsActive = detailsEven ? "#details-even" : "#details-odd";
          const detailsInactive = detailsEven ? "#details-odd" : "#details-even";

          const activeEl = containerRef.current;
          if (!activeEl) {
            isAnimating = false;
            return resolve();
          }

          const currentItem = EXPO_DATA[order[0]];
          setActiveSlide(order[0]);

          const venueEl = activeEl.querySelector(`${detailsActive} .venue-text`);
          const datesEl = activeEl.querySelector(`${detailsActive} .dates-tag`);
          const title1El = activeEl.querySelector(`${detailsActive} .title-1`);
          const title2El = activeEl.querySelector(`${detailsActive} .title-2`);
          const descEl = activeEl.querySelector(`${detailsActive} .desc`);
          const categoryEl = activeEl.querySelector(`${detailsActive} .category-tag`);

          if (venueEl) venueEl.textContent = currentItem.venue;
          if (datesEl) datesEl.textContent = currentItem.dates;
          if (title1El) title1El.textContent = currentItem.title;
          if (title2El) title2El.textContent = currentItem.title2;
          if (descEl) descEl.textContent = currentItem.description;
          if (categoryEl) categoryEl.textContent = currentItem.category;

          gsap.set(detailsActive, { zIndex: 22 });
          gsap.to(detailsActive, { opacity: 1, delay: 0.25, ease });
          gsap.to(`${detailsActive} .venue-text`, { y: 0, delay: 0.1, duration: 0.5, ease });
          gsap.to(`${detailsActive} .title-1`, { y: 0, delay: 0.12, duration: 0.5, ease });
          gsap.to(`${detailsActive} .title-2`, { y: 0, delay: 0.14, duration: 0.5, ease });
          gsap.to(`${detailsActive} .desc`, { y: 0, delay: 0.2, duration: 0.4, ease });
          gsap.to(`${detailsActive} .cta`, { y: 0, delay: 0.25, duration: 0.4, ease });
          gsap.set(detailsInactive, { zIndex: 12 });

          const [active, ...rest] = order;
          const prv = rest[rest.length - 1];

          gsap.set(getCard(prv), { zIndex: 10 });
          gsap.set(getCard(active), { zIndex: 20 });
          gsap.to(getCard(prv), { scale: 1.25, ease });

          gsap.to(getCardContent(active), {
            y: offsetTop + cardHeight - 10,
            opacity: 0,
            duration: 0.3,
            ease,
          });
          gsap.to(getSliderItem(active), { x: 0, ease });
          gsap.to(getSliderItem(prv), { x: -numberSize, ease });
          gsap.to(".progress-sub-foreground", {
            width: 500 * (1 / order.length) * (active + 1),
            ease,
          });

          gsap.to(getCard(active), {
            x: 0,
            y: 0,
            ease,
            width: window.innerWidth,
            height: window.innerHeight,
            borderRadius: 0,
            onComplete: () => {
              const xPosition = offsetLeft + (rest.length - 1) * (cardWidth + gap);
              gsap.set(getCard(prv), {
                x: xPosition,
                y: offsetTop,
                width: cardWidth,
                height: cardHeight,
                zIndex: 30,
                borderRadius: 16,
                scale: 1,
              });
              gsap.set(getCardContent(prv), {
                x: xPosition,
                y: offsetTop + cardHeight - 110,
                opacity: 1,
                zIndex: 40,
              });
              gsap.set(getSliderItem(prv), { x: rest.length * numberSize });

              gsap.set(detailsInactive, { opacity: 0 });
              gsap.set(`${detailsInactive} .venue-text`, { y: 60 });
              gsap.set(`${detailsInactive} .title-1`, { y: 80 });
              gsap.set(`${detailsInactive} .title-2`, { y: 80 });
              gsap.set(`${detailsInactive} .desc`, { y: 40 });
              gsap.set(`${detailsInactive} .cta`, { y: 40 });

              isAnimating = false;
              resolve();
            },
          });

          rest.forEach((i, index) => {
            if (i !== prv) {
              const xPosition = offsetLeft + index * (cardWidth + gap);
              gsap.set(getCard(i), { zIndex: 30 });
              gsap.to(getCard(i), {
                x: xPosition,
                y: offsetTop,
                width: cardWidth,
                height: cardHeight,
                ease,
                delay: 0.1 * (index + 1),
              });
              gsap.to(getCardContent(i), {
                x: xPosition,
                y: offsetTop + cardHeight - 110,
                opacity: 1,
                zIndex: 40,
                ease,
                delay: 0.1 * (index + 1),
              });
              gsap.to(getSliderItem(i), {
                x: (index + 1) * numberSize,
                ease,
              });
            }
          });
        });
      }

      function stepPrev() {
        if (isAnimating) return Promise.resolve();
        isAnimating = true;

        return new Promise((resolve) => {
          order.unshift(order.pop());
          detailsEven = !detailsEven;

          const detailsActive = detailsEven ? "#details-even" : "#details-odd";
          const detailsInactive = detailsEven ? "#details-odd" : "#details-even";

          const activeEl = containerRef.current;
          if (!activeEl) {
            isAnimating = false;
            return resolve();
          }

          const currentItem = EXPO_DATA[order[0]];
          setActiveSlide(order[0]);

          const venueEl = activeEl.querySelector(`${detailsActive} .venue-text`);
          const datesEl = activeEl.querySelector(`${detailsActive} .dates-tag`);
          const title1El = activeEl.querySelector(`${detailsActive} .title-1`);
          const title2El = activeEl.querySelector(`${detailsActive} .title-2`);
          const descEl = activeEl.querySelector(`${detailsActive} .desc`);
          const categoryEl = activeEl.querySelector(`${detailsActive} .category-tag`);

          if (venueEl) venueEl.textContent = currentItem.venue;
          if (datesEl) datesEl.textContent = currentItem.dates;
          if (title1El) title1El.textContent = currentItem.title;
          if (title2El) title2El.textContent = currentItem.title2;
          if (descEl) descEl.textContent = currentItem.description;
          if (categoryEl) categoryEl.textContent = currentItem.category;

          gsap.set(detailsActive, { zIndex: 22 });
          gsap.to(detailsActive, { opacity: 1, delay: 0.25, ease });
          gsap.to(`${detailsActive} .venue-text`, { y: 0, delay: 0.1, duration: 0.5, ease });
          gsap.to(`${detailsActive} .title-1`, { y: 0, delay: 0.12, duration: 0.5, ease });
          gsap.to(`${detailsActive} .title-2`, { y: 0, delay: 0.14, duration: 0.5, ease });
          gsap.to(`${detailsActive} .desc`, { y: 0, delay: 0.2, duration: 0.4, ease });
          gsap.to(`${detailsActive} .cta`, { y: 0, delay: 0.25, duration: 0.4, ease });
          gsap.set(detailsInactive, { zIndex: 12 });

          const [active, ...rest] = order;
          const prv = rest[0];

          gsap.set(getCard(prv), { zIndex: 10 });
          gsap.set(getCard(active), { zIndex: 20 });
          gsap.to(getCard(prv), { scale: 1.25, ease });

          gsap.to(getCardContent(active), {
            y: offsetTop + cardHeight - 10,
            opacity: 0,
            duration: 0.3,
            ease,
          });
          gsap.to(getSliderItem(active), { x: 0, ease });
          gsap.to(getSliderItem(prv), { x: numberSize, ease });
          gsap.to(".progress-sub-foreground", {
            width: 500 * (1 / order.length) * (active + 1),
            ease,
          });

          gsap.to(getCard(active), {
            x: 0,
            y: 0,
            ease,
            width: window.innerWidth,
            height: window.innerHeight,
            borderRadius: 0,
            onComplete: () => {
              isAnimating = false;
              resolve();
            },
          });

          rest.forEach((i, index) => {
            const xPosition = offsetLeft + index * (cardWidth + gap);
            gsap.set(getCard(i), { zIndex: 30 });
            gsap.to(getCard(i), {
              x: xPosition,
              y: offsetTop,
              width: cardWidth,
              height: cardHeight,
              borderRadius: 16,
              scale: 1,
              ease,
              delay: 0.08 * index,
            });
            gsap.to(getCardContent(i), {
              x: xPosition,
              y: offsetTop + cardHeight - 110,
              opacity: 1,
              zIndex: 40,
              ease,
              delay: 0.08 * index,
            });
            gsap.to(getSliderItem(i), {
              x: (index + 1) * numberSize,
              ease,
            });
          });
        });
      }

      function handleCardClick(clickedIndex) {
        if (isAnimating) return;
        const currentActive = order[0];
        if (clickedIndex === currentActive) return;

        stopped = true;
        resetProgressIndicator();

        const steps = (order.indexOf(clickedIndex) + order.length) % order.length;
        let chain = Promise.resolve();
        for (let s = 0; s < steps; s++) {
          chain = chain.then(() => stepNext());
        }
        chain.then(() => {
          stopped = false;
          startAutoTimer();
        });
      }

      nextHandlerRef.current = () => {
        stopped = true;
        resetProgressIndicator();
        stepNext().then(() => {
          stopped = false;
          startAutoTimer();
        });
      };

      prevHandlerRef.current = () => {
        stopped = true;
        resetProgressIndicator();
        stepPrev().then(() => {
          stopped = false;
          startAutoTimer();
        });
      };

      cardClickHandlerRef.current = handleCardClick;

      init();

      const handleResize = () => {
        updateLayoutBounds();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#050000] text-[#ffffff] font-sans select-none"
    >
      {/* Top Progress Indicator in Sheryians Flame Orange */}
      <div className="indicator fixed left-0 right-0 top-0 h-[3px] z-[60] bg-[#e8602e] shadow-[0_0_12px_rgba(232,96,46,0.8)]" />

      {/* Modern Sheryians-Style EventSphere Navbar */}
      <nav className="fixed left-0 top-0 right-0 z-50 flex items-center justify-between px-8 py-5 border-b border-[#302c2a]/60 backdrop-blur-md bg-[#050000]/70 text-xs uppercase tracking-wider font-medium">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#140d0a] border border-[#302c2a] flex items-center justify-center text-[#e8602e] shadow-sm">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#ffffff] tracking-wide flex items-center gap-1.5">
              <span>EventSphere</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#e8602e] animate-pulse" />
            </div>
            <div className="text-[10px] text-[#9b9999] lowercase tracking-normal -mt-0.5">trade & expo infrastructure</div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-8 text-[13px] text-[#9b9999]">
          <a href="#expos" className="relative cursor-pointer text-[#ffffff] font-semibold transition-colors after:content-[''] after:absolute after:-bottom-2.5 after:left-0 after:right-0 after:h-[2px] after:bg-[#e8602e]">
            Expos & Summits
          </a>
          <a href="#floorplan" className="cursor-pointer hover:text-[#ffffff] transition-colors">
            Interactive Floor Plan
          </a>
          <a href="#portals" className="cursor-pointer hover:text-[#ffffff] transition-colors">
            For Exhibitors
          </a>
          <a href="#agenda" className="cursor-pointer hover:text-[#ffffff] transition-colors">
            Schedule & Keynotes
          </a>
        </div>

        <div className="flex items-center gap-4">
          <button className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs text-[#9b9999] hover:text-[#ffffff] border border-[#302c2a] hover:border-[#4e4a48] bg-[#0c0c0c] transition-colors">
            <User className="w-3.5 h-3.5 text-[#e8602e]" />
            <span>Sign In</span>
          </button>
          
          {/* Sheryians Gradient Shimmer Button */}
          <div className="p-[0.5px] rounded-xl bg-gradient-to-b from-white/30 to-transparent">
            <button className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-[#e8602e] to-[#c95326] text-white hover:shadow-[0_0_25px_rgba(232,96,46,0.6)] active:scale-95 transition-all">
              Book a Booth
            </button>
          </div>
        </div>
      </nav>

      {/* Dynamic Background Cards & Thumbnails */}
      <div id="demo">
        {EXPO_DATA.map((item, index) => (
          <React.Fragment key={index}>
            <div
              className="card absolute left-0 top-0 bg-center bg-cover shadow-2xl cursor-pointer transition-all duration-300 filter brightness-90 border border-[#302c2a]/40"
              id={`card${index}`}
              style={{ backgroundImage: `linear-gradient(to top, rgba(5,0,0,0.95) 0%, rgba(5,0,0,0.4) 50%, rgba(5,0,0,0.7) 100%), url(${item.image})` }}
              onClick={() => cardClickHandlerRef.current?.(index)}
            />
            <div
              className="card-content absolute left-0 top-0 text-[#ffffff] pl-4 pointer-events-none"
              id={`card-content-${index}`}
            >
              <div className="content-start w-6 h-[3px] rounded-full bg-[#e8602e]" />
              <div className="content-place mt-1 text-[11px] font-mono text-[#9b9999] tracking-tight">
                {item.dates}
              </div>
              <div className="content-title-1 font-semibold text-[18px] font-display text-[#ffffff]">
                {item.title}
              </div>
              <div className="content-title-2 font-semibold text-[18px] font-display text-[#e8602e]">
                {item.title2}
              </div>
              <div className="text-[10px] text-[#9b9999] mt-0.5">
                {item.boothsAvailable} of {item.totalBooths} booths left
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Details Even Container (Sheryians Aesthetic) */}
      <div
        className="details absolute top-[210px] left-[50px] md:left-[80px] z-[22] max-w-[580px]"
        id="details-even"
      >
        {/* Sheryians Technical Bracket Tag */}
        <div className="venue-box overflow-hidden mb-3">
          <div className="venue-text relative w-fit inline-flex items-center gap-2 px-3 py-1 bg-[#e8602e21] border border-[#e8602e] text-[12px] text-[#ffffff] font-mono">
            <span className="corner-dot-tl"></span>
            <span className="corner-dot-tr"></span>
            <span className="corner-dot-bl"></span>
            <span className="corner-dot-br"></span>
            <MapPin className="w-3.5 h-3.5 text-[#e8602e]" />
            <span>{EXPO_DATA[0].venue}</span>
            <span className="text-[#4e4a48]">|</span>
            <span className="dates-tag text-[#ff703c] font-bold">{EXPO_DATA[0].dates}</span>
          </div>
        </div>

        <div className="title-box-1 overflow-hidden">
          <div className="title-1 font-bold text-[56px] md:text-[76px] font-display leading-[0.95] tracking-tight text-[#ffffff]">
            {EXPO_DATA[0].title}
          </div>
        </div>

        <div className="title-box-2 overflow-hidden mt-1">
          <div className="title-2 font-bold text-[56px] md:text-[76px] font-display leading-[0.95] tracking-tight text-[#e8602e]">
            {EXPO_DATA[0].title2}
          </div>
        </div>

        <div className="mt-2 text-xs font-mono uppercase tracking-wider text-[#9b9999] category-tag">
          {EXPO_DATA[0].category}
        </div>

        <div className="desc mt-4 text-[#d7d7d7] text-sm md:text-[15px] leading-relaxed">
          {EXPO_DATA[0].description}
        </div>

        <div className="cta mt-8 flex flex-wrap items-center gap-4">
          {/* Sheryians Text-Roll Hover Primary Button */}
          <div className="p-[0.5px] rounded-2xl bg-gradient-to-b from-white/40 to-transparent">
            <button className="group relative overflow-hidden py-3.5 px-8 rounded-2xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#e8602e] to-[#340e00] hover:shadow-[0_0_35px_rgba(232,96,46,0.5)] transition-all cursor-pointer">
              <div className="flex items-center gap-2 transition-transform duration-300 ease-out group-hover:-translate-y-full">
                <span>Reserve Booth Space</span>
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center gap-2 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 text-white">
                <span>Reserve Booth Space</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>

          <button className="px-6 py-3.5 rounded-2xl text-xs font-medium uppercase tracking-wider border border-[#302c2a] hover:border-[#e8602e] text-[#ffffff] bg-[#140d0a] hover:bg-[#210b06] transition-all">
            Explore Floor Plan
          </button>
          
          <button className="w-11 h-11 rounded-2xl border border-[#302c2a] bg-[#140d0a] text-[#9b9999] hover:text-[#e8602e] hover:border-[#e8602e] grid place-items-center transition-colors">
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Details Odd Container */}
      <div
        className="details absolute top-[210px] left-[50px] md:left-[80px] z-[22] max-w-[580px]"
        id="details-odd"
      >
        <div className="venue-box overflow-hidden mb-3">
          <div className="venue-text relative w-fit inline-flex items-center gap-2 px-3 py-1 bg-[#e8602e21] border border-[#e8602e] text-[12px] text-[#ffffff] font-mono">
            <span className="corner-dot-tl"></span>
            <span className="corner-dot-tr"></span>
            <span className="corner-dot-bl"></span>
            <span className="corner-dot-br"></span>
            <MapPin className="w-3.5 h-3.5 text-[#e8602e]" />
            <span>{EXPO_DATA[0].venue}</span>
            <span className="text-[#4e4a48]">|</span>
            <span className="dates-tag text-[#ff703c] font-bold">{EXPO_DATA[0].dates}</span>
          </div>
        </div>

        <div className="title-box-1 overflow-hidden">
          <div className="title-1 font-bold text-[56px] md:text-[76px] font-display leading-[0.95] tracking-tight text-[#ffffff]">
            {EXPO_DATA[0].title}
          </div>
        </div>

        <div className="title-box-2 overflow-hidden mt-1">
          <div className="title-2 font-bold text-[56px] md:text-[76px] font-display leading-[0.95] tracking-tight text-[#e8602e]">
            {EXPO_DATA[0].title2}
          </div>
        </div>

        <div className="mt-2 text-xs font-mono uppercase tracking-wider text-[#9b9999] category-tag">
          {EXPO_DATA[0].category}
        </div>

        <div className="desc mt-4 text-[#d7d7d7] text-sm md:text-[15px] leading-relaxed">
          {EXPO_DATA[0].description}
        </div>

        <div className="cta mt-8 flex flex-wrap items-center gap-4">
          <div className="p-[0.5px] rounded-2xl bg-gradient-to-b from-white/40 to-transparent">
            <button className="group relative overflow-hidden py-3.5 px-8 rounded-2xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#e8602e] to-[#340e00] hover:shadow-[0_0_35px_rgba(232,96,46,0.5)] transition-all cursor-pointer">
              <div className="flex items-center gap-2 transition-transform duration-300 ease-out group-hover:-translate-y-full">
                <span>Reserve Booth Space</span>
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center gap-2 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 text-white">
                <span>Reserve Booth Space</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>

          <button className="px-6 py-3.5 rounded-2xl text-xs font-medium uppercase tracking-wider border border-[#302c2a] hover:border-[#e8602e] text-[#ffffff] bg-[#140d0a] hover:bg-[#210b06] transition-all">
            Explore Floor Plan
          </button>
          
          <button className="w-11 h-11 rounded-2xl border border-[#302c2a] bg-[#140d0a] text-[#9b9999] hover:text-[#e8602e] hover:border-[#e8602e] grid place-items-center transition-colors">
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pagination Container */}
      <div
        className="pagination absolute left-0 top-0 inline-flex items-center z-[60]"
        id="pagination"
      >
        <button
          type="button"
          aria-label="Previous Slide"
          className="w-12 h-12 rounded-2xl border border-[#302c2a] bg-[#140d0a]/90 text-[#ffffff] hover:border-[#e8602e] grid place-items-center cursor-pointer transition-all active:scale-95 shadow-md"
          onClick={() => prevHandlerRef.current?.()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Next Slide"
          className="w-12 h-12 rounded-2xl border border-[#302c2a] bg-[#140d0a]/90 text-[#ffffff] hover:border-[#e8602e] grid place-items-center cursor-pointer transition-all active:scale-95 ml-3 shadow-md"
          onClick={() => nextHandlerRef.current?.()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>

        <div className="progress-sub-container ml-6 w-[340px] md:w-[480px] h-[40px] flex items-center">
          <div className="progress-sub-background w-full h-[2px] bg-[#302c2a]">
            <div className="progress-sub-foreground h-[2px] bg-[#e8602e] shadow-[0_0_8px_rgba(232,96,46,0.8)]" />
          </div>
        </div>

        <div
          className="slide-numbers relative w-[50px] h-[50px] overflow-hidden ml-3"
          id="slide-numbers"
        >
          {EXPO_DATA.map((_, index) => (
            <div
              key={index}
              className="item absolute top-0 left-0 w-[50px] h-[50px] grid place-items-center text-[#ffffff] font-display text-2xl font-bold"
              id={`slide-item-${index}`}
            >
              0{index + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Opening Curtain Cover */}
      <div className="cover absolute left-0 top-0 w-screen h-screen bg-[#050000] z-[100] pointer-events-none" />
    </div>
  );
}
