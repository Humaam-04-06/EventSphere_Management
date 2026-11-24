"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBolt,
  faLayerGroup,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";

export const MacbookScroll = ({
  src,
  showGradient = true,
  title,
  badge,
}: {
  src?: string;
  showGradient?: boolean;
  title?: string | React.ReactNode;
  badge?: React.ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end space"],
  });

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (window && window.innerWidth < 768) {
      setIsMobile(true);
    }
  }, []);

  const scaleX = useTransform(
    scrollYProgress,
    [0, 0.3],
    [1.2, isMobile ? 1 : 1.5]
  );
  const scaleY = useTransform(
    scrollYProgress,
    [0, 0.3],
    [0.6, isMobile ? 1 : 1.5]
  );
  const translate = useTransform(scrollYProgress, [0, 1], [0, 1500]);
  const rotate = useTransform(scrollYProgress, [0.1, 0.12, 0.3], [-28, -28, 0]);
  const textTransform = useTransform(scrollYProgress, [0, 0.3], [0, 100]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <div
      ref={ref}
      className="min-h-[200vh] flex flex-col items-center py-0 md:py-80 justify-start flex-shrink-0 [perspective:800px] transform md:scale-100 scale-[0.35] sm:scale-50"
    >
      <motion.h2
        style={{
          translateY: textTransform,
          opacity: textOpacity,
        }}
        className="text-[#f4f1eb] text-3xl font-bold font-display text-center mb-20"
      >
        {title || (
          <span>
            This Operating System is built for Global Scale. <br /> No double-booking. Guaranteed.
          </span>
        )}
      </motion.h2>

      {/* Lid / Screen */}
      <Lid
        src={src}
        scaleX={scaleX}
        scaleY={scaleY}
        rotate={rotate}
        translate={translate}
      />

      {/* Base / Keyboard */}
      <div className="h-[22rem] w-[32rem] bg-gray-200 dark:bg-[#272729] -mt-[14px] rounded-2xl overflow-hidden relative shadow-2xl">
        {/* Above keyboard bar */}
        <div className="h-10 w-full relative">
          <div className="absolute inset-x-0 mx-auto top-3 h-2 w-16 rounded-full bg-[#050505]" />
        </div>
        <div className="flex relative">
          <div className="mx-auto w-[92%] h-full">
            <Keypad />
          </div>
        </div>
        <Trackpad />
        <div className="h-2 w-20 mx-auto inset-x-0 absolute bottom-0 bg-gradient-to-t from-[#272729] to-[#050505] rounded-tr-3xl rounded-tl-3xl" />
        {showGradient && (
          <div className="h-40 w-full absolute bottom-0 inset-x-0 bg-gradient-to-t dark:from-[#141517] to-transparent z-50 pointer-events-none" />
        )}
        {badge && <div className="mx-auto absolute bottom-4 inset-x-0 w-fit">{badge}</div>}
      </div>
    </div>
  );
};

export const Lid = ({
  scaleX,
  scaleY,
  rotate,
  translate,
  src,
}: {
  scaleX: any;
  scaleY: any;
  rotate: any;
  translate: any;
  src?: string;
}) => {
  return (
    <div className="relative [perspective:800px]">
      <div
        style={{
          transform: "perspective(800px) rotateX(-25deg) translateZ(0px)",
          transformOrigin: "bottom",
          transformStyle: "preserve-3d",
        }}
        className="h-[12rem] w-[32rem] bg-[#010101] p-1 rounded-2xl -mb-[1px]"
      >
        <div className="h-full w-full bg-[#050505] rounded-xl flex items-center justify-center relative">
          <div className="absolute top-1 w-2.5 h-2.5 rounded-full bg-[#111] flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-[#0ea5e9]/50" />
          </div>
          <span className="text-[#f4f1eb] font-mono text-sm font-bold tracking-widest opacity-80">
            EventSphere<span className="text-[#c86142]">OS</span>
          </span>
        </div>
      </div>
      <motion.div
        style={{
          scaleX: scaleX,
          scaleY: scaleY,
          rotateX: rotate,
          translateY: translate,
          transformStyle: "preserve-3d",
          transformOrigin: "bottom",
        }}
        className="h-96 w-[32rem] bg-[#010101] p-2 rounded-2xl absolute inset-0 [backface-visibility:hidden] shadow-2xl border border-white/[0.1]"
      >
        <div className="h-full w-full bg-[#050505] rounded-xl overflow-hidden relative border border-white/[0.08]">
          <img
            src={src || "/images/eventsphere-app-screenshot.jpg"}
            alt="EventSphere Management OS Screenshot"
            className="object-cover object-top absolute inset-0 h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-[#f4f1eb] bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/[0.1]">
            <span className="flex items-center gap-1.5 text-[#16a34a]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
              Live Interactive Floor Plan • Hall A
            </span>
            <span className="text-[#a19d95]">Sub-180ms Mutex Active</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const Trackpad = () => {
  return (
    <div className="w-[40%] mx-auto h-32 rounded-xl my-1 bg-[#171718] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]" />
  );
};

export const Keypad = () => {
  return (
    <div className="h-full rounded-md bg-[#050505] p-2 border border-white/[0.08] shadow-inner">
      {/* Functional Keys Row */}
      <div className="flex gap-[3px] mb-1">
        <Kbd className="w-6 text-[6px]">esc</Kbd>
        {Array.from({ length: 12 }).map((_, i) => (
          <Kbd key={i} className="flex-1 text-[6px]">
            F{i + 1}
          </Kbd>
        ))}
        <Kbd className="w-6 text-[6px]">⏻</Kbd>
      </div>

      {/* Number Row */}
      <div className="flex gap-[3px] mb-1">
        <Kbd className="w-6 text-[7px]">`</Kbd>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="].map((k) => (
          <Kbd key={k} className="flex-1 text-[7px]">
            {k}
          </Kbd>
        ))}
        <Kbd className="w-8 text-[7px]">delete</Kbd>
      </div>

      {/* QWERTY Row */}
      <div className="flex gap-[3px] mb-1">
        <Kbd className="w-8 text-[7px]">tab</Kbd>
        {["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"].map((k) => (
          <Kbd key={k} className="flex-1 text-[7px]">
            {k}
          </Kbd>
        ))}
      </div>

      {/* ASDF Row */}
      <div className="flex gap-[3px] mb-1">
        <Kbd className="w-10 text-[7px]">caps</Kbd>
        {["A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'"].map((k) => (
          <Kbd key={k} className="flex-1 text-[7px]">
            {k}
          </Kbd>
        ))}
        <Kbd className="w-10 text-[7px]">return</Kbd>
      </div>

      {/* ZXCV Row */}
      <div className="flex gap-[3px] mb-1">
        <Kbd className="w-12 text-[7px]">shift</Kbd>
        {["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"].map((k) => (
          <Kbd key={k} className="flex-1 text-[7px]">
            {k}
          </Kbd>
        ))}
        <Kbd className="w-12 text-[7px]">shift</Kbd>
      </div>

      {/* Spacebar Row */}
      <div className="flex gap-[3px]">
        <Kbd className="w-7 text-[7px]">fn</Kbd>
        <Kbd className="w-7 text-[7px]">ctrl</Kbd>
        <Kbd className="w-7 text-[7px]">opt</Kbd>
        <Kbd className="w-9 text-[7px]">cmd</Kbd>
        <Kbd className="flex-1 text-[7px]" />
        <Kbd className="w-9 text-[7px]">cmd</Kbd>
        <Kbd className="w-7 text-[7px]">opt</Kbd>
        <Kbd className="w-12 text-[7px]">◄ ▲ ▼ ►</Kbd>
      </div>
    </div>
  );
};

export const Kbd = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "h-5 bg-[#171718] border border-white/[0.08] rounded-[3px] flex items-center justify-center text-[#a19d95] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.8)]",
        className
      )}
    >
      {children}
    </div>
  );
};
