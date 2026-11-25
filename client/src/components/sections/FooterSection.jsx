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
    <footer className="relative w-full bg-surface-deep border-t border-subtle/60 text-ink-primary overflow-hidden pt-14 pb-32 sm:pb-40 z-20">
      
      {/* Background ambient gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-brand/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 1. Originkit Morphing Glyph Cloud Component with Website Name "EventSpahre" */}
        <div className="mb-12 w-full flex flex-col items-center justify-center border-b border-subtle/40 pb-10 overflow-hidden">
          <div className="w-full flex items-center justify-center overflow-hidden rounded-2xl bg-surface-deep/95 border border-subtle/75 relative shadow-2xl">
            <MorphingGlyphCloud
              background="var(--bg-surface-deep)"
              baseColor="var(--color-primary-deep)"
              style={{
                minWidth: 0,
                minHeight: 280,
                height: 340,
                width: '100%',
                background: 'transparent',
              }}
              mark={{
                source: 'text',
                textA: 'EventSpahre',
                textB: 'EventSphere OS',
              }}
            />
          </div>
          <div className="mt-3 text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-ink-secondary/70 flex items-center gap-2 pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            <span>ORIGINKIT MORPHING GLYPH CLOUD • CLICK OR TAP TO MORPH GLYPHS</span>
          </div>
        </div>

        {/* 2. Brand Directory Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10 pb-14 border-b border-subtle/40">
          
          {/* Column 1: Brand & Enterprise Mission */}
          <div className="col-span-2 lg:col-span-2 pr-0 lg:pr-8">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand to-brand-deep flex items-center justify-center shadow-lg shadow-brand/20 border border-subtle">
                <FontAwesomeIcon icon={faLayerGroup} className="w-4 h-4 text-ink-primary" />
              </div>
              <span className="text-lg font-bold font-display tracking-tight text-ink-primary">
                EventSphere<span className="text-brand-deep">OS</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface border border-subtle/75 text-brand-deep">
                v4.8.2 Live
              </span>
            </div>
            
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed mb-6 font-normal max-w-md">
              The high-concurrency operating system purpose-built for world-scale expos, trade shows, and international conferences. Real-time mutex booth locking, sub-180ms turnstile passes, and multi-track speaker synchronization.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app border border-subtle/70 text-xs font-mono text-ink-secondary">
                <FontAwesomeIcon icon={faServer} className="text-brand-deep w-3 h-3" />
                <span>Cluster: <strong className="text-ink-primary">us-east-edge-01</strong></span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-app border border-subtle/70 text-xs font-mono text-ink-secondary">
                <FontAwesomeIcon icon={faBolt} className="text-brand-deep w-3 h-3" />
                <span>P99: <strong className="text-brand-deep">12ms</strong></span>
              </div>
            </div>
          </div>

          {/* Column 2: Platform Capabilities */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-primary font-semibold mb-4">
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
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-primary font-semibold mb-4">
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
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-primary font-semibold mb-4">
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
                <a href="#pricing" className="text-brand-deep hover:underline flex items-center gap-1 mt-1">
                  <span>View Pricing & SLAs</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* 3. Bottom Legal & System Status Bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-ink-secondary">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-status-available" />
            <span>All Global Systems Operational • 99.999% Historical Uptime</span>
          </div>

          <div className="flex items-center gap-6">
            <span>© 2026 EventSphere Management OS. All rights reserved.</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
