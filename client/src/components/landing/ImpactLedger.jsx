import React from "react";
import { TrendingUp, Users, Building2, Mic2 } from "lucide-react";

export default function ImpactLedger() {
  const metrics = [
    {
      label: "Verified Global Exhibitors",
      value: "142",
      suffix: "+",
      subtext: "Across 18 industrial trade sectors",
      icon: Building2,
    },
    {
      label: "Registered Trade Attendees",
      value: "18,540",
      suffix: "",
      subtext: "Vetted corporate buyers & delegates",
      icon: Users,
    },
    {
      label: "Floor Space Allocation Rate",
      value: "98.4",
      suffix: "%",
      subtext: "Zero double-booking via real-time sync",
      icon: TrendingUp,
    },
    {
      label: "Multi-Track Keynote Stages",
      value: "42",
      suffix: " Stages",
      subtext: "Live synchronized agenda & speakers",
      icon: Mic2,
    },
  ];

  return (
    <section className="relative z-10 border-b border-[#302c2a] bg-[#0c0c0c]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x divide-[#302c2a]">
          {metrics.map((m, idx) => {
            const Icon = m.icon;
            return (
              <div key={idx} className={`flex flex-col ${idx !== 0 ? "lg:pl-8" : ""} ${idx !== metrics.length - 1 ? "lg:pr-8" : ""}`}>
                <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#9b9999] mb-2 tracking-wider">
                  <Icon className="w-3.5 h-3.5 text-[#e8602e]" />
                  <span>{m.label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl md:text-5xl font-bold font-display text-[#ffffff] tracking-tight tabular-nums">
                    {m.value}
                  </span>
                  <span className="text-2xl font-display text-[#e8602e]">
                    {m.suffix}
                  </span>
                </div>
                <div className="mt-2 text-xs text-[#797979] leading-relaxed">
                  {m.subtext}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
