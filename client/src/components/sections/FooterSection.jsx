import React from 'react';
import { AsciiHoverEffect } from '@/components/ui/ascii-hover-effect';
import { TextHoverEffect } from '@/components/ui/text-hover-effect';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faCircleCheck,
  faServer,
  faBolt,
  faArrowRight,
  faGlobe,
  faLayerGroup,
  faTerminal,
  faEnvelope,
  faCalendarDays,
  faBarcode,
} from '@fortawesome/free-solid-svg-icons';

export default function FooterSection() {
  return (
    <footer className="relative w-full bg-[#0d0e10] border-t border-[#30343a]/60 text-[#f4f1eb] overflow-hidden pt-16 pb-12 sm:pb-16 z-20">
      
      {/* Background ambient gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-[#c86142]/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 1. ASCII Hover Matrix Widget */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
                Real-Time Telemetry Matrix • Dynamic ASCII Canvas
              </span>
            </div>
            <span className="hidden sm:inline-block text-[11px] font-mono text-[#a19d95]/70">
              Interactive Hover Density • 70-Level Character Ramp
            </span>
          </div>
          
          <AsciiHoverEffect rows={12} cols={84} className="border-[#30343a]/60" />
        </div>

        {/* 2. Brand Directory Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10 pb-14 border-b border-[#30343a]/40">
          
          {/* Column 1: Brand & Enterprise Mission */}
          <div className="col-span-2 lg:col-span-2 pr-0 lg:pr-8">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c86142] to-[#8c3b24] flex items-center justify-center shadow-lg shadow-[#c86142]/20 border border-white/[0.1]">
                <FontAwesomeIcon icon={faLayerGroup} className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold font-display tracking-tight text-[#f4f1eb]">
                EventSphere<span className="text-[#c86142]">OS</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#222428] border border-white/[0.08] text-[#16a34a]">
                v4.8.2 Live
              </span>
            </div>
            
            <p className="text-xs sm:text-sm text-[#a19d95] leading-relaxed mb-6 font-normal max-w-md">
              The high-concurrency operating system purpose-built for world-scale expos, trade shows, and international conferences. Real-time mutex booth locking, sub-180ms turnstile passes, and multi-track speaker synchronization.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141517] border border-[#30343a]/70 text-xs font-mono text-[#a19d95]">
                <FontAwesomeIcon icon={faServer} className="text-[#16a34a] w-3 h-3" />
                <span>Cluster: <strong className="text-[#f4f1eb]">us-east-edge-01</strong></span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141517] border border-[#30343a]/70 text-xs font-mono text-[#a19d95]">
                <FontAwesomeIcon icon={faBolt} className="text-[#c86142] w-3 h-3" />
                <span>P99: <strong className="text-[#16a34a]">12ms</strong></span>
              </div>
            </div>
          </div>

          {/* Column 2: Platform Capabilities */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#f4f1eb] font-semibold mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#a19d95]">
              <li>
                <a href="#floorplan" className="hover:text-[#c86142] transition-colors">
                  2D Interactive Floor Plan
                </a>
              </li>
              <li>
                <a href="#telemetry" className="hover:text-[#c86142] transition-colors">
                  Distributed Mutex Engine
                </a>
              </li>
              <li>
                <a href="#passports" className="hover:text-[#c86142] transition-colors">
                  Dynamic NFC Passports
                </a>
              </li>
              <li>
                <a href="#agenda" className="hover:text-[#c86142] transition-colors">
                  Multi-Track Agenda Sync
                </a>
              </li>
              <li>
                <a href="#exhibitors" className="hover:text-[#c86142] transition-colors">
                  Exhibitor Lead Retrieval
                </a>
              </li>
              <li>
                <a href="#command" className="hover:text-[#c86142] transition-colors">
                  Organizer Command Center
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Solutions & Verticals */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#f4f1eb] font-semibold mb-4">
              Verticals
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#a19d95]">
              <li>
                <span className="text-[#f4f1eb]/80">Industrial & Robotics Expos</span>
              </li>
              <li>
                <span className="text-[#f4f1eb]/80">Global Tech Summits</span>
              </li>
              <li>
                <span className="text-[#f4f1eb]/80">Healthcare & BioTech Pavilions</span>
              </li>
              <li>
                <span className="text-[#f4f1eb]/80">Automotive World Expos</span>
              </li>
              <li>
                <span className="text-[#f4f1eb]/80">Academic Research Symposia</span>
              </li>
              <li>
                <span className="text-[#f4f1eb]/80">Government & Defense Forums</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Trust & Compliance */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#f4f1eb] font-semibold mb-4">
              Enterprise Trust
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#a19d95]">
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faShieldHalved} className="text-[#16a34a] w-3 h-3" />
                <span>SOC 2 Type II Certified</span>
              </li>
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] w-3 h-3" />
                <span>Zero Double-Booking SLA</span>
              </li>
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faGlobe} className="text-[#0ea5e9] w-3 h-3" />
                <span>GDPR & CCPA Compliant</span>
              </li>
              <li className="flex items-center gap-2">
                <FontAwesomeIcon icon={faBarcode} className="text-[#c86142] w-3 h-3" />
                <span>AES-256 Badging Enclave</span>
              </li>
              <li>
                <a href="#pricing" className="text-[#c86142] hover:underline flex items-center gap-1 mt-1">
                  <span>View Pricing & SLAs</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* 3. Aceternity Text Hover Effect Branding ("EventSphare") */}
        <div className="pt-10 pb-6 w-full flex flex-col items-center justify-center">
          <div className="w-full max-w-5xl mx-auto flex items-center justify-center">
            <TextHoverEffect text="EventSphare" />
          </div>
          <p className="text-[11px] font-mono text-[#a19d95]/70 tracking-widest uppercase mt-2">
            Hover to illuminate multi-channel photon stroke effect
          </p>
        </div>

        {/* 4. Bottom Legal & System Status Bar */}
        <div className="mt-8 pt-6 border-t border-[#30343a]/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#a19d95]">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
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
