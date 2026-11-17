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
    <footer className="border-t border-[#302c2a] bg-[#050000] text-[#9b9999] pt-16 pb-12 font-sans select-none">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Interactive ASCII Banner Area */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="rounded-2xl border border-[#302c2a] bg-[#0c0c0c] p-6 lg:p-8 mb-16 relative overflow-hidden group cursor-crosshair transition-colors hover:border-[#e8602e]/60 sheryians-card"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#302c2a] mb-4 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#ffffff]">
              <Terminal className="w-4 h-4 text-[#e8602e]" />
              <span>EventSphere ASCII Kernel Telemetry</span>
            </div>
            <div className="text-[11px] text-[#797979]">
              {isHovered ? (
                <span className="text-[#86efac] animate-pulse">● Density Stream Active (vietnh1009/ASCII-generator)</span>
              ) : (
                <span>Hover to activate character matrix stream</span>
              )}
            </div>
          </div>

          <pre className="font-mono text-[9px] md:text-[13px] leading-[1.15] text-[#ffffff] overflow-x-auto whitespace-pre selection:bg-[#e8602e] selection:text-white transition-all">
            {asciiLines.join("\n")}
          </pre>

          <div className="mt-4 pt-3 border-t border-[#302c2a] flex items-center justify-between text-[11px] font-mono text-[#797979]">
            <span>MERN Stack Event Infrastructure</span>
            <span className="text-[#e8602e] font-semibold">Sheryians Design System (Flame & Pitch Theme)</span>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-[#302c2a] text-xs">
          <div>
            <div className="text-xs font-mono uppercase text-[#ffffff] font-bold mb-4 tracking-wider">
              Platform Portals
            </div>
            <ul className="space-y-2.5">
              <li><a href="#admin" className="hover:text-[#ffffff] transition-colors">Admin Command Center</a></li>
              <li><a href="#exhibitor" className="hover:text-[#ffffff] transition-colors">Exhibitor Workspace</a></li>
              <li><a href="#attendee" className="hover:text-[#ffffff] transition-colors">Attendee Pass Hub</a></li>
              <li><a href="#floorplan" className="hover:text-[#ffffff] transition-colors">Interactive 2D Floor Plan</a></li>
              <li><a href="#agenda" className="hover:text-[#ffffff] transition-colors">Multi-Track Keynotes</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[#ffffff] font-bold mb-4 tracking-wider">
              Exhibitor Services
            </div>
            <ul className="space-y-2.5">
              <li><a href="#booth-tiers" className="hover:text-[#ffffff] transition-colors">Booth Space Tiers</a></li>
              <li><a href="#brochure-specs" className="hover:text-[#ffffff] transition-colors">Digital Showroom Specs</a></li>
              <li><a href="#lead-telemetry" className="hover:text-[#ffffff] transition-colors">Attendee Lead Telemetry</a></li>
              <li><a href="#b2b-networking" className="hover:text-[#ffffff] transition-colors">B2B Peer Matchmaking</a></li>
              <li><a href="#logistics" className="hover:text-[#ffffff] transition-colors">Hall Logistics Support</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[#ffffff] font-bold mb-4 tracking-wider">
              Security & Compliance
            </div>
            <ul className="space-y-2.5">
              <li><a href="#security" className="hover:text-[#ffffff] transition-colors">HTTP-Only Cookie Policy</a></li>
              <li><a href="#security" className="hover:text-[#ffffff] transition-colors">TOTP 2FA Verification</a></li>
              <li><a href="#security" className="hover:text-[#ffffff] transition-colors">BOLA / IDOR Safeguards</a></li>
              <li><a href="#security" className="hover:text-[#ffffff] transition-colors">NoSQL Injection Defenses</a></li>
              <li><a href="#security" className="hover:text-[#ffffff] transition-colors">WCAG AA Accessibility</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-mono uppercase text-[#ffffff] font-bold mb-4 tracking-wider">
              System Coordinates
            </div>
            <p className="text-[11px] text-[#797979] leading-relaxed mb-4">
              Aptech eProject specification build. Designed for high-concurrency enterprise trade shows and global expos.
            </p>
            <div className="p-3 rounded-xl bg-[#0c0c0c] border border-[#302c2a] text-[11px] font-mono text-[#9b9999]">
              <div className="flex items-center gap-1.5 text-[#86efac] mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#008000] animate-pulse" />
                <span>All Services Operational</span>
              </div>
              <div className="text-[#797979]">Latency: 12ms · Uptime: 99.98%</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-[#797979] gap-4">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-[#140d0a] border border-[#302c2a] flex items-center justify-center text-[#e8602e]">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span>© 2026 EventSphere Management. Aptech eProject. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 text-[#9b9999] hover:text-[#ffffff] transition-colors cursor-pointer"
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
