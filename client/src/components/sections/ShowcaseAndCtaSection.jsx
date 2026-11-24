import React, { useRef } from 'react';
import { MacbookScroll } from '@/components/ui/macbook-scroll';
import { GoogleGeminiEffect } from '@/components/ui/google-gemini-effect';
import { useScroll, useTransform } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faBolt, faLayerGroup } from '@fortawesome/free-solid-svg-icons';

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
    <div className="relative w-full bg-[#141517] overflow-hidden">
      
      {/* 1. Aceternity Macbook Scroll Section */}
      <section className="relative w-full overflow-hidden border-t border-[#30343a]/40 bg-[#121316]">
        <div className="w-full">
          <MacbookScroll
            src="/images/eventsphere-app-screenshot.jpg"
            showGradient={true}
            title={
              <div className="max-w-4xl mx-auto px-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e2025]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3.5 h-3.5 text-[#c86142]" />
                  <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
                    Cross-Platform Hardware Architecture
                  </span>
                </div>
                <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight leading-[1.16]">
                  The Trade Show Operating System. <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
                    On Every Device. Zero Lag.
                  </span>
                </h2>
                <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
                  Scroll through and see the 2D visual floor plan and real-time distributed mutex engine render live in hardware-accelerated WebGL.
                </p>
              </div>
            }
            badge={
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 border border-white/[0.1] text-xs font-mono text-[#f4f1eb]">
                <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
                <span>EventSphereOS Native Desktop Rig</span>
              </div>
            }
          />
        </div>
      </section>

      {/* 2. Aceternity Google Gemini Effect Section */}
      <section ref={geminiRef} className="relative w-full border-t border-[#30343a]/40">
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
