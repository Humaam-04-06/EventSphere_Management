import React, { useState } from "react";
import { Calendar, Clock, MapPin, Bookmark, Check, User, Mic2, Tag } from "lucide-react";

const SESSIONS = [
  {
    day: "Day 01",
    time: "09:30 - 10:45 AM",
    stage: "Main Keynote Arena",
    track: "Robotics & AI",
    title: "Embodied Foundation Models in Heavy Industrial Automation",
    speaker: "Dr. Elena Rostova",
    role: "Head of Autonomous Systems, Swiss Robotics Institute",
    desc: "A deep dive into real-world deployments of multi-modal vision-language-action models controlling robotic manipulator fleets across automotive assembly lines.",
  },
  {
    day: "Day 01",
    time: "11:15 - 12:30 PM",
    stage: "Pavilion Stage B",
    track: "Hardware & Sensors",
    title: "Next-Generation Solid-State Lidar & Edge Spatial Compute",
    speaker: "Marcus Thorne",
    role: "VP Engineering, Precision Sensor Systems",
    desc: "Examining architectural tradeoffs between mechanical scanning and optical phased array lidar for millimeter-accurate factory floor mapping.",
  },
  {
    day: "Day 02",
    time: "10:00 - 11:15 AM",
    stage: "Main Keynote Arena",
    track: "Clean Energy",
    title: "Grid-Scale Megawatt Battery Storage and High-Voltage DC Interconnects",
    speaker: "Kenji Sato",
    role: "Chief Energy Architect, Future Grid Corp",
    desc: "Operational telemetry and degradation models from 14 operational grid battery facilities stabilizing renewable energy integration in regional networks.",
  },
  {
    day: "Day 02",
    time: "02:00 - 03:30 PM",
    stage: "Executive Forum",
    track: "B2B Trade & Compliance",
    title: "Trans-Continental Supply Chain Traceability via Cryptographic Ledgers",
    speaker: "Sarah Jenkins",
    role: "Director of Global Trade Logistics, Maersk Tech",
    desc: "Navigating new cross-border customs mandates with verified digital bills of lading, tamper-evident seals, and automated tariff engines.",
  },
  {
    day: "Day 03",
    time: "11:00 - 12:30 PM",
    stage: "Keynote Hall A",
    track: "Biotech & Healthcare",
    title: "High-Throughput Protein Synthesis via Distributed Microfluidic Arrays",
    speaker: "Prof. David Chen",
    role: "Chair of Bio-Engineering, MIT Synthetic Biology Lab",
    desc: "Accelerating discovery timelines from candidate selection to pre-clinical validation through parallelized micro-droplet reaction chambers.",
  },
];

export default function AgendaPreview() {
  const [activeDay, setActiveDay] = useState("Day 01");
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  const toggleBookmark = (title) => {
    if (bookmarkedIds.includes(title)) {
      setBookmarkedIds(bookmarkedIds.filter((t) => t !== title));
    } else {
      setBookmarkedIds([...bookmarkedIds, title]);
    }
  };

  const daySessions = SESSIONS.filter((s) => s.day === activeDay);

  return (
    <section id="agenda" className="py-24 border-b border-[#302c2a] bg-[#050000]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="relative w-fit inline-flex items-center gap-2 px-3.5 py-1 bg-[#e8602e21] border border-[#e8602e] text-xs font-mono text-[#e8602e] uppercase tracking-wider mb-3">
              <span className="corner-dot-tl"></span>
              <span className="corner-dot-tr"></span>
              <span className="corner-dot-bl"></span>
              <span className="corner-dot-br"></span>
              <Mic2 className="w-3.5 h-3.5" />
              <span>Multi-Track Schedule</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-display text-[#ffffff] tracking-tight">
              KEYNOTES, WORKSHOPS & PANELS
            </h2>
            <p className="mt-3 text-sm md:text-base text-[#d7d7d7] max-w-2xl leading-relaxed">
              Curate your personalized agenda. Bookmark sessions to sync with your attendee mobile pass and receive real-time stage alerts.
            </p>
          </div>

          {/* Day Filter Tabs */}
          <div className="mt-6 md:mt-0 flex items-center gap-2 p-1.5 rounded-xl bg-[#0c0c0c] border border-[#302c2a]">
            {["Day 01", "Day 02", "Day 03"].map((d) => (
              <button
                key={d}
                onClick={() => setActiveDay(d)}
                className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  activeDay === d
                    ? "bg-[#e8602e] text-white font-bold shadow-[0_0_15px_rgba(232,96,46,0.5)]"
                    : "text-[#9b9999] hover:text-white"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {daySessions.map((s, idx) => {
            const isBookmarked = bookmarkedIds.includes(s.title);
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#302c2a] bg-[#0c0c0c] p-6 lg:p-8 hover:border-[#4e4a48] transition-all grid grid-cols-1 lg:grid-cols-12 gap-6 items-start shadow-xl sheryians-card"
              >
                {/* Time & Stage Column */}
                <div className="lg:col-span-3 space-y-2 border-b lg:border-b-0 lg:border-r border-[#302c2a] pb-4 lg:pb-0 lg:pr-6">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[#e8602e] font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{s.time}</span>
                  </div>
                  <div className="text-xs text-[#9b9999] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#797979]" />
                    <span>{s.stage}</span>
                  </div>
                  <div className="pt-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#140d0a] text-[#ff9466] border border-[#302c2a]">
                      {s.track}
                    </span>
                  </div>
                </div>

                {/* Session Details */}
                <div className="lg:col-span-7">
                  <h3 className="text-lg md:text-xl font-bold font-display text-[#ffffff] mb-2">
                    {s.title}
                  </h3>
                  <p className="text-xs md:text-sm text-[#d7d7d7] leading-relaxed mb-4">
                    {s.desc}
                  </p>
                  <div className="flex items-center gap-3 text-xs">
                    <div className="w-7 h-7 rounded-full bg-[#140d0a] border border-[#302c2a] flex items-center justify-center text-[#e8602e]">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#ffffff]">{s.speaker}</div>
                      <div className="text-[11px] text-[#797979]">{s.role}</div>
                    </div>
                  </div>
                </div>

                {/* Bookmark Action */}
                <div className="lg:col-span-2 flex justify-start lg:justify-end">
                  <button
                    onClick={() => toggleBookmark(s.title)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                      isBookmarked
                        ? "bg-[#008000]/20 text-[#86efac] border border-[#008000]"
                        : "border border-[#302c2a] hover:border-[#e8602e] text-[#9b9999] hover:text-[#ffffff] bg-[#140d0a]"
                    }`}
                  >
                    {isBookmarked ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Bookmarked</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Bookmark</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
