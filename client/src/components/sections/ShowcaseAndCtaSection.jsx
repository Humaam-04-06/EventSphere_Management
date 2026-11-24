import React, { useRef } from 'react';
import { MacbookScroll } from '@/components/ui/macbook-scroll';
import { GoogleGeminiEffect } from '@/components/ui/google-gemini-effect';
import { useScroll, useTransform } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLayerGroup } from '@fortawesome/free-solid-svg-icons';

export default function ShowcaseAndCtaSection() {
  const geminiRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: geminiRef,
    offset: ['start end', 'end start'],
  });

  // 5 Curved SVG Path lengths for Google Gemini Effect
  const pathLengthFirst = useTransform(scrollYProgress, [0, 0.8], [0.2, 1.2]);
  const pathLengthSecond = useTransform(scrollYProgress, [0, 0.8], [0.15, 1.2]);
  const pathLengthThird = useTransform(scrollYProgress, [0, 0.8], [0.1, 1.2]);
  const pathLengthFourth = useTransform(scrollYProgress, [0, 0.8], [0.05, 1.2]);
  const pathLengthFifth = useTransform(scrollYProgress, [0, 0.8], [0, 1.2]);

  return (
    <div className="relative w-full bg-[#0B0B0F] overflow-hidden">
      
      {/* 1. Aceternity Macbook Scroll Section (Official Aceternity Implementation) */}
      <section className="w-full overflow-hidden bg-white dark:bg-[#0B0B0F] border-t border-[#30343a]/40">
        <MacbookScroll
          title={
            <span className="font-display">
              The Trade Show Operating System. <br /> On Every Device. Zero Lag.
            </span>
          }
          badge={
            <div className="h-10 w-10 -rotate-12 transform cursor-pointer">
              <svg
                width="40"
                height="40"
                viewBox="0 0 56 56"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="28" cy="28" r="28" fill="#c86142" />
                <circle cx="28" cy="28" r="26" stroke="#e27d5d" strokeWidth="2" />
                <path
                  d="M18 20L38 28L18 36V20Z"
                  fill="white"
                />
              </svg>
            </div>
          }
          src="/images/eventsphere-app-screenshot.jpg"
          showGradient={false}
        />
      </section>

      {/* 2. Aceternity Google Gemini Effect Section */}
      <section ref={geminiRef} className="relative w-full border-t border-[#30343a]/40 bg-[#0B0B0F]">
        <GoogleGeminiEffect
          pathLengths={[
            pathLengthFirst,
            pathLengthSecond,
            pathLengthThird,
            pathLengthFourth,
            pathLengthFifth,
          ]}
          title={
            <span>
              Synthesizing Every Event Signal <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
                At Warp Speed
              </span>
            </span>
          }
          description="48,000+ attendee sockets, zero double-booking mutexes, and sub-180ms turnstile verification converging in real-time."
        />
      </section>

    </div>
  );
}
