import React, { useState } from "react";
import { Grid, Eye, CheckCircle2, Clock, Lock, Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";

const SAMPLE_BOOTHS = [
  { id: "A-101", x: 20, y: 20, w: 90, h: 70, tier: "Corner Pavilion", status: "occupied", exhibitor: "Kuka Robotics", size: "9x7m", price: "$4,500" },
  { id: "A-102", x: 120, y: 20, w: 70, h: 70, tier: "Standard", status: "available", exhibitor: "Unassigned", size: "7x7m", price: "$2,800" },
  { id: "A-103", x: 200, y: 20, w: 70, h: 70, tier: "Standard", status: "available", exhibitor: "Unassigned", size: "7x7m", price: "$2,800" },
  { id: "A-104", x: 280, y: 20, w: 90, h: 70, tier: "Corner Pavilion", status: "pending", exhibitor: "ABB Automation (Review)", size: "9x7m", price: "$4,500" },

  { id: "ISLAND-1", x: 20, y: 110, w: 160, h: 100, tier: "Prime Island", status: "occupied", exhibitor: "Boston Dynamics Demo Hall", size: "16x10m", price: "$12,000" },
  { id: "ISLAND-2", x: 210, y: 110, w: 160, h: 100, tier: "Prime Island", status: "available", exhibitor: "Unassigned", size: "16x10m", price: "$12,000" },

  { id: "B-201", x: 20, y: 230, w: 70, h: 65, tier: "Standard", status: "available", exhibitor: "Unassigned", size: "7x6.5m", price: "$2,400" },
  { id: "B-202", x: 100, y: 230, w: 70, h: 65, tier: "Standard", status: "occupied", exhibitor: "Fanuc Mechatronics", size: "7x6.5m", price: "$2,400" },
  { id: "B-203", x: 180, y: 230, w: 70, h: 65, tier: "Standard", status: "pending", exhibitor: "Universal Robots (Review)", size: "7x6.5m", price: "$2,400" },
  { id: "B-204", x: 260, y: 230, w: 110, h: 65, tier: "Executive Suite", status: "available", exhibitor: "Unassigned", size: "11x6.5m", price: "$5,200" },
];

export default function FloorPlanSpotlight() {
  const [selectedBooth, setSelectedBooth] = useState(SAMPLE_BOOTHS[1]);
  const [simulatedFilter, setSimulatedFilter] = useState("all");

  const filteredBooths = SAMPLE_BOOTHS.filter((b) => {
    if (simulatedFilter === "all") return true;
    return b.status === simulatedFilter;
  });

  return (
    <section id="floorplan" className="py-24 border-b border-[#302c2a] bg-[#050000] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section Header with Sheryians Corner-Brackets */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="relative w-fit inline-flex items-center gap-2 px-3.5 py-1 bg-[#e8602e21] border border-[#e8602e] text-xs font-mono text-[#e8602e] uppercase tracking-wider mb-3">
              <span className="corner-dot-tl"></span>
              <span className="corner-dot-tr"></span>
              <span className="corner-dot-bl"></span>
              <span className="corner-dot-br"></span>
              <Grid className="w-3.5 h-3.5" />
              <span>Interactive Space Allocation</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-display text-[#ffffff] tracking-tight">
              LIVE 2D FLOOR PLAN ENGINE
            </h2>
            <p className="mt-3 text-sm md:text-base text-[#d7d7d7] max-w-2xl leading-relaxed">
              Eliminate paper diagrams and double-booking. Exhibitors select, reserve, and review booth specifications in real-time with sub-second Socket synchronization.
            </p>
          </div>

          <div className="mt-6 md:mt-0 flex items-center gap-2 text-xs font-mono text-[#9b9999]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#008000] animate-pulse shadow-[0_0_8px_#008000]" />
            <span>Socket.io Live Sync Active</span>
          </div>
        </div>

        {/* Interactive Floor Plan Demo Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 2D Canvas Area with Sheryians Inset Depth */}
          <div className="lg:col-span-8 rounded-2xl border border-[#302c2a] bg-[#0c0c0c] p-6 relative shadow-2xl sheryians-card">
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between pb-4 border-b border-[#302c2a] gap-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#9b9999] uppercase">Hall 4 · Exhibition Floor</span>
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono bg-[#140d0a] text-[#e8602e] border border-[#302c2a]">
                  12,000 sqm
                </span>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-2">
                {[
                  { id: "all", label: "All Spaces" },
                  { id: "available", label: "Available" },
                  { id: "pending", label: "Pending" },
                  { id: "occupied", label: "Booked" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSimulatedFilter(f.id)}
                    className={`px-3 py-1 rounded-xl text-xs transition-colors font-mono cursor-pointer ${
                      simulatedFilter === f.id
                        ? "bg-[#e8602e] text-white shadow-[0_0_15px_rgba(232,96,46,0.5)] font-bold"
                        : "bg-[#140d0a] text-[#9b9999] hover:text-white border border-[#302c2a]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Visual Canvas */}
            <div className="relative w-full aspect-[16/10] bg-[#050000] rounded-xl border border-[#302c2a] overflow-hidden p-4">
              <svg className="w-full h-full" viewBox="0 0 400 320">
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#210b06" strokeWidth="0.5" strokeDasharray="2,2" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* Main Aisle Guides */}
                <line x1="0" y1="100" x2="400" y2="100" stroke="#302c2a" strokeWidth="1" strokeDasharray="4,4" />
                <line x1="0" y1="220" x2="400" y2="220" stroke="#302c2a" strokeWidth="1" strokeDasharray="4,4" />
                <text x="390" y="96" fill="#797979" fontSize="8" textAnchor="end" fontFamily="monospace">MAIN CENTRAL AISLE (12M)</text>

                {/* Booth Elements */}
                {filteredBooths.map((b) => {
                  const isSelected = selectedBooth?.id === b.id;
                  let fillColor = "#008000"; // available
                  let strokeColor = "#22c55e";
                  if (b.status === "pending") {
                    fillColor = "#e8602e";
                    strokeColor = "#ff703c";
                  } else if (b.status === "occupied") {
                    fillColor = "#4e4a48";
                    strokeColor = "#797979";
                  }

                  return (
                    <g
                      key={b.id}
                      onClick={() => setSelectedBooth(b)}
                      className="cursor-pointer transition-all duration-200"
                    >
                      <rect
                        x={b.x}
                        y={b.y}
                        width={b.w}
                        height={b.h}
                        rx="4"
                        fill={fillColor}
                        fillOpacity={isSelected ? 0.95 : 0.45}
                        stroke={isSelected ? "#ffffff" : strokeColor}
                        strokeWidth={isSelected ? 2 : 1}
                        className="hover:fill-opacity-80 transition-all"
                      />
                      <text
                        x={b.x + 8}
                        y={b.y + 16}
                        fill="#ffffff"
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {b.id}
                      </text>
                      <text
                        x={b.x + 8}
                        y={b.y + 28}
                        fill="#d7d7d7"
                        fontSize="7"
                        fontFamily="sans-serif"
                      >
                        {b.size}
                      </text>
                      {b.status === "occupied" && (
                        <text
                          x={b.x + 8}
                          y={b.y + b.h - 8}
                          fill="#ffffff"
                          fontSize="7.5"
                          fontWeight="500"
                          fontFamily="sans-serif"
                        >
                          {b.exhibitor.length > 18 ? b.exhibitor.slice(0, 16) + "..." : b.exhibitor}
                        </text>
                      )}
                      {b.status === "available" && (
                        <text
                          x={b.x + 8}
                          y={b.y + b.h - 8}
                          fill="#86efac"
                          fontSize="7"
                          fontWeight="600"
                          fontFamily="monospace"
                        >
                          AVAILABLE
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bottom Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-[#9b9999] gap-4 pt-3 border-t border-[#302c2a]">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-[#008000]/60 border border-[#22c55e]" />
                  <span>Available Space</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-[#e8602e]/60 border border-[#ff703c]" />
                  <span>Pending Application</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-[#4e4a48]/60 border border-[#797979]" />
                  <span>Confirmed Exhibitor</span>
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#797979]">Click any booth for live parameters</span>
            </div>
          </div>

          {/* Right Selected Booth Inspector Card */}
          <div className="lg:col-span-4 rounded-2xl border border-[#302c2a] bg-[#0c0c0c] p-6 shadow-xl sheryians-card">
            <div className="flex items-center justify-between pb-3 border-b border-[#302c2a]">
              <span className="text-xs font-mono uppercase text-[#9b9999]">Booth Inspector</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider font-semibold ${
                  selectedBooth.status === "available"
                    ? "bg-[#008000]/20 text-[#86efac] border border-[#008000]/40"
                    : selectedBooth.status === "pending"
                    ? "bg-[#e8602e]/20 text-[#ff9466] border border-[#e8602e]/40"
                    : "bg-[#4e4a48]/40 text-[#d7d7d7] border border-[#797979]"
                }`}
              >
                {selectedBooth.status}
              </span>
            </div>

            <div className="mt-5">
              <div className="text-3xl font-bold font-display text-[#ffffff] tracking-tight">
                BOOTH {selectedBooth.id}
              </div>
              <div className="text-xs text-[#e8602e] font-mono mt-0.5 font-bold">
                {selectedBooth.tier}
              </div>
            </div>

            {/* Spec Details Table */}
            <div className="mt-6 space-y-3 text-xs border-y border-[#302c2a] py-4">
              <div className="flex justify-between">
                <span className="text-[#797979]">Floor Dimensions:</span>
                <span className="text-[#ffffff] font-mono">{selectedBooth.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#797979]">Standard Rate:</span>
                <span className="text-[#ffffff] font-mono font-bold text-sm text-[#ff703c]">{selectedBooth.price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#797979]">Assigned Entity:</span>
                <span className="text-[#ffffff] font-medium text-right max-w-[180px] truncate">
                  {selectedBooth.exhibitor}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#797979]">Power & Telecom:</span>
                <span className="text-[#86efac] font-mono">3-Phase 32A + Fiber</span>
              </div>
            </div>

            {/* Action with Sheryians Shimmer */}
            <div className="mt-6">
              {selectedBooth.status === "available" ? (
                <div className="p-[0.5px] rounded-2xl bg-gradient-to-b from-white/30 to-transparent">
                  <button className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#e8602e] to-[#c95326] text-white text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_25px_rgba(232,96,46,0.6)] transition-all flex items-center justify-center gap-2 cursor-pointer">
                    <span>Reserve This Space</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : selectedBooth.status === "pending" ? (
                <div className="p-3.5 rounded-xl bg-[#140d0a] border border-[#302c2a] text-xs text-[#9b9999] leading-relaxed">
                  <Clock className="w-4 h-4 text-[#e8602e] inline mr-1.5" />
                  Application under review by Organizer. Opens if not confirmed within 24h.
                </div>
              ) : (
                <button className="w-full py-3.5 rounded-2xl border border-[#302c2a] hover:border-[#e8602e] text-[#ffffff] bg-[#140d0a] text-xs font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-2">
                  <Eye className="w-4 h-4" />
                  <span>View Exhibitor Profile</span>
                </button>
              )}
            </div>

            <div className="mt-4 text-[11px] text-[#797979] leading-relaxed flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#008000]" />
              <span>Real-time concurrency lock prevents simultaneous claims.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
