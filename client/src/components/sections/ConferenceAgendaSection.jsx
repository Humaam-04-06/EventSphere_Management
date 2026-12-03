import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Timeline } from '@/components/ui/timeline';
import EntityModalCard from '@/components/common/EntityModalCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faBookmark,
  faTowerBroadcast,
  faUsers,
  faSearch,
  faArrowRight,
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
      'Opening Keynote: Deploying physical robotics across exhibition floors.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
        caption: 'Main Keynote Arena (Hall A)',
      },
      {
        url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
        caption: 'Autonomous Physical AI Console',
      },
      {
        url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
        caption: 'Foundation Models Keynote',
      },
      {
        url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
        caption: 'Centerpiece Pavilion Rig',
      },
    ],
    session: {
      type: 'Opening Keynote',
      title: 'Scaling Autonomous Physical Agents',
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
      'Distributed Mutexes: Sub-180ms gate entry with zero double-bookings.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
        caption: 'Cloud Infrastructure Stage',
      },
      {
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
        caption: 'NFC Gate Testing Bench',
      },
      {
        url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
        caption: 'Live Floor Sync Infrastructure',
      },
      {
        url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
        caption: 'Venue Gate Scanner',
      },
    ],
    session: {
      type: 'Engineering Deep Dive',
      title: 'Zero-Conflict Floor Booking at Scale',
      abstract:
        'How EventSphere prevents booth double-booking and manages fast turnstile check-ins across 50,000+ simultaneous expo attendees.',
      location: 'Hall B • Cloud Stage',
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
      tags: ['Floor Sync', 'Fast Check-In', 'Live Events', 'Reliability'],
    },
  },
  {
    id: 'entry-3',
    title: '02:00 PM',
    trackName: 'Frontier AI & Robotics',
    trackColor: 'var(--color-primary-deep)',
    leadText:
      'Live Hardware Showcase: Autonomous booth assembly in under 18 minutes.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        caption: 'Precision Truss Rigging',
      },
      {
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
        caption: 'Quad-Arm Robotic Telemetry',
      },
      {
        url: 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?auto=format&fit=crop&w=800&q=80',
        caption: 'Pavilion Hardware Setup',
      },
      {
        url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80',
        caption: 'Spatial Calibration Matrix',
      },
    ],
    session: {
      type: 'Live Hardware Demo',
      title: 'Autonomous Multi-Arm Booth Assembly',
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
      'Startup Launchpad: 12 frontier founders deliver 3-minute live pitches.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
        caption: 'Startup Launchpad Arena',
      },
      {
        url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
        caption: 'Venture Partner Panel',
      },
      {
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
        caption: 'Live Audience Voting',
      },
      {
        url: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80',
        caption: 'Closing VIP Reception',
      },
    ],
    session: {
      type: 'Lightning Pitch & Demo',
      title: '12 Frontier Seed Startups Showcase',
      abstract:
        'Twelve curated global startups present 3-minute high-octane demos to an executive panel of tier-1 venture partners, featuring on-stage term sheet allocations and real-time audience voting.',
      location: 'Hall C • Startup Launchpad',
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
  const [bookmarkedSessionIds, setBookmarkedSessionIds] = useState(() => {
    try {
      const saved = localStorage.getItem('eventsphere_agenda_preview_bookmarks');
      return saved ? JSON.parse(saved) : ['entry-1', 'entry-3'];
    } catch {
      return ['entry-1', 'entry-3'];
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [showLiveOnly, setShowLiveOnly] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('eventsphere_agenda_preview_bookmarks', JSON.stringify(bookmarkedSessionIds));
    } catch {}
  }, [bookmarkedSessionIds]);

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
      if (showSavedOnly && !bookmarkedSessionIds.includes(item.id)) return false;
      if (showLiveOnly && !item.session.status.includes('LIVE')) return false;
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
            {/* 1. Lead text description */}
            <p className="text-ink-secondary text-sm font-sans font-normal mb-5 leading-relaxed">
              {item.leadText}
            </p>

            {/* 2. Responsive 2x2 Image Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
              {item.images.map((img, idx) => (
                <div key={idx} className="relative group overflow-hidden rounded-xl border border-subtle/75 shadow-lg bg-surface">
                  <img
                    src={img.url}
                    alt={img.caption}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80';
                    }}
                    className="rounded-xl object-cover h-28 sm:h-44 md:h-52 lg:h-60 w-full transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2.5 sm:p-3.5">
                    <span className="text-xs font-sans text-white/95 truncate">
                      {img.caption}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* 3. Minimal Session Trigger Card -> Opens Animated Modal */}
            <EntityModalCard
              title={item.session.title}
              indicatorClassName={
                item.session.status.includes('LIVE')
                  ? 'bg-status-available animate-ping'
                  : isBookmarked
                  ? 'bg-brand'
                  : 'bg-bronze-ink'
              }
              cardClassName="mb-8 bg-sidebar/85 hover:border-brand/60 p-5 shadow-xl"
              modalClassName="md:max-w-2xl"
              renderContent={() => (
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-sans font-semibold"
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
                      <span className="text-[10px] font-mono text-ink-secondary px-2 py-0.5 rounded-full bg-app border border-subtle">
                        {item.session.status}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold font-display text-ink-primary mb-3">
                    {item.session.title}
                  </h3>

                  <p className="text-sm text-ink-secondary leading-relaxed mb-5 font-sans">
                    {item.session.abstract}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-ink-secondary mb-5 p-3.5 rounded-2xl bg-app border border-subtle">
                    <div className="flex items-center gap-1.5 text-ink-primary">
                      <FontAwesomeIcon icon={faLocationDot} className="text-brand-deep" />
                      <span>{item.session.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <FontAwesomeIcon icon={faUsers} className="text-ink-secondary" />
                      <span>{item.session.capacity}</span>
                    </div>
                  </div>

                  {item.session.tags && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {item.session.tags.map((tag, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-md bg-app text-xs font-sans text-ink-secondary border border-subtle/75">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-sans uppercase tracking-wider text-ink-secondary mb-3 font-semibold">
                      Speakers
                    </h4>
                    <div className="space-y-2.5">
                      {item.session.speakers.map((speaker) => (
                        <div
                          key={speaker.id}
                          className="flex items-center gap-3.5 p-3 rounded-2xl bg-app border border-subtle/75"
                        >
                          <img
                            src={speaker.image}
                            alt={speaker.name}
                            loading="lazy"
                            decoding="async"
                            className="w-11 h-11 rounded-full object-cover border border-subtle"
                          />
                          <div>
                            <h5 className="text-sm font-bold font-display text-ink-primary">
                              {speaker.name}
                            </h5>
                            <span className="text-xs font-sans text-brand-deep">
                              {speaker.designation} • {speaker.company}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              renderFooter={(close) => (
                <>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.id)}
                    className={cn(
                      'flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-sans font-semibold transition-colors cursor-pointer select-none border',
                      isBookmarked
                        ? 'bg-status-available text-on-status border-status-available'
                        : 'bg-brand hover:bg-brand-hover text-on-brand border-brand'
                    )}
                  >
                    <FontAwesomeIcon icon={faBookmark} />
                    <span>{isBookmarked ? 'Saved' : 'Save Session'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </>
              )}
            />
          </div>
        ),
      };
    });
  }, [searchQuery, bookmarkedSessionIds, showSavedOnly, showLiveOnly]);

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
            placeholder="Search sessions or speakers..."
            className="w-full bg-sidebar/90 border border-subtle/75 focus:border-brand/60 rounded-xl pl-9 pr-3.5 py-2 text-xs sm:text-sm font-sans text-ink-primary placeholder:text-ink-secondary/70 focus:outline-none transition-colors"
          />
        </div>

        {/* Live Stage Stream filter, Saved Bookmarks filter & Full Schedule route */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <button
            type="button"
            onClick={() => setShowLiveOnly((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-sans font-medium transition-colors cursor-pointer',
              showLiveOnly
                ? 'bg-status-available text-on-status border-status-available'
                : 'bg-status-available/10 border-status-available/30 text-brand-deep hover:bg-status-available/20'
            )}
          >
            <FontAwesomeIcon icon={faTowerBroadcast} className="animate-pulse text-[11px]" />
            <span>{showLiveOnly ? 'Showing Live Only' : 'Hall A Stream Live'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSavedOnly((prev) => !prev)}
            className={cn(
              'px-3 py-1.5 rounded-xl border text-xs font-sans font-medium flex items-center gap-1.5 transition-colors cursor-pointer',
              showSavedOnly
                ? 'bg-brand text-on-brand border-brand'
                : 'bg-surface border-subtle/75 text-brand-deep hover:border-brand/60'
            )}
          >
            <FontAwesomeIcon icon={faBookmark} />
            <span>
              <span className="font-mono">{bookmarkedSessionIds.length}</span> Saved
            </span>
          </button>

          <Link
            to="/schedule"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-subtle/75 hover:border-brand/60 text-xs font-sans font-semibold text-ink-primary hover:text-brand-deep transition-colors"
          >
            <span>Full Schedule</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
          </Link>
        </div>

      </div>

      {/* Aceternity Timeline Component or Empty Search Fallback */}
      {timelineData.length > 0 ? (
        <Timeline
          data={timelineData}
          title="Keynotes & Technical Agendas"
          description="Synchronized multi-stage schedule with live availability."
        />
      ) : (
        <div className="max-w-3xl mx-auto py-16 px-4 text-center">
          <p className="text-base font-display font-semibold text-ink-primary mb-2">
            No matching sessions in this view.
          </p>
          <p className="text-xs font-sans text-ink-secondary mb-5">
            Try clearing your search or filter pills to view the full conference timeline.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setShowSavedOnly(false);
              setShowLiveOnly(false);
            }}
            className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors cursor-pointer"
          >
            Reset Agenda Filters
          </button>
        </div>
      )}
    </section>
  );
}
