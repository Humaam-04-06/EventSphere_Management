import React, { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faCircleQuestion } from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const FAQ_ITEMS = [
  {
    question: 'How does EventSphereOS prevent double-booking on popular corner booths?',
    answer:
      'When an exhibitor holds a booth, a distributed Redis mutex locks that coordinate and broadcasts the state change to active floor plans within 4.2ms. The booth stays reserved for 120 seconds during checkout; if abandoned, the lock expires automatically.',
  },
  {
    question: 'Can venue turnstiles still verify badges if internet fiber goes down?',
    answer:
      'Yes. Each turnstile node runs an edge SQLite replica that validates revolving HMAC-SHA256 signatures locally in under 18ms. Offline entry logs sync automatically once WAN connectivity returns.',
  },
  {
    question: 'What hardware works with the sub-180ms NFC turnstile gates?',
    answer:
      'EventSphereOS connects with standard turnstiles (Gunnebo, Boon Edam, Alvarado) over Ethernet or RS-485 relays, or via pre-configured RFID/NFC-424 edge readers.',
  },
  {
    question: 'How does 1-Tap Lead Retrieval sync with Salesforce and HubSpot?',
    answer:
      'Exhibitors scan an attendee badge to capture verified contact details and qualification notes, which push into Salesforce, HubSpot, or Marketo via webhook in under 500ms.',
  },
  {
    question: 'Is attendee credential data compliant with GDPR, CCPA, and SOC 2?',
    answer:
      'Yes. Pass data is isolated with AES-GCM encryption at rest and in transit, shared only on explicit badge scan consent, and compliant with ISO-27001 and GDPR controls.',
  },
];

export default function FaqSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative w-full bg-surface-deep text-ink-primary overflow-hidden border-t border-subtle/40 pt-16 sm:pt-24 pb-20 sm:pb-28"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[18rem] bg-brand/08 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6">
        <div ref={headerRef} className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle/75 backdrop-blur-md mb-4 shadow-md shadow-ink-primary/10">
            <FontAwesomeIcon icon={faCircleQuestion} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-sans font-semibold uppercase tracking-wider text-ink-secondary">
              FAQ
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary">
            Frequently Asked Questions
          </h2>
          <p className="mt-2.5 text-sm text-ink-secondary font-sans max-w-xl mx-auto">
            Answers on booth locking, offline turnstile validation, and CRM sync.
          </p>
        </div>

        <div className="space-y-3.5">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openFaqIndex === index;

            return (
              <div
                key={index}
                className="rounded-2xl border border-subtle/75 bg-sidebar/75 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <span className="text-sm sm:text-base font-bold font-display text-ink-primary hover:text-brand-deep transition-colors">
                    {item.question}
                  </span>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    className={cn(
                      'text-xs text-ink-secondary transition-transform duration-300 shrink-0',
                      isOpen && 'rotate-180 text-brand-deep'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-6 pt-3 text-sm font-sans text-ink-secondary leading-relaxed border-t border-subtle/75">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
