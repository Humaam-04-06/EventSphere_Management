import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Timeline } from '@/components/ui/timeline';
import { AnimatedTooltip } from '@/components/ui/animated-tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarDays,
  faClock,
  faLocationDot,
  faBookmark,
  faCircleCheck,
  faArrowRight,
  faTowerBroadcast,
  faUsers,
  faFilter,
  faSearch,
  faXmark,
  faFilePdf,
  faCalendarPlus,
  faShareNodes,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// Days of the Conference
const DAYS = [
  { id: 'day1', label: 'Day 1 • Oct 24', subtitle: 'Opening Keynotes & Physical AI' },
  { id: 'day2', label: 'Day 2 • Oct 25', subtitle: 'Multi-Track Deep Dives & Expo Demos' },
  { id: 'day3', label: 'Day 3 • Oct 26', subtitle: 'Global Startup Pitch & Hackathon' },
];

// Tracks
const TRACKS = [
  { id: 'all', label: 'All Tracks', color: '#f4f1eb' },
  { id: 'track-a', label: 'Frontier AI & Robotics', color: '#c86142' },
  { id: 'track-b', label: 'Cloud & FinTech', color: '#16a34a' },
  { id: 'track-c', label: 'Global Startups', color: '#0ea5e9' },
];

// Rich Multi-Track Sessions Dataset
const AGENDA_SESSIONS = [
  {
    id: 'sess-1',
    day: 'day1',
    time: '09:00 AM PST',
    trackId: 'track-a',
    trackName: 'Frontier AI & Robotics',
    trackColor: '#c86142',
    type: 'Opening Keynote',
    title: 'Scaling Autonomous Physical Agents Across Global Logistics & Pavilions',
    abstract:
      'A deep architectural breakdown on deploying foundation world models to multi-articulated robotic rigs operating in unconstrained exhibition halls with sub-5ms control loops.',
    location: 'Hall A • Main Keynote Arena (4,500 Seats)',
    hallCode: 'A-01 Main',
    status: 'LIVE NOW',
    capacity: '98% Full • 4,410 / 4,500 seats',
    speakers: [
      {
        id: 1,
        name: 'Dr. Elena Vance',
        designation: 'VP of Frontier Research',
        company: 'Google DeepMind',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 2,
        name: 'Marcus Sterling',
        designation: 'Chief Robotics Architect',
        company: 'NVIDIA Robotics',
        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
      },
    ],
    tags: ['World Models', 'Physical AI', 'Zero-Latency Control', 'Hall A Arena'],
    deckUrl: '#',
  },
  {
    id: 'sess-2',
    day: 'day1',
    time: '11:00 AM PST',
    trackId: 'track-b',
    trackName: 'Cloud & FinTech',
    trackColor: '#16a34a',
    type: 'Engineering Deep Dive',
    title: 'High-Throughput Distributed Mutexes for High-Volume Trade Shows',
    abstract:
      'How EventSphereOS guarantees zero booth double-booking and sub-180ms turnstile clearance across 50,000+ simultaneous attendees using Redis Cluster, SQLite edge replicas, and WebSocket consensus.',
    location: 'Hall B • Cloud Infrastructure Stage',
    hallCode: 'B-04 Stage',
    status: 'STARTS IN 25M',
    capacity: '82% Full • 820 / 1,000 seats',
    speakers: [
      {
        id: 3,
        name: 'Sarah Lin',
        designation: 'Distinguished Systems Engineer',
        company: 'Stripe Infrastructure',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 4,
        name: 'David Kovacs',
        designation: 'VP of Core Platform',
        company: 'Databricks',
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      },
    ],
    tags: ['Distributed Mutex', 'Sub-180ms Turnstiles', 'Redis Consensus', 'Fault Tolerance'],
    deckUrl: '#',
  },
  {
    id: 'sess-3',
    day: 'day1',
    time: '01:45 PM PST',
    trackId: 'track-a',
    trackName: 'Frontier AI & Robotics',
    trackColor: '#c86142',
    type: 'Live Hardware Demo',
    title: 'Live Hardware Showcase: Multi-Arm Autonomous Booth Rig Assembly',
    abstract:
      'Witness four autonomous bipedal and quad-arm robotic manipulators construct and align an enterprise double-deck booth truss in real-time under 18 minutes, with millimeter spatial precision.',
    location: 'Hall A • Centerpiece Rig A-02',
    hallCode: 'A-02 Rig',
    status: 'SCHEDULED',
    capacity: '74% Full • 740 / 1,000 seats',
    speakers: [
      {
        id: 5,
        name: 'Dr. Kenji Sato',
        designation: 'Head of Manipulation AI',
        company: 'Agility Robotics',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 6,
        name: 'Maya Patel',
        designation: 'Director of Physical Automation',
        company: 'Boston Dynamics Labs',
        image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
      },
    ],
    tags: ['Live Hardware Demo', 'Precision Manipulation', 'Millimeter Rigging', 'Pavilion Centerpiece'],
    deckUrl: '#',
  },
  {
    id: 'sess-4',
    day: 'day1',
    time: '03:30 PM PST',
    trackId: 'track-c',
    trackName: 'Global Startups',
    trackColor: '#0ea5e9',
    type: 'Lightning Pitch & Demo',
    title: 'The Next 100 DeepTech Giants: 12 Frontier Seed Startups Live Showcase',
    abstract:
      'Twelve curated global startups present 3-minute high-octane demos to an executive panel of tier-1 venture partners, featuring on-stage term sheet allocations and real-time audience voting.',
    location: 'Hall C • Global Startup Launchpad',
    hallCode: 'C-08 Pitch Arena',
    status: 'SCHEDULED',
    capacity: '65% Full • 650 / 1,000 seats',
    speakers: [
      {
        id: 7,
        name: 'Aria Chen',
        designation: 'General Partner',
        company: 'Frontier Intelligence Forum',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 8,
        name: 'Lucas Moreau',
        designation: 'Founding Partner',
        company: 'Apex Seed Ventures',
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      },
    ],
    tags: ['Venture Pitch', 'DeepTech Seed', 'Live Term Sheets', 'Audience Poll'],
    deckUrl: '#',
  },
  {
    id: 'sess-5',
    day: 'day1',
    time: '05:15 PM PST',
    trackId: 'track-b',
    trackName: 'Cloud & FinTech',
    trackColor: '#16a34a',
    type: 'Executive Fireside',
    title: 'The Architecture of Zero-Fraud Global Conventions: A 10-Year Retrospective',
    abstract:
      'Industry veterans discuss how hardware enclaves, dynamic revolving QR tokens, and decentralized credential registries successfully eradicated physical credential fraud across international trade shows.',
    location: 'Executive Chatham House Hospitality Suite',
    hallCode: 'VIP Suite 01',
    status: 'VIP INVITE ONLY',
    capacity: '100% Reserved • 150 VIP Passports',
    speakers: [
      {
        id: 9,
        name: 'Dr. Elena Vance',
        designation: 'VP of Frontier Research',
        company: 'Google DeepMind',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 10,
        name: 'Marcus Sterling',
        designation: 'Chief Robotics Architect',
        company: 'NVIDIA Robotics',
        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 11,
        name: 'Sarah Lin',
        designation: 'Distinguished Systems Engineer',
        company: 'Stripe Infrastructure',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
      },
    ],
    tags: ['Zero-Fraud Architecture', 'Hardware Enclave', 'NFC-424 DESFire', 'VIP Networking'],
    deckUrl: '#',
  },
];

export default function ConferenceAgendaSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  const [activeDay, setActiveDay] = useState('day1');
  const [activeTrack, setActiveTrack] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedSessionIds, setBookmarkedSessionIds] = useState(['sess-1', 'sess-3']);
  const [selectedSessionModal, setSelectedSessionModal] = useState(null);

  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    return AGENDA_SESSIONS.filter((session) => {
      const matchesDay = session.day === activeDay;
      const matchesTrack = activeTrack === 'all' || session.trackId === activeTrack;
      const matchesSearch =
        searchQuery.trim() === '' ||
        session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        session.speakers.some((spk) => spk.name.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesDay && matchesTrack && matchesSearch;
    });
  }, [activeDay, activeTrack, searchQuery]);

  // Toggle Bookmark
  const toggleBookmark = (sessionId) => {
    setBookmarkedSessionIds((prev) =>
      prev.includes(sessionId)
        ? prev.filter((id) => id !== sessionId)
        : [...prev, sessionId]
    );
  };

  // GSAP ScrollTrigger Entrance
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

  // Format Timeline Entries
  const timelineEntries = useMemo(() => {
    return filteredSessions.map((session) => {
      const isBookmarked = bookmarkedSessionIds.includes(session.id);

      return {
        title: session.title,
        time: session.time,
        badge: session.trackName,
        badgeColor: session.trackColor,
        content: (
          <div className="relative p-6 sm:p-7 rounded-2xl bg-[#16181b]/80 backdrop-blur-2xl border border-white/[0.08] hover:border-white/[0.18] transition-all duration-300 shadow-xl group/card">
            
            {/* Top Bar: Session Type + Live Status + Bookmark Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold"
                  style={{
                    backgroundColor: `${session.trackColor}18`,
                    color: session.trackColor,
                    border: `1px solid ${session.trackColor}35`,
                  }}
                >
                  {session.type}
                </span>

                {/* Live Pill */}
                {session.status.includes('LIVE') ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30 text-[10px] font-mono font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-ping shrink-0" />
                    {session.status}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-[#a19d95] px-2 py-0.5 rounded-full bg-white/[0.04]">
                    {session.status}
                  </span>
                )}
              </div>

              {/* Bookmark Toggle */}
              <button
                onClick={() => toggleBookmark(session.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer select-none border",
                  isBookmarked
                    ? "bg-[#c86142]/20 border-[#c86142] text-[#c86142]"
                    : "bg-white/[0.04] border-white/[0.08] text-[#a19d95] hover:text-[#f4f1eb] hover:bg-white/[0.08]"
                )}
                title={isBookmarked ? "Remove from my schedule" : "Bookmark this session"}
              >
                <FontAwesomeIcon icon={faBookmark} className={isBookmarked ? "text-[#c86142]" : "opacity-50"} />
                <span className="hidden xs:inline">{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
              </button>
            </div>

            {/* Session Headline */}
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-display text-[#f4f1eb] mt-4 mb-2 group-hover/card:text-[#c86142] transition-colors">
              {session.title}
            </h3>

            {/* Abstract */}
            <p className="text-xs sm:text-sm text-[#a19d95] leading-relaxed mb-5 font-normal">
              {session.abstract}
            </p>

            {/* Venue Hall Coordinates & Seat Occupancy */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#a19d95] mb-5">
              <div className="flex items-center gap-1.5 text-[#f4f1eb]">
                <FontAwesomeIcon icon={faLocationDot} className="text-[#c86142]" />
                <span>{session.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faUsers} className="text-[#a19d95]" />
                <span>{session.capacity}</span>
              </div>
            </div>

            {/* Bottom Row: Keynote Speakers Stack + Action Drawer Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
              
              {/* Speaker Stack with Aceternity Animated Tooltip */}
              <div className="flex items-center gap-3">
                <AnimatedTooltip items={session.speakers} />
                <div className="text-xs font-mono">
                  <div className="text-[#f4f1eb] font-semibold">
                    {session.speakers.map((s) => s.name).join(', ')}
                  </div>
                  <div className="text-[#a19d95] text-[11px]">
                    {session.speakers[0].company}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Abstract Modal & Calendar */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedSessionModal(session)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#f4f1eb] font-mono text-xs font-semibold transition-all border border-white/[0.1] flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <span>Abstract & Details</span>
                  <FontAwesomeIcon icon={faArrowRight} className="text-[10px] text-[#c86142]" />
                </button>
              </div>

            </div>

            {/* Topic Tags */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {session.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-[#121316] text-[10px] font-mono text-[#a19d95] border border-white/[0.05]"
                >
                  #{tag}
                </span>
              ))}
            </div>

          </div>
        ),
      };
    });
  }, [filteredSessions, bookmarkedSessionIds]);

  return (
    <section
      id="schedule"
      ref={sectionRef}
      className="relative w-full bg-[#141517] text-[#f4f1eb] overflow-hidden border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32"
    >
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[46rem] h-[22rem] bg-[#c86142]/08 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Header Area: Eyebrow + Title + Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 sm:mb-14">
          
          {/* Eyebrow Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e2025]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faCalendarDays} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Synchronized Multi-Track Engine • Zero Stage Conflicts
            </span>
          </div>

          {/* Section Main Title */}
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.16] text-[#f4f1eb]">
            Multi-Track Keynotes &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Technical Agendas
            </span>
          </h2>

          {/* Description Paragraph */}
          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl leading-relaxed text-center font-normal">
            Explore synchronized keynotes, physical AI demos, and deep-tech panels across 3 international stages with real-time seat occupancy and personal calendar sync.
          </p>

          {/* Day Switcher Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-[#181a1e]/85 backdrop-blur-xl border border-white/[0.08] shadow-2xl">
            {DAYS.map((day) => {
              const isActive = activeDay === day.id;
              return (
                <button
                  key={day.id}
                  onClick={() => setActiveDay(day.id)}
                  className={cn(
                    "px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none",
                    isActive
                      ? "bg-[#c86142] text-white shadow-lg shadow-[#c86142]/30"
                      : "text-[#a19d95] hover:text-[#f4f1eb] hover:bg-white/[0.04]"
                  )}
                >
                  <span>{day.label}</span>
                </button>
              );
            })}
          </div>

          {/* Track Filters & Search Bar Controls */}
          <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 w-full max-w-5xl">
            
            {/* Track Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {TRACKS.map((track) => {
                const isSelected = activeTrack === track.id;
                return (
                  <button
                    key={track.id}
                    onClick={() => setActiveTrack(track.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all duration-200 cursor-pointer select-none border flex items-center gap-2",
                      isSelected
                        ? "bg-[#222428] text-[#f4f1eb] border-white/[0.24] shadow-md"
                        : "bg-transparent text-[#a19d95] border-transparent hover:text-[#f4f1eb] hover:bg-white/[0.04]"
                    )}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: track.color }}
                    />
                    <span>{track.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Keyword Search Input & Bookmarked Counter */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative w-full md:w-64">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#a19d95]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter sessions or speakers..."
                  className="w-full bg-[#181a1e]/90 border border-white/[0.08] focus:border-[#c86142]/60 rounded-xl pl-9 pr-3.5 py-1.5 text-xs font-mono text-[#f4f1eb] placeholder:text-[#a19d95]/70 focus:outline-none transition-colors"
                />
              </div>

              {/* Bookmarks Counter Pill */}
              <div className="shrink-0 px-3 py-1.5 rounded-xl bg-[#1e2025] border border-white/[0.08] text-xs font-mono text-[#c86142] flex items-center gap-1.5">
                <FontAwesomeIcon icon={faBookmark} />
                <span>{bookmarkedSessionIds.length} Saved</span>
              </div>
            </div>

          </div>

        </div>

        {/* 2. Live Broadcast Ribbon */}
        <div className="w-full max-w-5xl mx-auto mb-10 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#181a1e] via-[#1a1c22] to-[#181a1e] border border-white/[0.08] shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#16a34a]/15 border border-[#16a34a]/30 flex items-center justify-center text-[#16a34a] shrink-0">
              <FontAwesomeIcon icon={faTowerBroadcast} className="text-base animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase font-bold text-[#16a34a] px-2 py-0.5 rounded-full bg-[#16a34a]/15 border border-[#16a34a]/30">
                  Live Stage Stream
                </span>
                <span className="text-xs font-mono text-[#a19d95]">Hall A Centerpiece Rig</span>
              </div>
              <h4 className="text-sm sm:text-base font-bold font-display text-[#f4f1eb] mt-0.5">
                Autonomous Physical AI & Multi-Arm Manipulators Live Stream
              </h4>
            </div>
          </div>

          <a
            href="#floorplan"
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-[#c86142]/20 active:scale-95"
          >
            <span>Locate Stage on Floor Plan</span>
            <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
          </a>
        </div>

        {/* 3. Aceternity Timeline for Chronological Multi-Track Agendas */}
        {filteredSessions.length > 0 ? (
          <Timeline data={timelineEntries} />
        ) : (
          <div className="py-16 text-center text-[#a19d95] font-mono text-sm border border-dashed border-white/[0.1] rounded-2xl">
            No sessions match the selected track or search keyword "{searchQuery}".
          </div>
        )}

      </div>

      {/* 4. Abstract & Details Modal Drawer */}
      {selectedSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-[#16181b] border border-white/[0.12] rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedSessionModal(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#a19d95] hover:text-[#f4f1eb] flex items-center justify-center transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>

            {/* Modal Top Metadata */}
            <div className="flex items-center gap-2 mb-3">
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold"
                style={{
                  backgroundColor: `${selectedSessionModal.trackColor}20`,
                  color: selectedSessionModal.trackColor,
                }}
              >
                {selectedSessionModal.type}
              </span>
              <span className="text-xs font-mono text-[#a19d95]">
                {selectedSessionModal.time} • {selectedSessionModal.location}
              </span>
            </div>

            {/* Modal Title */}
            <h3 className="text-xl sm:text-2xl font-bold font-display text-[#f4f1eb] mb-4">
              {selectedSessionModal.title}
            </h3>

            {/* Full Abstract */}
            <p className="text-sm text-[#d1cec7] leading-relaxed mb-6 font-normal">
              {selectedSessionModal.abstract}
            </p>

            {/* Speakers List */}
            <div className="mb-6">
              <h4 className="text-xs font-mono uppercase text-[#a19d95] mb-3 font-semibold">
                Featured Speakers:
              </h4>
              <div className="space-y-3">
                {selectedSessionModal.speakers.map((speaker) => (
                  <div
                    key={speaker.id}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06]"
                  >
                    <img
                      src={speaker.image}
                      alt={speaker.name}
                      className="w-11 h-11 rounded-full object-cover border border-white/[0.14]"
                    />
                    <div>
                      <h5 className="text-sm font-bold font-display text-[#f4f1eb]">
                        {speaker.name}
                      </h5>
                      <span className="text-xs font-mono text-[#c86142]">
                        {speaker.designation} • {speaker.company}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons inside Modal */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleBookmark(selectedSessionModal.id)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-colors flex items-center gap-2 cursor-pointer border",
                    bookmarkedSessionIds.includes(selectedSessionModal.id)
                      ? "bg-[#c86142] text-white border-[#c86142]"
                      : "bg-white/[0.06] text-[#f4f1eb] border-white/[0.1]"
                  )}
                >
                  <FontAwesomeIcon icon={faBookmark} />
                  <span>
                    {bookmarkedSessionIds.includes(selectedSessionModal.id)
                      ? "Bookmarked"
                      : "Save to My Schedule"}
                  </span>
                </button>
              </div>

              <button
                onClick={() => setSelectedSessionModal(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-[#f4f1eb] text-xs font-mono font-medium transition-colors cursor-pointer"
              >
                Close Window
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
