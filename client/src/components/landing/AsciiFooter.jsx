import React, { useState, useEffect, useRef } from "react";
import { Layers, Terminal, Shield, ArrowUp } from "lucide-react";

// Character density gradient from vietnh1009/ASCII-generator
const ASCII_RAMP = "@%#*+=-:. ";

const EVENTSPHERE_ASCII = [
  "  ______               _    _____       _                    ",
  " |  ____|             | |  / ____|     | |                   ",
  " | |__ __   _____ _ __ | |_| (___  _ __ | |__   ___ _ __ ___  ",
  " |  __|\\ \\ / / _ \\ '_ \\| __|\\___ \\| '_ \\| '_ \\ / _ \\ '__/ _ \\ ",
  " | |____\\ V /  __/ | | | |_ ____) | |_) | | | |  __/ | |  __/ ",
  " |______|\\_/ \\___|_| |_|\\__|_____/| .__/|_| |_|\\___|_|  \\___| ",
  "                                  | |                         ",
  "                                  |_|                         ",
];

export default function AsciiFooter() {
  const [isHovered, setIsHovered] = useState(false);
  const [asciiLines, setAsciiLines] = useState(EVENTSPHERE_ASCII);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    if (isHovered) {
      const interval = setInterval(() => {
        frame++;
        const morphed = EVENTSPHERE_ASCII.map((line) => {
          return line
            .split("")
            .map((char, cIdx) => {
              if (char === " ") return " ";
              const charCode = (char.charCodeAt(0) + frame + cIdx) % ASCII_RAMP.length;
              return ASCII_RAMP[charCode];
            })
            .join("");
        });
        setAsciiLines(morphed);
      }, 70);

      return () => clearInterval(interval);
    } else {
      setAsciiLines(EVENTSPHERE_ASCII);
    }
  }, [isHovered]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[#2c2825] bg-[#0c0b0a] text-[#a39e95] pt-16 pb-12 font-sans select-none">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Interactive ASCII Banner Area */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="rounded-lg border border-[#2c2825] bg-[#121110] p-6 lg:p-8 mb-16 relative overflow-hidden group cursor-crosshair transition-colors hover:border-[#c25e3e]/60"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#2c2825] mb-4 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#f5f2ed]">
              <Terminal className="w-4 h-4 text-[#c25e3e]" />
              <span>EventSphere ASCII Kernel Telemetry</span>
            </div>
            <div className="text-[11px] text-[#706b63]">
              {isHovered ? (
                <span className="text-[#86efac] animate-pulse">● Density Stream Active (vietnh1009/ASCII-generator)</span>
              ) : (
                <span>Hover to activate character matrix stream</span>
              )}
            </div>
          </div>

          <pre className="font-mono text-[9px] md:text-[13px] leading-[1.15] text-[#f5f2ed] overflow-x-auto whitespace-pre selection:bg-[#c25e3e] selection:text-white transition-all">
            {asciiLines.join("\n")}
          </pre>

          <div className="mt-4 pt-3 border-t border-[#2c2825] flex items-center justify-between text-[11px] font-mono text-[#706b63]">
            <span>MERN Stack Event Infrastructure</span>
            <span className="text-[#c25e3e]">Option C: Atelier Smoked Earth & Burnt Terracotta</span>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-[#2c2825] text-xs">
          <div>
            <div className="text-xs font-mono uppercase text-[#f5f2ed] font-semibold mb-4 tracking-wider">
              Platform Portals
            </div>
            <ul className="space-y-2.5">
              <li><a href="#admin" className="hover:text-[#f5f2ed] transition-colors">Admin Command Center</a></li>
              <li><a href="#exhibitor" className="hover:text-[#f5f2ed] transition-colors">Exhibitor Workspace</a></li>
              <li><a href="#attendee" className="hover:text-[#f5f2ed] transition-colors">Attendee Pass Hub</a></li>
              <li><a href="#floorplan" className="hover:text-[#f5f2ed] transition-colors">Interactive 2D Floor Plan</a></li>
              <li><a href="#agenda" className="hover:text-[#f5f2ed] transition-colors">Multi-Track Keynotes</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[#f5f2ed] font-semibold mb-4 tracking-wider">
              Exhibitor Services
            </div>
            <ul className="space-y-2.5">
              <li><a href="#booth-tiers" className="hover:text-[#f5f2ed] transition-colors">Booth Space Tiers</a></li>
              <li><a href="#brochure-specs" className="hover:text-[#f5f2ed] transition-colors">Digital Showroom Specs</a></li>
              <li><a href="#lead-telemetry" className="hover:text-[#f5f2ed] transition-colors">Attendee Lead Telemetry</a></li>
              <li><a href="#b2b-networking" className="hover:text-[#f5f2ed] transition-colors">B2B Peer Matchmaking</a></li>
              <li><a href="#logistics" className="hover:text-[#f5f2ed] transition-colors">Hall Logistics Support</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[#f5f2ed] font-semibold mb-4 tracking-wider">
              Security & Compliance
            </div>
            <ul className="space-y-2.5">
              <li><a href="#security" className="hover:text-[#f5f2ed] transition-colors">HTTP-Only Cookie Policy</a></li>
              <li><a href="#security" className="hover:text-[#f5f2ed] transition-colors">TOTP 2FA Verification</a></li>
              <li><a href="#security" className="hover:text-[#f5f2ed] transition-colors">BOLA / IDOR Safeguards</a></li>
              <li><a href="#security" className="hover:text-[#f5f2ed] transition-colors">NoSQL Injection Defenses</a></li>
              <li><a href="#security" className="hover:text-[#f5f2ed] transition-colors">WCAG AA Accessibility</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[#f5f2ed] font-semibold mb-4 tracking-wider">
              System Coordinates
            </div>
            <p className="text-[11px] text-[#706b63] leading-relaxed mb-4">
              Aptech eProject specification build. Designed for high-concurrency enterprise trade shows and global expos.
            </p>
            <div className="p-3 rounded bg-[#151413] border border-[#2c2825] text-[11px] font-mono text-[#a39e95]">
              <div className="flex items-center gap-1.5 text-[#86efac] mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
                <span>All Services Operational</span>
              </div>
              <div className="text-[#706b63]">Latency: 12ms · Uptime: 99.98%</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-[#706b63] gap-4">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded bg-[#1c1a18] border border-[#2c2825] flex items-center justify-center text-[#c25e3e]">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span>© 2026 EventSphere Management. Aptech eProject. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 text-[#a39e95] hover:text-[#f5f2ed] transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
