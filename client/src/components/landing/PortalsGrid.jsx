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
      accent: "#c25e3e",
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
      accent: "#d97757",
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
      accent: "#16a34a",
      icon: Ticket,
    },
  ];

  return (
    <section id="portals" className="py-24 border-b border-[#2c2825] bg-[#151413]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#1c1a18] border border-[#2c2825] text-xs font-mono text-[#c25e3e] uppercase tracking-wider mb-3">
            <Users2 className="w-3.5 h-3.5" />
            <span>Role-Based Access Control</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-display text-[#f5f2ed] tracking-tight">
            THREE PURPOSE-BUILT PORTALS
          </h2>
          <p className="mt-3 text-sm md:text-base text-[#a39e95] leading-relaxed">
            Every user interacts through a tailored interface with strict server-side authorization and dedicated left-side sidebar workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {portals.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="rounded-lg border border-[#2c2825] bg-[#1c1a18] p-8 flex flex-col justify-between hover:border-[#3d3833] transition-all hover:translate-y-[-2px] shadow-lg relative group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded bg-[#151413] border border-[#2c2825] flex items-center justify-center text-[#c25e3e]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-[#151413] border border-[#2c2825] text-[#a39e95]">
                      {p.badge}
                    </span>
                  </div>

                  <div className="text-xs font-mono uppercase text-[#c25e3e] tracking-wider">
                    {p.role}
                  </div>
                  <h3 className="text-2xl font-bold font-display text-[#f5f2ed] mt-1 mb-3">
                    {p.title}
                  </h3>
                  <p className="text-xs md:text-sm text-[#a39e95] leading-relaxed mb-6">
                    {p.desc}
                  </p>

                  <div className="border-t border-[#2c2825] pt-5 space-y-2.5">
                    {p.features.map((f, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#a39e95]">
                        <Check className="w-3.5 h-3.5 text-[#16a34a] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#2c2825]">
                  <button className="w-full py-3 rounded border border-[#2c2825] group-hover:border-[#c25e3e] bg-[#151413] text-[#f5f2ed] text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2">
                    <span>{p.cta}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#c25e3e]" />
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
