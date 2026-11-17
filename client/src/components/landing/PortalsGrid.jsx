import React from "react";
import { ShieldCheck, Briefcase, Ticket, ArrowUpRight, Check, Compass, Users2, BarChart3, QrCode, FileText } from "lucide-react";

export default function PortalsGrid() {
  const portals = [
    {
      role: "Admin & Organizer",
      badge: "Command Center",
      title: "Master Expo Operations",
      desc: "Full command over trade show logistics, visual floor plan allocation, exhibitor intake pipelines, and live session scheduling.",
      features: [
        "2D Hall Grid & Floor Plan Builder",
        "Exhibitor Application Approval Workflow",
        "Multi-Track Agenda & Speaker Management",
        "Real-Time Revenue & Attendance Telemetry",
        "Automated PDF & CSV Exportable Reports",
      ],
      cta: "Launch Admin Portal",
      link: "#admin",
      accent: "#e8602e",
      icon: ShieldCheck,
    },
    {
      role: "Exhibitors & Sponsors",
      badge: "Commercial Portal",
      title: "Interactive Booth Showroom",
      desc: "Reserve trade show space on the live floor plan, upload product brochures, manage booth staff rosters, and capture attendee leads.",
      features: [
        "1-Click Interactive Booth Reservation",
        "Digital Company Profile & Brochure Uploads",
        "Attendee Demo Booking & Lead Inbox",
        "B2B Neighboring Exhibitor Collaboration",
        "Direct Organizer Logistics Support Desk",
      ],
      cta: "Exhibitor Workspace",
      link: "#exhibitor",
      accent: "#ff703c",
      icon: Briefcase,
    },
    {
      role: "Trade Attendees & Buyers",
      badge: "Visitor Experience",
      title: "Personalized Event Pass",
      desc: "Discover upcoming expos, claim digital QR entry passes, navigate exhibition halls with interactive booth popovers, and organize your agenda.",
      features: [
        "Instant Digital Ticket Pass with QR Verification",
        "Interactive 2D Hall & Booth Navigation",
        "Personalized 'My Agenda' Session Planner",
        "Direct In-App Messaging with Exhibitors",
        "Speaker & Workshop Feedback Rating System",
      ],
      cta: "Explore Attendee Hub",
      link: "#attendee",
      accent: "#008000",
      icon: Ticket,
    },
  ];

  return (
    <section id="portals" className="py-24 border-b border-[#302c2a] bg-[#0c0c0c]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-16">
          <div className="relative w-fit inline-flex items-center gap-2 px-3.5 py-1 bg-[#e8602e21] border border-[#e8602e] text-xs font-mono text-[#e8602e] uppercase tracking-wider mb-3">
            <span className="corner-dot-tl"></span>
            <span className="corner-dot-tr"></span>
            <span className="corner-dot-bl"></span>
            <span className="corner-dot-br"></span>
            <Users2 className="w-3.5 h-3.5" />
            <span>Role-Based Access Control</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-display text-[#ffffff] tracking-tight">
            THREE PURPOSE-BUILT PORTALS
          </h2>
          <p className="mt-3 text-sm md:text-base text-[#d7d7d7] leading-relaxed">
            Every user interacts through a tailored interface with strict server-side authorization and dedicated left-side sidebar workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {portals.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#302c2a] bg-[#140d0a] p-8 flex flex-col justify-between hover:border-[#4e4a48] transition-all hover:translate-y-[-2px] shadow-2xl sheryians-card relative group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-[#0c0c0c] border border-[#302c2a] flex items-center justify-center text-[#e8602e] shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#050000] border border-[#302c2a] text-[#9b9999]">
                      {p.badge}
                    </span>
                  </div>

                  <div className="text-xs font-mono uppercase text-[#e8602e] tracking-wider font-semibold">
                    {p.role}
                  </div>
                  <h3 className="text-2xl font-bold font-display text-[#ffffff] mt-1 mb-3">
                    {p.title}
                  </h3>
                  <p className="text-xs md:text-sm text-[#d7d7d7] leading-relaxed mb-6">
                    {p.desc}
                  </p>

                  <div className="border-t border-[#302c2a] pt-5 space-y-2.5">
                    {p.features.map((f, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#9b9999]">
                        <Check className="w-3.5 h-3.5 text-[#008000] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#302c2a]">
                  <div className="p-[0.5px] rounded-xl bg-gradient-to-b from-white/20 to-transparent">
                    <button className="w-full py-3 rounded-xl border border-[#302c2a] group-hover:border-[#e8602e] bg-[#050000] text-[#ffffff] text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer">
                      <span>{p.cta}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#e8602e]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
