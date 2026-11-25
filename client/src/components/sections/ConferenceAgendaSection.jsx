import React, { useState, useMemo } from 'react';
import { Timeline } from '@/components/ui/timeline';
import { AnimatedTooltip } from '@/components/ui/animated-tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faBookmark,
  faCircleCheck,
  faArrowRight,
  faTowerBroadcast,
  faUsers,
  faXmark,
  faSearch,
} from '@fortawesome/free-solid-svg-icons';
import { cn } from '@/lib/utils';

// Multi-Track Conference Milestone Entries following Aceternity Timeline Demo
const TIMELINE_DATA = [
  {
    id: 'entry-1',
    title: '09:00 AM',
    trackName: 'Frontier AI & Robotics',
    trackColor: 'var(--color-primary-deep)',
    leadText:
      'Opening Keynote & Foundational World Models: Deploying physical multi-articulated robotics rigs across international trade show floors with sub-5ms low latency telemetry.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
        caption: 'Main Keynote Arena (Hall A • 4,500 Seats)',
      },
      {
        url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
        caption: 'Autonomous Physical AI Telemetry Console',
      },
      {
        url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
        caption: 'DeepMind Foundation Models Keynote Presentation',
      },
      {
        url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
        caption: 'Centerpiece Rig Autonomous Booth Assembly',
      },
    ],
    session: {
      type: 'Opening Keynote',
      title: 'Scaling Autonomous Physical Agents Across Global Logistics & Pavilions',
      abstract:
        'A deep architectural breakdown on deploying foundation world models to multi-articulated robotic rigs operating in unconstrained exhibition halls with sub-5ms control loops.',
      location: 'Hall A • Main Keynote Arena',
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
    },
  },
  {
    id: 'entry-2',
    title: '11:30 AM',
    trackName: 'Cloud & FinTech',
    trackColor: 'var(--color-bronze-ink)',
    leadText:
      'Distributed Systems & Mutex Consensus: Eradicating booth double-booking and achieving sub-180ms turnstile clearance across 50,000+ simultaneous attendees.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
        caption: 'Cloud Infrastructure Keynote Stage',
      },
      {
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
        caption: 'Hardware NFC-424 Turnstile Gate Testing Bench',
      },
      {
        url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
        caption: 'Real-Time WebSocket Distributed Mutex Cluster',
      },
      {
        url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
        caption: 'Edge SQLite Local Verification Fallback Node',
      },
    ],
    session: {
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
    },
  },
  {
    id: 'entry-3',
    title: '02:00 PM',
    trackName: 'Frontier AI & Robotics',
    trackColor: 'var(--color-primary-deep)',
    leadText:
      'Live Hardware Showcase: Multi-arm autonomous robotic manipulators assembling double-deck exhibition trusses in under 18 minutes with millimeter spatial precision.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        caption: 'Precision Rigging Truss & Structural Actuators',
      },
      {
        url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
        caption: 'Quad-Arm Robotic Manipulator Live Rigging',
      },
      {
        url: 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?auto=format&fit=crop&w=800&q=80',
        caption: 'Autonomous Pavilion Centerpiece Deployment',
      },
      {
        url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80',
        caption: 'Real-Time Spatial Calibration & Geofence Matrix',
      },
    ],
    session: {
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
    },
  },
  {
    id: 'entry-4',
    title: '04:30 PM',
    trackName: 'Global Startups & Venture',
    trackColor: 'var(--color-coral-ink)',
    leadText:
      'The Next 100 DeepTech Giants: 12 curated frontier seed startups present 3-minute lightning demos with live on-stage term sheet allocations and real-time audience voting.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
        caption: 'Global Seed Startup Launchpad Pitch Arena',
      },
      {
        url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
        caption: 'Executive Venture Capital Term Sheet Panel',
      },
      {
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
        caption: 'DeepTech Founders Real-Time Audience Voting',
      },
      {
        url: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80',
        caption: 'VIP Chatham House Closing Networking Reception',
      },
    ],
    session: {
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
    },
  },
];

export default function ConferenceAgendaSection() {
  const [bookmarkedSessionIds, setBookmarkedSessionIds] = useState(['entry-1', 'entry-3']);
  const [selectedSessionModal, setSelectedSessionModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Toggle Bookmark
  const toggleBookmark = (sessionId) => {
    setBookmarkedSessionIds((prev) =>
      prev.includes(sessionId)
        ? prev.filter((id) => id !== sessionId)
        : [...prev, sessionId]
    );
  };

  // Filtered timeline data matching Aceternity TimelineDemo
  const timelineData = useMemo(() => {
    return TIMELINE_DATA.filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.leadText.toLowerCase().includes(q) ||
        item.session.title.toLowerCase().includes(q) ||
        item.session.tags.some((t) => t.toLowerCase().includes(q)) ||
        item.session.speakers.some((s) => s.name.toLowerCase().includes(q))
      );
    }).map((item) => {
      const isBookmarked = bookmarkedSessionIds.includes(item.id);

      return {
        title: item.title,
        content: (
          <div className="w-full">
            {/* 1. Lead text description matching Aceternity Timeline Demo */}
            <p className="text-ink-primary text-xs sm:text-sm font-normal mb-6 font-mono leading-relaxed">
              {item.leadText}
            </p>

            {/* 2. Responsive 2x2 Image Grid matching Aceternity Timeline Demo screenshot */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
              {item.images.map((img, idx) => (
                <div key={idx} className="relative group overflow-hidden rounded-xl border border-subtle/75 shadow-lg">
                  <img
                    src={img.url}
                    alt={img.caption}
                    className="rounded-xl object-cover h-28 sm:h-44 md:h-52 lg:h-60 w-full transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2.5 sm:p-3.5">
                    <span className="text-[10px] sm:text-xs font-mono text-ink-primary/90 truncate">
                      {img.caption}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* 3. Session Detail Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-sidebar/85 backdrop-blur-2xl border border-subtle/75 hover:border-subtle transition-all duration-300 shadow-xl mb-8 group/card">
              
              {/* Card Top: Type pill + Live status + Bookmark */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-subtle/75">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${item.trackColor} 10%, transparent)`,
                      color: item.trackColor,
                      border: `1px solid color-mix(in srgb, ${item.trackColor} 22%, transparent)`,
                    }}
                  >
                    {item.session.type}
                  </span>

                  {item.session.status.includes('LIVE') ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-available/15 text-brand-deep border border-status-available/30 text-[10px] font-mono font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-status-available animate-ping shrink-0" />
                      {item.session.status}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-ink-secondary px-2 py-0.5 rounded-full bg-ink-primary/[0.05]">
                      {item.session.status}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => toggleBookmark(item.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer select-none border",
                    isBookmarked
                      ? "bg-brand/20 border-brand text-brand-deep"
                      : "bg-ink-primary/[0.05] border-subtle/75 text-ink-secondary hover:text-ink-primary hover:bg-ink-primary/[0.09]"
                  )}
                  title={isBookmarked ? "Remove from my schedule" : "Bookmark this session"}
                >
                  <FontAwesomeIcon icon={faBookmark} className={isBookmarked ? "text-brand-deep" : "opacity-40"} />
                  <span className="hidden xs:inline">{isBookmarked ? "Saved" : "Save"}</span>
                </button>
              </div>

              {/* Title & Abstract */}
              <h4 className="text-base sm:text-lg md:text-xl font-bold font-display text-ink-primary mt-3.5 mb-1.5 group-hover/card:text-brand-deep transition-colors">
                {item.session.title}
              </h4>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed mb-4">
                {item.session.abstract}
              </p>

              {/* Venue & Capacity */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-ink-secondary mb-4">
                <div className="flex items-center gap-1.5 text-ink-primary">
                  <FontAwesomeIcon icon={faLocationDot} className="text-brand-deep" />
                  <span>{item.session.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faUsers} className="text-ink-secondary" />
                  <span>{item.session.capacity}</span>
                </div>
              </div>

              {/* Speakers Stack & Action Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3.5 border-t border-subtle/75">
                <div className="flex items-center gap-3">
                  <AnimatedTooltip items={item.session.speakers} />
                  <div className="text-xs font-mono">
                    <div className="text-ink-primary font-semibold">
                      {item.session.speakers.map((s) => s.name).join(', ')}
                    </div>
                    <div className="text-ink-secondary text-[11px]">
                      {item.session.speakers[0].company}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedSessionModal(item.session)}
                  className="px-3.5 py-1.5 rounded-xl bg-ink-primary/[0.05] hover:bg-ink-primary/[0.09] text-ink-primary font-mono text-xs font-semibold transition-all border border-subtle flex items-center gap-1.5 cursor-pointer active:scale-95 w-fit"
                >
                  <span>Abstract & Slides</span>
                  <FontAwesomeIcon icon={faArrowRight} className="text-[10px] text-brand-deep" />
                </button>
              </div>

              {/* Tags */}
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {item.session.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-surface-deep text-[10px] font-mono text-ink-secondary border border-subtle/75"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

            </div>
          </div>
        ),
      };
    });
  }, [searchQuery, bookmarkedSessionIds]);

  return (
    <section id="schedule" className="relative w-full bg-app text-ink-primary overflow-hidden border-t border-subtle/40">
      
      {/* Search Bar & Bookmarks Utility Header */}
      <div className="max-w-7xl mx-auto pt-10 px-4 md:px-8 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <FontAwesomeIcon
            icon={faSearch}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-secondary"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search timeline sessions or speakers..."
            className="w-full bg-sidebar/90 border border-subtle/75 focus:border-brand/60 rounded-xl pl-9 pr-3.5 py-2 text-xs font-mono text-ink-primary placeholder:text-ink-secondary/70 focus:outline-none transition-colors"
          />
        </div>

        {/* Live Stage Stream pill & Saved Bookmarks */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-status-available/10 border border-status-available/30 text-xs font-mono text-brand-deep">
            <FontAwesomeIcon icon={faTowerBroadcast} className="animate-pulse text-[11px]" />
            <span>Hall A Stream Live</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-surface border border-subtle/75 text-xs font-mono text-brand-deep flex items-center gap-1.5">
            <FontAwesomeIcon icon={faBookmark} />
            <span>{bookmarkedSessionIds.length} Bookmarked</span>
          </div>
        </div>

      </div>

      {/* Aceternity Timeline Component */}
      <Timeline
        data={timelineData}
        title="Multi-Track Keynotes & Technical Agendas"
        description="A synchronized timeline across 3 international stages with sticky time anchors, 2D stage coordinates, and real-time session progress."
      />

      {/* Abstract Modal */}
      {selectedSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f2d2b]/55 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-sidebar border border-subtle rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setSelectedSessionModal(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-ink-primary/[0.09] hover:bg-ink-primary/[0.09] text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-brand/20 text-brand-deep">
                {selectedSessionModal.type}
              </span>
              <span className="text-xs font-mono text-ink-secondary">
                {selectedSessionModal.location}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-display text-ink-primary mb-3">
              {selectedSessionModal.title}
            </h3>

            <p className="text-sm text-ink-primary leading-relaxed mb-6 font-normal">
              {selectedSessionModal.abstract}
            </p>

            <div className="mb-6">
              <h4 className="text-xs font-mono uppercase text-ink-secondary mb-3 font-semibold">
                Keynote Speakers:
              </h4>
              <div className="space-y-3">
                {selectedSessionModal.speakers.map((speaker) => (
                  <div
                    key={speaker.id}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-ink-primary/[0.05] border border-subtle/75"
                  >
                    <img
                      src={speaker.image}
                      alt={speaker.name}
                      className="w-11 h-11 rounded-full object-cover border border-subtle"
                    />
                    <div>
                      <h5 className="text-sm font-bold font-display text-ink-primary">
                        {speaker.name}
                      </h5>
                      <span className="text-xs font-mono text-brand-deep">
                        {speaker.designation} • {speaker.company}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-subtle/75">
              <button
                onClick={() => setSelectedSessionModal(null)}
                className="px-4 py-2 rounded-xl bg-ink-primary/[0.09] hover:bg-ink-primary/[0.09] text-ink-primary text-xs font-mono font-medium transition-colors cursor-pointer"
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
