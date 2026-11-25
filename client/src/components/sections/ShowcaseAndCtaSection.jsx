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
    <div className="relative w-full bg-surface-deep overflow-hidden">
      
      {/* 1. Aceternity Macbook Scroll Section (Official Aceternity Implementation) */}
      <section className="w-full overflow-hidden bg-white dark:bg-surface-deep border-t border-subtle/40">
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
                <circle cx="28" cy="28" r="28" fill="var(--color-primary)" />
                <circle cx="28" cy="28" r="26" stroke="var(--color-sage)" strokeWidth="2" />
                <path
                  d="M18 20L38 28L18 36V20Z"
                  fill="var(--text-on-brand)"
                />
              </svg>
            </div>
          }
          src="/images/eventsphere-app-screenshot.jpg"
          showGradient={false}
        />
      </section>

      {/* 2. Aceternity Google Gemini Effect Section */}
      <section ref={geminiRef} className="relative w-full border-t border-subtle/40 bg-surface-deep">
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
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand via-sage to-ink-primary">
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
