import React from 'react';
import MorphingGlyphCloud from '@/components/originkit/ui/morphing-glyph-cloud';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faCircleCheck,
  faServer,
  faBolt,
  faArrowRight,
  faGlobe,
  faLayerGroup,
  faBarcode,
} from '@fortawesome/free-solid-svg-icons';

export default function FooterSection() {
  return (
    <footer className="relative w-full bg-surface-deep border-t border-subtle/60 text-ink-primary overflow-hidden pt-14 pb-28 sm:pb-36 z-20">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Brand Directory Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10 pb-14 border-b border-subtle/40">
          {/* Column 1: Brand & Enterprise Mission */}
          <div className="col-span-2 lg:col-span-2 pr-0 lg:pr-8">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-brand flex items-center justify-center shadow-sm border border-subtle">
                <FontAwesomeIcon icon={faLayerGroup} className="w-4 h-4 text-on-brand" />
              </div>
              <span className="text-lg font-bold font-display tracking-tight text-ink-primary">
                EventSphere<span className="text-brand-deep">OS</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface border border-subtle/75 text-brand-deep">
                v4.8.2
              </span>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed mb-6 font-sans max-w-md">
              Real-time booth locking, NFC turnstile access, and multi-track conference tools built for modern trade shows.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app border border-subtle/70 text-xs font-sans text-ink-secondary">
                <FontAwesomeIcon icon={faServer} className="text-brand-deep w-3 h-3" />
                <span>
                  Region: <strong className="font-mono text-ink-primary">us-east-01</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app border border-subtle/70 text-xs font-sans text-ink-secondary">
                <FontAwesomeIcon icon={faBolt} className="text-brand-deep w-3 h-3" />
                <span>
                  Latency: <strong className="font-mono text-brand-deep">12ms</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Platform Capabilities */}
          <div>
            <h4 className="text-xs font-sans uppercase tracking-wider text-ink-primary font-semibold mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-secondary">
              <li>
                <a href="#floorplan" className="hover:text-brand-deep transition-colors">
                  2D Interactive Floor Plan
                </a>
              </li>
              <li>
                <a href="#telemetry" className="hover:text-brand-deep transition-colors">
                  Distributed Mutex Engine
                </a>
              </li>
              <li>
                <a href="#passports" className="hover:text-brand-deep transition-colors">
                  Dynamic NFC Passports
                </a>
              </li>
              <li>
                <a href="#agenda" className="hover:text-brand-deep transition-colors">
                  Multi-Track Agenda Sync
                </a>
              </li>
              <li>
                <a href="#exhibitors" className="hover:text-brand-deep transition-colors">
                  Exhibitor Lead Retrieval
                </a>
              </li>
              <li>
                <a href="#command" className="hover:text-brand-deep transition-colors">
                  Organizer Command Center
                </a>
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
                <span className="text-ink-primary/80">Industrial & Robotics Expos</span>
              </li>
              <li>
                <span className="text-ink-primary/80">Global Tech Summits</span>
              </li>
              <li>
                <span className="text-ink-primary/80">Healthcare & BioTech Pavilions</span>
              </li>
              <li>
                <span className="text-ink-primary/80">Automotive World Expos</span>
              </li>
              <li>
                <span className="text-ink-primary/80">Academic Research Symposia</span>
              </li>
              <li>
                <span className="text-ink-primary/80">Government & Defense Forums</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Trust & Compliance */}
          <div>
            <h4 className="text-xs font-sans uppercase tracking-wider text-ink-primary font-semibold mb-4">
              Enterprise Trust
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-ink-secondary">
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep w-3 h-3" />
                <span>SOC 2 Type II Certified</span>
              </li>
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-3 h-3" />
                <span>Zero Double-Booking SLA</span>
              </li>
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faGlobe} className="text-bronze-ink w-3 h-3" />
                <span>GDPR & CCPA Compliant</span>
              </li>
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faBarcode} className="text-brand-deep w-3 h-3" />
                <span>AES-256 Badging Enclave</span>
              </li>
              <li>
                <a href="#faq" className="text-brand-deep hover:underline flex items-center gap-1 mt-1">
                  <span>View FAQ & SLAs</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* 2. Legal & System Status Bar */}
        <div className="mt-8 pb-8 border-b border-subtle/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-ink-secondary">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-status-available" />
            <span>All Systems Operational • 99.999% Uptime</span>
          </div>

          <div className="flex items-center gap-6">
            <span>© 2026 EventSphere Management OS. All rights reserved.</span>
          </div>
        </div>

        {/* 3. Originkit Morphing Glyph Cloud Component with Website Name "EventSphere" */}
        <div className="mt-6 w-full flex flex-col items-center justify-center overflow-hidden">
          <div className="w-full h-40 sm:h-48 flex items-center justify-center overflow-hidden relative">
            <MorphingGlyphCloud
              background="transparent"
              baseColor="var(--color-primary-deep)"
              glyphSize={92}
              cloud={{
                breath: 35,
                spacing: 88,
                markSize: 100,
              }}
              style={{
                minWidth: 0,
                minHeight: 380,
                height: 380,
                width: '100%',
                background: 'transparent',
              }}
              mark={{
                source: 'text',
                textA: 'EventSphere',
                textB: 'EventSphere OS',
              }}
            />
          </div>
          <div className="mt-1 text-xs font-sans tracking-wide text-ink-secondary/80 flex items-center gap-2 pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            <span>Interactive Glyph Cloud — click to morph</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
