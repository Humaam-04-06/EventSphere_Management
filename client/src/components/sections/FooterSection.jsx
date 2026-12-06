import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TextHoverEffect } from '@/components/ui/text-hover-effect';
import BrandLogoMark from '@/components/common/BrandLogo';
import api from '@/lib/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faCircleCheck,
  faServer,
  faBolt,
  faArrowRight,
  faGlobe,
  faBarcode,
} from '@fortawesome/free-solid-svg-icons';

export default function FooterSection() {
  const footerRef = useRef(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [apiOnline, setApiOnline] = useState(true);

  useEffect(() => {
    let mounted = true;
    let observer = null;
    let checked = false;

    const runHealthCheck = () => {
      if (checked || !mounted) return;
      checked = true;
      const start = performance.now();
      api
        .checkHealth()
        .then((res) => {
          if (!mounted) return;
          const elapsed = Math.max(1, Math.round(performance.now() - start));
          setApiOnline(res?.status === 'online');
          if (res?.status === 'online') setLatencyMs(elapsed);
        })
        .catch(() => {
          if (mounted) setApiOnline(false);
        });
    };

    if (typeof IntersectionObserver !== 'undefined' && footerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            runHealthCheck();
          }
        },
        { rootMargin: '200px' }
      );
      observer.observe(footerRef.current);
    } else {
      runHealthCheck();
    }

    return () => {
      mounted = false;
      observer?.disconnect();
    };
  }, []);

  return (
    <footer ref={footerRef} className="relative w-full bg-surface-deep border-t border-subtle/60 text-ink-primary overflow-hidden pt-14 pb-28 sm:pb-36 z-20">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Brand Directory Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10 pb-14 border-b border-subtle/40">
          {/* Column 1: Brand & Enterprise Mission */}
          <div className="col-span-2 lg:col-span-2 pr-0 lg:pr-8">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <BrandLogoMark className="w-9 h-9 shadow-sm group-hover:scale-[1.03] transition-transform" />
              <span className="text-lg font-bold font-display tracking-tight text-ink-primary group-hover:text-brand-deep transition-colors">
                EventSphere
              </span>
            </Link>

            <p className="text-sm text-ink-secondary leading-relaxed mb-6 font-sans max-w-md">
              Real-time booth locking, NFC turnstile access, and multi-track conference tools built for modern trade shows.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app border border-subtle/70 text-xs font-sans text-ink-secondary">
                <FontAwesomeIcon icon={faServer} className="text-brand-deep w-3 h-3" />
                <span>
                  Network: <strong className="font-mono text-ink-primary">Global Cloud</strong>
                </span>
              </div>
              <Link
                to="/security"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app border border-subtle/70 hover:border-brand/60 text-xs font-sans text-ink-secondary transition-colors"
              >
                <FontAwesomeIcon icon={faBolt} className="text-brand-deep w-3 h-3" />
                <span>
                  API Ping:{' '}
                  <strong className="font-mono text-brand-deep">
                    {latencyMs ? `${latencyMs}ms` : apiOnline ? 'Online' : 'Offline'}
                  </strong>
                </span>
              </Link>
            </div>
          </div>

          {/* Column 2: Platform Capabilities */}
          <div>
            <h4 className="text-xs font-sans uppercase tracking-wider text-ink-primary font-semibold mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-secondary">
              <li>
                <Link to="/floor-plan" className="hover:text-brand-deep transition-colors">
                  2D Interactive Floor Plan
                </Link>
              </li>
              <li>
                <Link to="/security" className="hover:text-brand-deep transition-colors">
                  Pass Verification &amp; Status
                </Link>
              </li>
              <li>
                <Link to="/passports" className="hover:text-brand-deep transition-colors">
                  Dynamic NFC Passports
                </Link>
              </li>
              <li>
                <Link to="/schedule" className="hover:text-brand-deep transition-colors">
                  Multi-Track Agenda Sync
                </Link>
              </li>
              <li>
                <Link to="/exhibitors" className="hover:text-brand-deep transition-colors">
                  Exhibitor Lead Retrieval
                </Link>
              </li>
              <li>
                <Link
                  to="/become-exhibitor"
                  className="text-brand-deep hover:underline font-medium inline-flex items-center gap-1.5"
                >
                  <span>Become an Exhibitor</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Solutions & Verticals */}
          <div>
            <h4 className="text-xs font-sans uppercase tracking-wider text-ink-primary font-semibold mb-4">
              Verticals
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-secondary">
              <li>
                <Link to="/expos" className="text-ink-primary/80 hover:text-brand-deep transition-colors">
                  Industrial & Robotics Expos
                </Link>
              </li>
              <li>
                <Link to="/expos" className="text-ink-primary/80 hover:text-brand-deep transition-colors">
                  Global Tech Summits
                </Link>
              </li>
              <li>
                <Link to="/expos" className="text-ink-primary/80 hover:text-brand-deep transition-colors">
                  Healthcare & BioTech Pavilions
                </Link>
              </li>
              <li>
                <Link to="/expos" className="text-ink-primary/80 hover:text-brand-deep transition-colors">
                  Automotive World Expos
                </Link>
              </li>
              <li>
                <Link to="/expos" className="text-ink-primary/80 hover:text-brand-deep transition-colors">
                  Academic Research Symposia
                </Link>
              </li>
              <li>
                <Link to="/expos" className="text-ink-primary/80 hover:text-brand-deep transition-colors">
                  Government & Defense Forums
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Trust & Compliance */}
          <div>
            <h4 className="text-xs font-sans uppercase tracking-wider text-ink-primary font-semibold mb-4">
              Enterprise Trust
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-secondary">
              <li>
                <Link to="/security" className="flex items-center gap-2 hover:text-brand-deep transition-colors">
                  <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep w-3 h-3" />
                  <span>Account Security &amp; 2FA</span>
                </Link>
              </li>
              <li>
                <Link to="/floor-plan" className="flex items-center gap-2 hover:text-brand-deep transition-colors">
                  <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-3 h-3" />
                  <span>Conflict-Free Booth Booking</span>
                </Link>
              </li>
              <li>
                <Link to="/security" className="flex items-center gap-2 hover:text-brand-deep transition-colors">
                  <FontAwesomeIcon icon={faGlobe} className="text-bronze-ink w-3 h-3" />
                  <span>Privacy &amp; Data Protection</span>
                </Link>
              </li>
              <li>
                <Link to="/passports" className="flex items-center gap-2 hover:text-brand-deep transition-colors">
                  <FontAwesomeIcon icon={faBarcode} className="text-brand-deep w-3 h-3" />
                  <span>Encrypted Digital Badges</span>
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="text-brand-deep hover:underline flex items-center gap-1 mt-1">
                  <span>View FAQ & SLAs</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 2. Legal & System Status Bar */}
        <div className="mt-8 pb-8 border-b border-subtle/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-ink-secondary">
          <div className="flex items-center gap-3">
            <span className={`w-2 h-2 rounded-full ${apiOnline ? 'bg-status-available' : 'bg-camel'}`} />
            <span>
              {apiOnline ? 'All Systems Operational' : 'API Health Check Degraded'}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <span>© 2026 EventSphere Management. All rights reserved.</span>
          </div>
        </div>

        {/* 3. Aceternity Text Hover Effect with Website Name "EventSphere" */}
        <div className="mt-6 w-full flex flex-col items-center justify-center overflow-hidden">
          <div className="w-full h-36 sm:h-48 md:h-56 flex items-center justify-center overflow-hidden relative">
            <TextHoverEffect text="EventSphere" viewBox="0 0 600 110" />
          </div>
        </div>
      </div>
    </footer>
  );
}
