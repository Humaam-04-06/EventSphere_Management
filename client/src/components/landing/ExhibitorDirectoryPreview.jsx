import React, { useState } from "react";
import { Building2, ArrowUpRight, Search, CheckCircle, ExternalLink, Shield } from "lucide-react";

const EXHIBITORS = [
  {
    name: "Kuka Industrial Robotics",
    booth: "A-101",
    category: "Robotics & Automation",
    origin: "Augsburg, Germany",
    desc: "Autonomous mobile robots (AMRs) and ultra-heavy payload industrial articulated arms for automotive gigafactories.",
    status: "Verified Exhibitor",
  },
  {
    name: "ABB Mechatronics AG",
    booth: "A-104",
    category: "Industrial IoT",
    origin: "Zurich, Switzerland",
    desc: "Integrated digital powertrain sensors, cloud SCADA interfaces, and low-voltage electrical switchgear systems.",
    status: "Verified Exhibitor",
  },
  {
    name: "Boston Dynamics Demo Lab",
    booth: "ISLAND-1",
    category: "Autonomous Systems",
    origin: "Waltham, USA",
    desc: "Live industrial inspection quadruped Spot and dynamic warehouse logistics manipulator Stretch demonstrations.",
    status: "Premier Sponsor",
  },
  {
    name: "Fanuc Smart Manufacturing",
    booth: "B-202",
    category: "CNC & Machining",
    origin: "Oshino, Japan",
    desc: "AI-assisted multi-axis CNC controllers, zero-down-time servo systems, and high-speed precision wire EDMs.",
    status: "Verified Exhibitor",
  },
  {
    name: "Universal Robots",
    booth: "B-203",
    category: "Collaborative Cobots",
    origin: "Odense, Denmark",
    desc: "Collaborative robots with intuitive visual lead-through programming for precision electronics assembly and palletizing.",
    status: "Verified Exhibitor",
  },
  {
    name: "Siemens Digital Industries",
    booth: "ISLAND-2",
    category: "Digital Twins & PLM",
    origin: "Munich, Germany",
    desc: "End-to-end digital twin simulation environments connecting factory planning to operational physics telemetry.",
    status: "Premier Sponsor",
  },
];

export default function ExhibitorDirectoryPreview() {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", "Robotics & Automation", "Industrial IoT", "Autonomous Systems", "CNC & Machining"];

  const filtered = activeCategory === "All"
    ? EXHIBITORS
    : EXHIBITORS.filter((e) => e.category === activeCategory);

  return (
    <section id="exhibitors" className="py-24 border-b border-[#302c2a] bg-[#0c0c0c]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="relative w-fit inline-flex items-center gap-2 px-3.5 py-1 bg-[#e8602e21] border border-[#e8602e] text-xs font-mono text-[#e8602e] uppercase tracking-wider mb-3">
              <span className="corner-dot-tl"></span>
              <span className="corner-dot-tr"></span>
              <span className="corner-dot-bl"></span>
              <span className="corner-dot-br"></span>
              <Building2 className="w-3.5 h-3.5" />
              <span>Verified Trade Directory</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-display text-[#ffffff] tracking-tight">
              FEATURED GLOBAL EXHIBITORS
            </h2>
            <p className="mt-3 text-sm md:text-base text-[#d7d7d7] max-w-2xl leading-relaxed">
              Explore companies showcasing flagship innovations. Review booth coordinates, book 1-on-1 on-site demos, and inspect digital product catalogs.
            </p>
          </div>

          <div className="mt-6 md:mt-0 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCategory(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors cursor-pointer ${
                  activeCategory === c
                    ? "bg-[#e8602e] text-white font-bold shadow-[0_0_12px_rgba(232,96,46,0.5)]"
                    : "bg-[#140d0a] text-[#9b9999] hover:text-[#ffffff] border border-[#302c2a]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((e, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#302c2a] bg-[#140d0a] p-6 hover:border-[#4e4a48] transition-all flex flex-col justify-between group shadow-xl sheryians-card"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#302c2a] mb-4">
                  <div className="px-2.5 py-1 rounded-md bg-[#050000] border border-[#302c2a] text-xs font-mono font-bold text-[#e8602e]">
                    BOOTH {e.booth}
                  </div>
                  <span className="text-[11px] font-mono text-[#008000] flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>{e.status}</span>
                  </span>
                </div>

                <h3 className="text-xl font-bold font-display text-[#ffffff] group-hover:text-[#e8602e] transition-colors">
                  {e.name}
                </h3>
                <div className="text-[11px] font-mono text-[#797979] mt-0.5 mb-3">
                  {e.origin} · {e.category}
                </div>
                <p className="text-xs text-[#d7d7d7] leading-relaxed">
                  {e.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#302c2a] flex items-center justify-between text-xs font-mono">
                <span className="text-[#9b9999] hover:text-[#ffffff] cursor-pointer">
                  View Digital Catalog
                </span>
                <button className="text-[#e8602e] hover:text-[#ff6900] flex items-center gap-1 font-bold cursor-pointer">
                  <span>Schedule Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
