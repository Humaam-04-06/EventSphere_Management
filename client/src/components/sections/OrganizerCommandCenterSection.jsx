import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SparklesCore } from '@/components/ui/sparkles';
import { Highlight } from '@/components/ui/hero-highlight';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTowerBroadcast,
  faShieldHalved,
  faUsers,
  faBolt,
  faCircleCheck,
  faTriangleExclamation,
  faArrowRight,
  faRotateRight,
  faServer,
  faChartLine,
  faGaugeHigh,
  faMicrochip,
  faDoorOpen,
  faDownload,
  faBell,
  faSliders,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// Live Scanned Ingress Events Feed
const INITIAL_INGRESS_FEED = [
  {
    id: 1,
    time: '14:22:08',
    gate: 'Gate 04 (North)',
    holder: 'Dr. Elena Vance',
    company: 'Google DeepMind',
    status: 'GRANTED',
    latency: '12ms',
    type: 'VIP Platinum',
    color: '#16a34a',
  },
  {
    id: 2,
    time: '14:22:04',
    gate: 'Gate 02 (East)',
    holder: 'Marcus Sterling',
    company: 'NVIDIA Robotics',
    status: 'GRANTED',
    latency: '15ms',
    type: 'Exhibitor Lead Pass',
    color: '#16a34a',
  },
  {
    id: 3,
    time: '14:21:58',
    gate: 'Gate 08 (Keynote)',
    holder: 'Sarah Lin',
    company: 'Stripe Infrastructure',
    status: 'GRANTED',
    latency: '11ms',
    type: 'Speaker All-Access',
    color: '#16a34a',
  },
  {
    id: 4,
    time: '14:21:51',
    gate: 'Gate 01 (Atrium)',
    holder: 'Token 0x4B...81F2',
    company: 'Anti-Passback Rule',
    status: 'BLOCKED',
    latency: '8ms',
    type: 'Duplicate Replay Attempt',
    color: '#ef4444',
  },
  {
    id: 5,
    time: '14:21:46',
    gate: 'Gate 03 (South)',
    holder: 'David Kovacs',
    company: 'Databricks',
    status: 'GRANTED',
    latency: '14ms',
    type: 'VIP Platinum',
    color: '#16a34a',
  },
];

// Venue Hall Occupancy Metrics
const HALL_OCCUPANCY = [
  {
    id: 'hall-a',
    name: 'Hall A • AI & Robotics Arena',
    current: 4230,
    max: 4500,
    percentage: 94,
    status: 'Near Capacity',
    statusColor: '#c86142',
    hotZone: 'Centerpiece Rig A-02 (18.4 min avg dwell)',
    hvac: 'Optimal • 21.2°C',
  },
  {
    id: 'hall-b',
    name: 'Hall B • Cloud & FinTech',
    current: 3120,
    max: 4000,
    percentage: 78,
    status: 'Steady Ingress',
    statusColor: '#16a34a',
    hotZone: 'Stripe Pavilion B-04 (12.1 min avg dwell)',
    hvac: 'Optimal • 20.8°C',
  },
  {
    id: 'hall-c',
    name: 'Hall C • Global Startups',
    current: 1920,
    max: 3000,
    percentage: 64,
    status: 'Optimal Flow',
    statusColor: '#0ea5e9',
    hotZone: 'Pitch Arena Stage (9.8 min avg dwell)',
    hvac: 'Optimal • 21.5°C',
  },
];

export default function OrganizerCommandCenterSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  // Active Console View Tab
  const [activeTab, setActiveTab] = useState('turnstiles'); // 'turnstiles' | 'density' | 'mutex'
  const [ingressFeed, setIngressFeed] = useState(INITIAL_INGRESS_FEED);
  const [isEmergencyBroadcastOpen, setIsEmergencyBroadcastOpen] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('Attention all attendees: Hall A Keynote starting in 15 minutes.');
  const [broadcastSent, setBroadcastSent] = useState(false);
  const [liveSocketCount, setLiveSocketCount] = useState(48219);
  const [checkedInCount, setCheckedInCount] = useState(14820);

  // Live Telemetry Simulation: Periodic live ticker pulses
  useEffect(() => {
    const timer = setInterval(() => {
      setCheckedInCount((prev) => prev + Math.floor(Math.random() * 3) + 1);
      setLiveSocketCount((prev) => prev + Math.floor(Math.random() * 5) - 2);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  // GSAP Entrance
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSendBroadcast = () => {
    setBroadcastSent(true);
    setTimeout(() => {
      setBroadcastSent(false);
      setIsEmergencyBroadcastOpen(false);
    }, 2000);
  };

  return (
    <section
      id="security"
      ref={sectionRef}
      className="relative w-full bg-[#141517] text-[#f4f1eb] overflow-hidden border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32"
    >
      {/* Background Subtle Sparkles Embers */}
      <div className="absolute inset-0 h-96 w-full pointer-events-none opacity-40">
        <SparklesCore
          background="transparent"
          minSize={0.4}
          maxSize={1.2}
          particleDensity={80}
          particleColor="#c86142"
          speed={0.8}
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Header Area: Eyebrow + Title + Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 sm:mb-14">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e2025]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faTowerBroadcast} className="w-3.5 h-3.5 text-[#16a34a] animate-pulse" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Organizer Mission Control • Real-Time Concurrency Telemetry
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.16] text-[#f4f1eb]">
            Enterprise Command Center &{' '}
            <Highlight className="text-[#f4f1eb]">
              Real-Time Telemetry
            </Highlight>
          </h2>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl leading-relaxed text-center font-normal">
            Autonomous crowd density heatmaps, turnstile ingress velocity, live mutex concurrency audit, and emergency venue broadcasts for expo directors.
          </p>

          {/* Console View Navigation Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-[#181a1e]/85 backdrop-blur-xl border border-white/[0.08] shadow-2xl">
            <button
              onClick={() => setActiveTab('turnstiles')}
              className={cn(
                "px-4 sm:px-5 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 cursor-pointer select-none flex items-center gap-2",
                activeTab === 'turnstiles'
                  ? "bg-[#c86142] text-white shadow-lg shadow-[#c86142]/30"
                  : "text-[#a19d95] hover:text-[#f4f1eb] hover:bg-white/[0.04]"
              )}
            >
              <FontAwesomeIcon icon={faDoorOpen} />
              <span>Turnstile Ingress Telemetry</span>
            </button>

            <button
              onClick={() => setActiveTab('density')}
              className={cn(
                "px-4 sm:px-5 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 cursor-pointer select-none flex items-center gap-2",
                activeTab === 'density'
                  ? "bg-[#c86142] text-white shadow-lg shadow-[#c86142]/30"
                  : "text-[#a19d95] hover:text-[#f4f1eb] hover:bg-white/[0.04]"
              )}
            >
              <FontAwesomeIcon icon={faUsers} />
              <span>Venue Crowd Heatmap</span>
            </button>

            <button
              onClick={() => setActiveTab('mutex')}
              className={cn(
                "px-4 sm:px-5 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 cursor-pointer select-none flex items-center gap-2",
                activeTab === 'mutex'
                  ? "bg-[#c86142] text-white shadow-lg shadow-[#c86142]/30"
                  : "text-[#a19d95] hover:text-[#f4f1eb] hover:bg-white/[0.04]"
              )}
            >
              <FontAwesomeIcon icon={faMicrochip} />
              <span>Distributed Mutex Audit</span>
            </button>
          </div>

        </div>

        {/* 2. Top Executive Metrics HUD Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8">
          
          <div className="p-5 sm:p-6 rounded-2xl bg-[#16181b]/70 border border-white/[0.08] backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-[#a19d95] mb-2">
              <span>CHECKED-IN ATTENDEES</span>
              <FontAwesomeIcon icon={faUsers} className="text-[#16a34a]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-[#f4f1eb]">
              {checkedInCount.toLocaleString()}
            </div>
            <div className="text-[11px] font-mono text-[#16a34a] mt-1 flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
              <span>+340 / past 10 mins</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#16181b]/70 border border-white/[0.08] backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-[#a19d95] mb-2">
              <span>AVG TURNSTILE SPEED</span>
              <FontAwesomeIcon icon={faGaugeHigh} className="text-[#c86142]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-[#f4f1eb]">
              13.8ms
            </div>
            <div className="text-[11px] font-mono text-[#c86142] mt-1 flex items-center gap-1.5 font-medium">
              <span>Sub-180ms SLA Verified</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#16181b]/70 border border-white/[0.08] backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-[#a19d95] mb-2">
              <span>ACTIVE SOCKETS</span>
              <FontAwesomeIcon icon={faServer} className="text-[#0ea5e9]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-[#f4f1eb]">
              {liveSocketCount.toLocaleString()}
            </div>
            <div className="text-[11px] font-mono text-[#0ea5e9] mt-1 flex items-center gap-1.5 font-medium">
              <span>Redis Cluster • 0 Dropped</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#16181b]/70 border border-white/[0.08] backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-[#a19d95] mb-2">
              <span>BOOTH CONFLICT RATE</span>
              <FontAwesomeIcon icon={faShieldHalved} className="text-[#16a34a]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-[#16a34a]">
              0.00%
            </div>
            <div className="text-[11px] font-mono text-[#a19d95] mt-1 flex items-center gap-1.5 font-medium">
              <span>Strict Concurrency Mutex</span>
            </div>
          </div>

        </div>

        {/* 3. Interactive Main Console View based on activeTab */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#16181b]/85 border border-white/[0.08] shadow-2xl backdrop-blur-2xl mb-8">
          
          {/* TAB 1: Live Ingress Telemetry & Gate Scanner Feed */}
          {activeTab === 'turnstiles' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08] mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold font-display text-[#f4f1eb]">
                    Live Turnstile Ingress Event Stream
                  </h3>
                  <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                    Continuous sub-second verification telemetry broadcast across 32 international entry lanes.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                  <span className="text-xs font-mono text-[#16a34a] font-semibold">
                    Telemetry Stream Live (0ms jitter)
                  </span>
                </div>
              </div>

              {/* Ticker List of Scanned Badges */}
              <div className="space-y-3">
                {ingressFeed.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 sm:p-4 rounded-xl bg-black/40 border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[#a19d95]">{item.time}</span>
                      <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[#f4f1eb] font-semibold">
                        {item.gate}
                      </span>
                      <span className="text-[#f4f1eb] font-bold">{item.holder}</span>
                      <span className="text-[#a19d95] hidden md:inline">• {item.company}</span>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end">
                      <span className="text-[11px] text-[#a19d95] hidden xs:inline">{item.type}</span>
                      <span className="text-[#a19d95]">
                        Latency: <strong className="text-[#f4f1eb]">{item.latency}</strong>
                      </span>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: `${item.color}20`,
                          color: item.color,
                          border: `1px solid ${item.color}40`,
                        }}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Venue Crowd Heatmap & Density Monitoring */}
          {activeTab === 'density' && (
            <div>
              <div className="pb-6 border-b border-white/[0.08] mb-6">
                <h3 className="text-lg sm:text-xl font-bold font-display text-[#f4f1eb]">
                  Venue Hall Crowd Density & Spatial Dwell Times
                </h3>
                <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                  Automated crowd redistribution telemetry and HVAC air quality telemetry across all 3 halls.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {HALL_OCCUPANCY.map((hall) => (
                  <div key={hall.id} className="p-5 rounded-2xl bg-black/40 border border-white/[0.06] flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-mono font-bold text-[#f4f1eb]">{hall.name}</span>
                        <span
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold"
                          style={{
                            backgroundColor: `${hall.statusColor}20`,
                            color: hall.statusColor,
                          }}
                        >
                          {hall.status}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-white/[0.1] h-2 rounded-full overflow-hidden mb-3">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${hall.percentage}%`,
                            backgroundColor: hall.statusColor,
                          }}
                        />
                      </div>

                      <div className="flex justify-between text-xs font-mono text-[#a19d95] mb-4">
                        <span>{hall.current.toLocaleString()} Attendees</span>
                        <span className="text-[#f4f1eb] font-bold">{hall.percentage}% Full</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] text-[11px] font-mono space-y-1">
                      <div className="text-[#a19d95]">Hot Zone: <span className="text-[#f4f1eb]">{hall.hotZone}</span></div>
                      <div className="text-[#16a34a]">HVAC: {hall.hvac}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Distributed Mutex & Concurrency Health */}
          {activeTab === 'mutex' && (
            <div>
              <div className="pb-6 border-b border-white/[0.08] mb-6">
                <h3 className="text-lg sm:text-xl font-bold font-display text-[#f4f1eb]">
                  Distributed Lock Consensus & Redis Cluster Diagnostics
                </h3>
                <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                  High-throughput concurrency verification preventing simultaneous booth checkout collisions.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06]">
                  <div className="text-[#a19d95]">Cluster Topology</div>
                  <div className="text-base font-bold text-[#16a34a] mt-1">6 Nodes (3 Master, 3 Replica)</div>
                  <div className="text-[10px] text-[#a19d95] mt-1">0 Partition Splits</div>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06]">
                  <div className="text-[#a19d95]">Active Mutex Locks</div>
                  <div className="text-base font-bold text-[#c86142] mt-1">18 Booth Holds Active</div>
                  <div className="text-[10px] text-[#a19d95] mt-1">TTL 120s Auto-Expire</div>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06]">
                  <div className="text-[#a19d95]">Consensus Latency</div>
                  <div className="text-base font-bold text-[#0ea5e9] mt-1">4.2ms P99 Consensus</div>
                  <div className="text-[10px] text-[#a19d95] mt-1">Raft Leader Verified</div>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06]">
                  <div className="text-[#a19d95]">Offline Fallback Engine</div>
                  <div className="text-base font-bold text-[#16a34a] mt-1">SQLite Edge Synced</div>
                  <div className="text-[10px] text-[#a19d95] mt-1">Zero Data Desync</div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* 4. Executive Quick Actions Bar */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#16181b]/60 border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-mono text-[#a19d95]">
            <FontAwesomeIcon icon={faShieldHalved} className="text-[#16a34a] text-base shrink-0" />
            <span>EventSphereOS Audit Protocol: SAIF Compliant • ISO-27001 Certified • Real-time Immutable Logging</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsEmergencyBroadcastOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c86142]/20 active:scale-95 w-full sm:w-auto"
            >
              <FontAwesomeIcon icon={faBell} />
              <span>Broadcast Venue Notification</span>
            </button>

            <button
              onClick={() => alert("Audit Log exported to JSON: 14,820 ingress events, 0 mutex conflicts.")}
              className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#f4f1eb] text-xs font-mono font-medium transition-all border border-white/[0.1] flex items-center justify-center gap-2 cursor-pointer active:scale-95 w-full sm:w-auto"
            >
              <FontAwesomeIcon icon={faDownload} />
              <span>Export Audit Log (.JSON)</span>
            </button>
          </div>
        </div>

      </div>

      {/* Emergency Broadcast Modal */}
      {isEmergencyBroadcastOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-[#16181b] border border-white/[0.14] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h3 className="text-xl font-bold font-display text-[#f4f1eb] mb-2 flex items-center gap-2.5">
              <FontAwesomeIcon icon={faBell} className="text-[#c86142]" />
              <span>Venue-Wide Attendee Notification</span>
            </h3>
            <p className="text-xs text-[#a19d95] font-mono mb-4 leading-relaxed">
              Dispatches instant push alerts to all 14,820 checked-in attendee mobile apps and turnstile displays.
            </p>

            <textarea
              rows={3}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              className="w-full bg-[#121316] border border-white/[0.1] rounded-xl p-3 text-xs font-mono text-[#f4f1eb] focus:outline-none focus:border-[#c86142] mb-5 resize-none"
            />

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setIsEmergencyBroadcastOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.06] text-[#a19d95] hover:text-[#f4f1eb] text-xs font-mono transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSendBroadcast}
                className="px-5 py-2 rounded-xl bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all cursor-pointer shadow-lg shadow-[#c86142]/30 active:scale-95"
              >
                {broadcastSent ? "Dispatched to 14,820 Sockets!" : "Send Broadcast Now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
