import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuthSession } from '../lib/auth';
import { onScheduleChanged } from '../lib/socket';
import EntityModalCard from '../components/common/EntityModalCard';
import { usePageSkeleton } from '../lib/skeleton';
import { DirectoryPageSkeleton } from '../components/skeletons/PageSkeletons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock,
  faBookmark,
  faSearch,
  faFilter,
  faCircleCheck,
  faCalendarPlus,
} from '@fortawesome/free-solid-svg-icons';

const SESSIONS_DATA = [
  // DAY 1
  {
    id: 'sess-01',
    day: 'Day 1 (Oct 14)',
    time: '09:00 AM - 10:30 AM',
    stage: 'Grand Arena Stage (Hall A)',
    format: 'Keynote',
    track: 'Robotics & AI',
    title: 'Opening Keynote: Physical Embodiment of Foundation Models in Heavy Industry',
    speaker: 'Dr. Elena Vance',
    role: 'Managing Partner',
    company: 'DeepTech Ventures (Former MIT Robotics)',
    bio: 'Pioneered spatial reinforcement learning for multi-joint robotic arms and authored over 40 peer-reviewed papers on vision-language-action (VLA) models.',
    description:
      'How vision-language-action (VLA) architectures are shifting from simulated environments to autonomous warehouse operations with zero human intervention.',
    capacity: '2,400 Seats • Live Broadcast',
    tags: ['Robotics', 'Foundation Models', 'Keynote'],
    happeningNow: false,
  },
  {
    id: 'sess-02',
    day: 'Day 1 (Oct 14)',
    time: '11:00 AM - 12:15 PM',
    stage: 'Stage 2: Neural Compute Hub (Hall B)',
    format: 'Technical Workshop',
    track: 'AI Infrastructure',
    title: 'Cluster Interconnects: Overcoming Memory Walls in Multi-Tier AI Scaling',
    speaker: 'Marcus Sterling',
    role: 'VP Silicon Infrastructure',
    company: 'NVIDIA Labs',
    bio: 'Lead architect for next-generation InfiniBand switches and ultra-dense optical interconnects powering massive distributed foundation model training.',
    description:
      'Architecting optical interconnects and ultra-low latency InfiniBand fabrics to support 50,000+ node distributed transformer training runs.',
    capacity: '800 Seats • Technical Q&A',
    tags: ['Silicon', 'InfiniBand', 'Inference'],
    happeningNow: false,
  },
  {
    id: 'sess-03',
    day: 'Day 1 (Oct 14)',
    time: '01:30 PM - 02:45 PM',
    stage: 'Stage 3: Autonomous Robotics (Hall A)',
    format: 'Technical Workshop',
    track: 'Robotics & AI',
    title: 'Bipedal Locomotion on Unstructured Terrain: Sim-to-Real Deployment',
    speaker: 'Aria Chen',
    role: 'Distinguished Research Scientist',
    company: 'Google DeepMind',
    bio: 'Specializes in closing the reality gap for humanoid and quadruped robots using massively parallel physics simulators and domain randomization.',
    description:
      'Techniques for closing the reality gap using massive randomized physics simulations and real-time sensor fusion on quadruped and humanoid limbs.',
    capacity: '950 Seats',
    tags: ['Robotics', 'Sim-to-Real', 'Reinforcement Learning'],
    happeningNow: false,
  },
  {
    id: 'sess-04',
    day: 'Day 1 (Oct 14)',
    time: '03:15 PM - 04:30 PM',
    stage: 'Stage 4: Executive B2B Suite',
    format: 'Panel Debate',
    track: 'Executive & B2B',
    title: 'Fleet Automation at Scale: Logistics, Freight & Industrial AGVs',
    speaker: 'Marc Raibert & Panelists',
    role: 'VP Partnerships',
    company: 'Boston Dynamics & Agility Robotics',
    bio: 'Legendary robotics pioneer and founder, driving commercial quadrupeds and humanoid deployment across automotive manufacturing plants globally.',
    description:
      'Real-world operational telemetry from 10,000+ commercial robots operating inside logistics warehouses, docks, and assembly lines.',
    capacity: '500 Executive Seats',
    tags: ['Fleet Management', 'Drayage', 'Supply Chain'],
    happeningNow: false,
  },

  // DAY 2
  {
    id: 'sess-05',
    day: 'Day 2 (Oct 15)',
    time: '09:30 AM - 10:45 AM',
    stage: 'Grand Arena Stage (Hall A)',
    format: 'Keynote',
    track: 'AI Infrastructure',
    title: 'Sovereign AI Infrastructure: The Next Decade of National Computing Grids',
    speaker: 'Dr. Julian Ross',
    role: 'Chief Scientist',
    company: 'Frontier AI Institute',
    bio: 'Advises international ministries on computing sovereignty, clean-energy nuclear datacenter hubs, and multi-tenant AI cluster security.',
    description:
      'How nation-states and global enterprises are constructing independent data enclaves and gigawatt-scale clean-energy compute campuses.',
    capacity: '2,400 Seats',
    tags: ['Sovereign AI', 'Energy', 'Policy'],
    happeningNow: false,
  },
  {
    id: 'sess-06',
    day: 'Day 2 (Oct 15)',
    time: '11:15 AM - 12:30 PM',
    stage: 'Stage 2: Neural Compute Hub (Hall B)',
    format: 'Fireside Chat',
    track: 'Silicon & Hardware',
    title: 'Next-Gen Wafer-Scale Silicon: Accelerating FP8 and INT4 Quantization',
    speaker: 'Dr. Humaam Sterling',
    role: 'Chief Architect',
    company: 'Cerebras Systems & Tenstorrent',
    bio: 'Pioneer of wafer-scale engine architectures that bypass conventional PCB limits to deliver petabyte-per-second memory bandwidth.',
    description:
      'Exploring ultra-low precision floating-point arithmetic and photonic interconnects for continuous real-time neural inference.',
    capacity: '750 Seats',
    tags: ['Hardware', 'Quantization', 'Silicon'],
    happeningNow: false,
  },
  {
    id: 'sess-07',
    day: 'Day 2 (Oct 15)',
    time: '01:45 PM - 03:00 PM',
    stage: 'Stage 4: Executive B2B Suite',
    format: 'Technical Workshop',
    track: 'Executive & B2B',
    title: 'Trade Show Concurrency: Mutex Booth Locking & Sub-180ms Turnstiles',
    speaker: 'Sarah Jenkins',
    role: 'Chief Operating Officer',
    company: 'EventSphere Management OS',
    bio: 'Engineered high-concurrency event operating systems managing over 250,000 attendees and zero double-booking distributed floor plans.',
    description:
      'Architectural teardown of distributed Redis mutex engines, NXP DESFire EV3 hardware keys, and anti-passback edge enclaves.',
    capacity: '450 Executive Seats',
    tags: ['Event Tech', 'Mutex', 'Edge Computing'],
    happeningNow: false,
  },
  {
    id: 'sess-08',
    day: 'Day 2 (Oct 15)',
    time: '03:30 PM - 04:45 PM',
    stage: 'Stage 3: Autonomous Robotics (Hall A)',
    format: 'Panel Debate',
    track: 'Robotics & AI',
    title: 'The Great Humanoid Debate: Actuators, Hydraulics, or Quasi-Direct Drive?',
    speaker: 'Brett Adcock & Suzanne Gildert',
    role: 'Founders',
    company: 'Figure AI & Sanctuary AI',
    bio: 'Leading the commercialization of autonomous humanoid workforces designed to assist humans in manufacturing and structured labor.',
    description:
      'Engineers clash on motor power density, thermal efficiency, battery weight ratios, and dexterity in bipedal robot architectures.',
    capacity: '1,100 Seats',
    tags: ['Humanoids', 'Actuators', 'Hardware'],
    happeningNow: false,
  },

  // DAY 3
  {
    id: 'sess-09',
    day: 'Day 3 (Oct 16)',
    time: '09:30 AM - 10:45 AM',
    stage: 'Grand Arena Stage (Hall A)',
    format: 'Keynote',
    track: 'Executive & B2B',
    title: 'Venture Capital Forum: Allocating $50B in Embodied AI & Hardware Startups',
    speaker: 'General Partners Panel',
    role: 'Founding Partners',
    company: 'Sequoia Capital & Founders Fund',
    bio: 'Managing premier deep-tech seed and growth portfolios across robotics, foundational autonomy, and silicon fabrication.',
    description:
      'Where institutional capital is flowing in the 2027 hardware landscape: supply chain realities, manufacturing bottlenecks, and valuation multiples.',
    capacity: '2,400 Seats',
    tags: ['Venture Capital', 'DeepTech', 'Investments'],
    happeningNow: false,
  },
  {
    id: 'sess-10',
    day: 'Day 3 (Oct 16)',
    time: '11:15 AM - 12:30 PM',
    stage: 'Stage 2: Neural Compute Hub (Hall B)',
    format: 'Technical Workshop',
    track: 'Silicon & Hardware',
    title: 'Post-Quantum Cryptography on Edge Microcontrollers & Hardware Enclaves',
    speaker: 'Dr. Kimberly Vance',
    role: 'Director of Cryptography',
    company: 'NIST Standards Group',
    bio: 'Principal contributor to the ML-KEM and SLH-DSA post-quantum cryptographic standards protecting connected edge IoT and robotics.',
    description:
      'Implementing Kyber and Dilithium algorithms on resource-constrained embedded systems without latency regressions.',
    capacity: '600 Seats',
    tags: ['Cybersecurity', 'Post-Quantum', 'Cryptography'],
    happeningNow: false,
  },
  {
    id: 'sess-11',
    day: 'Day 3 (Oct 16)',
    time: '01:30 PM - 02:45 PM',
    stage: 'Stage 3: Autonomous Robotics (Hall A)',
    format: 'Fireside Chat',
    track: 'Robotics & AI',
    title: 'Open-Source Robotics: Robot Operating System (ROS 3) Future Architecture',
    speaker: 'Open Robotics Foundation',
    role: 'Steering Committee',
    company: 'ROS Community',
    bio: 'Guiding the decentralized development of the open-source software stack deployed on millions of research and commercial robots worldwide.',
    description:
      'Roadmap for deterministic real-time DDS middleware, zero-copy intra-process message passing, and Rust bindings in ROS 3.',
    capacity: '800 Seats',
    tags: ['ROS', 'Open Source', 'Software'],
    happeningNow: false,
  },
  {
    id: 'sess-12',
    day: 'Day 3 (Oct 16)',
    time: '03:15 PM - 05:00 PM',
    stage: 'Grand Arena Stage (Hall A)',
    format: 'Keynote',
    track: 'Executive & B2B',
    title: 'World Expo Innovation Awards Ceremony & 2027 Global Host Cities Reveal',
    speaker: 'Global Organizing Committee',
    role: 'Host Directors',
    company: 'World Expo Federation',
    bio: 'Recognizing standout breakthrough innovations in hardware robotics, clean mobility, and unveiling the 2027 summit host venues.',
    description:
      'Honoring top breakthrough startups, celebrating exhibitors who booked 1,000+ B2B meetings, and announcing next year’s global summit host cities.',
    capacity: '2,400 Seats • Live Stream Finale',
    tags: ['Awards', 'Closing', '2027 Reveal'],
    happeningNow: false,
  },
];

const DAYS = ['All Days', 'Day 1 (Oct 14)', 'Day 2 (Oct 15)', 'Day 3 (Oct 16)'];
const TRACKS = ['All Tracks', 'Robotics & AI', 'AI Infrastructure', 'Silicon & Hardware', 'Executive & B2B'];
const FORMATS = ['All Formats', 'Keynote', 'Panel Debate', 'Technical Workshop', 'Fireside Chat'];

const STAGES = [
  { name: 'Grand Arena Stage', location: 'Hall A North', capacity: '2,400 Seats', tech: 'LED Video Wall + Full Rig' },
  { name: 'Neural Compute Hub', location: 'Hall B Center', capacity: '800 Seats', tech: '4K Display + Audio Matrix' },
  { name: 'Autonomous Robotics', location: 'Hall A South', capacity: '1,100 Seats', tech: 'Arena Floor + Safety Barrier' },
  { name: 'Executive B2B Suite', location: 'Level 3 Mezzanine', capacity: '500 Seats', tech: 'Private Lounge + Catering' },
];

export default function SchedulePage() {
  const [sessions, setSessions] = useState(SESSIONS_DATA);
  const [selectedDay, setSelectedDay] = useState('All Days');
  const [selectedTrack, setSelectedTrack] = useState('All Tracks');
  const [selectedFormat, setSelectedFormat] = useState('All Formats');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('eventsphere_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [onlyMyAgenda, setOnlyMyAgenda] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);
  const pendingBookmarksRef = useRef(new Set());

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const navigate = useNavigate();
  const { authenticated, user } = useAuthSession();
  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  useEffect(() => {
    let isMounted = true;

    const fetchSchedules = async () => {
      try {
        const res = await api.schedules.getAll();
        if (isMounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
          const normalized = res.data.map((s) => ({
            id: s._id || s.id,
            day: s.day,
            time: s.time || `${s.startTime || '09:00 AM'} - ${s.endTime || '10:00 AM'}`,
            stage: s.stage,
            format: s.format || 'Keynote',
            track: s.track,
            title: s.title,
            speaker: typeof s.speaker === 'object' ? s.speaker.name : s.speaker,
            role: typeof s.speaker === 'object' ? s.speaker.role : s.role || 'Summit Speaker',
            company: typeof s.speaker === 'object' ? s.speaker.company : s.company || '',
            bio: s.bio || 'Distinguished Summit Speaker.',
            description: s.description || '',
            capacity: `${s.capacity || 500} Seats`,
            tags: s.tags || [s.track],
            happeningNow: Boolean(s.happeningNow),
            registeredAttendees: Array.isArray(s.registeredAttendees) ? s.registeredAttendees : [],
          }));
          setSessions(normalized);

          const validIds = new Set(normalized.map((item) => item.id));
          const userEmailLower = (user?.email || '').toLowerCase();
          const serverMineIds = userEmailLower
            ? normalized
                .filter((item) =>
                  item.registeredAttendees.some((e) => String(e).toLowerCase() === userEmailLower)
                )
                .map((item) => item.id)
            : [];

          setBookmarkedIds((prev) => {
            const validLocal = prev.filter((id) => validIds.has(id));
            return Array.from(new Set([...validLocal, ...serverMineIds]));
          });
        }
      } catch {
      } finally {
        if (isMounted) setDataLoaded(true);
      }
    };

    void fetchSchedules();
    const unsubscribe = onScheduleChanged(() => {
      void fetchSchedules();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('eventsphere_bookmarks', JSON.stringify(bookmarkedIds));
    } catch {}
  }, [bookmarkedIds]);

  const toggleBookmark = async (id, title) => {
    if (pendingBookmarksRef.current.has(id)) return;
    pendingBookmarksRef.current.add(id);

    try {
      if (bookmarkedIds.includes(id)) {
        if (authenticated) {
          const res = await api.schedules.unregisterAttendee(id);
          if (res?.success === false) {
            showToast(res.message || 'Could not remove registration.');
            return;
          }
        }
        setBookmarkedIds((prev) => prev.filter((item) => item !== id));
        showToast('Removed from your synchronized personal agenda.');
      } else {
        if (!authenticated) {
          showToast('Please sign in to register and sync sessions to your account.');
          navigate('/login', { state: { from: '/schedule' } });
          return;
        }
        const res = await api.schedules.registerAttendee(id, user?.email);
        if (!res || res.success === false) {
          showToast(res?.message || 'Could not register for session.');
          return;
        }
        setBookmarkedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        showToast(`Bookmarked "${title}"! Registered & synced to Digital Passport.`);
      }
    } catch {
      showToast('Unable to reach server to update session registration.');
    } finally {
      pendingBookmarksRef.current.delete(id);
    }
  };

  const exportCalendarICS = () => {
    const bookmarkedSessions = sessions.filter((s) => bookmarkedIds.includes(s.id));
    if (bookmarkedSessions.length === 0) {
      showToast('Please bookmark at least one session to export your calendar.');
      return;
    }

    const escapeIcs = (str) =>
      String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\r?\n/g, '\\n');

    const resolveIcsDate = (dayText = '') => {
      if (dayText.includes('Oct 15') || dayText.includes('Day 2')) return '20261015';
      if (dayText.includes('Oct 16') || dayText.includes('Day 3')) return '20261016';
      return '20261014';
    };

    const parseIcsTime = (part = '', fallback = '090000') => {
      const match = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(part);
      if (!match) return fallback;
      let hour = parseInt(match[1], 10);
      const mins = match[2];
      const meridiem = match[3].toUpperCase();
      if (meridiem === 'PM' && hour < 12) hour += 12;
      if (meridiem === 'AM' && hour === 12) hour = 0;
      return `${String(hour).padStart(2, '0')}${mins}00`;
    };

    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventSphere Management OS//Conference Agenda//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    bookmarkedSessions.forEach((s) => {
      const yyyymmdd = resolveIcsDate(s.day);
      const [startPart = '', endPart = ''] = String(s.time || '').split('-');
      const dtStart = `${yyyymmdd}T${parseIcsTime(startPart, '090000')}`;
      const dtEnd = `${yyyymmdd}T${parseIcsTime(endPart, '103000')}`;
      icsContent.push(
        'BEGIN:VEVENT',
        `UID:${s.id}@eventsphere.io`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=America/Los_Angeles:${dtStart}`,
        `DTEND;TZID=America/Los_Angeles:${dtEnd}`,
        `SUMMARY:${escapeIcs(s.title)}`,
        `DESCRIPTION:${escapeIcs(`${s.description} - Speaker: ${s.speaker}${s.company ? ` (${s.company})` : ''}`)}`,
        `LOCATION:${escapeIcs(`${s.stage} - Moscone Center`)}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });

    icsContent.push('END:VCALENDAR');
    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eventsphere-conference-agenda-${bookmarkedSessions.length}-sessions.ics`;
    a.click();
    setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    showToast('Downloaded .ICS Calendar File! Compatible with Google & Apple Calendar.');
  };

  const trackOptions = [
    'All Tracks',
    ...new Set([
      ...TRACKS.slice(1),
      ...sessions.map((s) => s.track).filter(Boolean),
    ]),
  ];

  const filteredSessions = sessions.filter((s) => {
    const matchesDay = selectedDay === 'All Days' || s.day === selectedDay;
    const matchesTrack = selectedTrack === 'All Tracks' || s.track === selectedTrack;
    const matchesFormat = selectedFormat === 'All Formats' || s.format === selectedFormat;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.speaker.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.stage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMyAgenda = !onlyMyAgenda || bookmarkedIds.includes(s.id);

    return matchesDay && matchesTrack && matchesFormat && matchesSearch && matchesMyAgenda;
  });

  if (showSkeleton) {
    return <DirectoryPageSkeleton statCount={0} filterRows={2} cardCount={6} />;
  }

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faClock} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
              Conference Agenda
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Schedule &{' '}
            <span className="text-brand-deep">
              Keynotes
            </span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans">
            Filter sessions across stages, save keynotes, and export to calendar.
          </p>
        </div>

        {/* 1. Compact Stage Chips Bar */}
        <div className="mb-6 p-3.5 rounded-2xl bg-sidebar/90 border border-subtle/70 shadow-lg backdrop-blur-md flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs font-sans font-semibold text-ink-primary px-1">
            Stages:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {STAGES.map((st, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-app border border-subtle text-xs font-sans text-ink-primary"
              >
                <span className="font-semibold">{st.name}</span>
                <span className="text-[11px] font-mono text-brand-deep">{st.capacity.split(' ')[0]}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 2. Filter and Search Controls */}
        <div className="space-y-4 mb-8">
          {/* Day Switcher + My Agenda + Export ICS Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-sidebar/90 border border-subtle/70 p-3 rounded-2xl backdrop-blur-md">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {DAYS.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer whitespace-nowrap ${
                    selectedDay === d
                      ? 'bg-brand text-on-brand shadow-sm font-semibold'
                      : 'bg-surface text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setOnlyMyAgenda(!onlyMyAgenda)}
                className={`px-3.5 py-2 rounded-xl text-xs font-sans font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  onlyMyAgenda
                    ? 'bg-status-available text-on-status shadow-sm'
                    : 'bg-surface text-ink-secondary hover:text-ink-primary border border-subtle'
                }`}
              >
                <FontAwesomeIcon icon={faBookmark} />
                <span>Saved (<span className="font-mono">{bookmarkedIds.length}</span>)</span>
              </button>

              <button
                type="button"
                onClick={exportCalendarICS}
                className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-ink-primary transition-all flex items-center gap-1.5 cursor-pointer"
                title="Export bookmarked sessions to Google / Apple Calendar"
              >
                <FontAwesomeIcon icon={faCalendarPlus} className="text-bronze-ink" />
                <span className="hidden sm:inline">Export .ICS</span>
              </button>
            </div>
          </div>

          {/* Search + Track Filter + Format Filter Row */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type="text"
                placeholder="Search title, speaker, or stage..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-app border border-subtle text-sm text-ink-primary placeholder-ink-secondary/70 focus:outline-none focus:border-brand font-sans"
              />
            </div>

            {/* Track Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto no-scrollbar">
              {trackOptions.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTrack(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all whitespace-nowrap cursor-pointer ${
                    selectedTrack === t
                      ? 'bg-surface-hover text-ink-primary border border-brand font-semibold'
                      : 'bg-sidebar text-ink-secondary hover:text-ink-primary border border-subtle/50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Format Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto no-scrollbar">
              {FORMATS.map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFormat(f)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-sans font-medium transition-all whitespace-nowrap cursor-pointer ${
                    selectedFormat === f
                      ? 'bg-brand text-on-brand font-semibold'
                      : 'bg-app text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Sessions List (Minimal Title Card -> Click Opens Animated Modal) */}
        <div className="perf-card-grid grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-16">
          {filteredSessions.map((session) => {
            const isBookmarked = bookmarkedIds.includes(session.id);

            return (
              <EntityModalCard
                key={session.id}
                title={session.title}
                indicatorClassName={isBookmarked ? 'bg-status-available' : 'bg-brand'}
                cardClassName="bg-sidebar/90 hover:border-brand/60 p-4 shadow-md"
                modalClassName="md:max-w-xl"
                renderContent={() => (
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="text-xs font-sans px-2.5 py-0.5 rounded bg-brand/20 text-brand-deep font-semibold border border-brand/30">
                        {session.format}
                      </span>
                      <span className="text-xs font-sans px-2.5 py-0.5 rounded bg-app text-ink-secondary border border-subtle">
                        {session.track}
                      </span>
                      <span className="text-xs font-mono text-brand-deep ml-auto">
                        {session.capacity.split('•')[0].trim()}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold font-display text-ink-primary mb-2 leading-snug">
                      {session.title}
                    </h3>
                    <p className="text-sm text-ink-secondary font-sans leading-relaxed mb-5">
                      {session.description}
                    </p>

                    <div className="space-y-2 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary mb-5">
                      <div className="flex justify-between">
                        <span>Schedule</span>
                        <span className="font-mono text-brand-deep font-semibold">
                          {session.day} • {session.time}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Stage</span>
                        <span className="text-bronze-ink font-medium">{session.stage}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-app border border-subtle">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-brand text-on-brand flex items-center justify-center text-sm font-bold font-display shrink-0">
                          {session.speaker.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-bold font-display text-ink-primary">{session.speaker}</div>
                          <div className="text-xs font-sans text-brand-deep">
                            {session.role} • {session.company}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs font-sans text-ink-secondary leading-relaxed">
                        {session.bio || session.description}
                      </p>
                    </div>
                  </div>
                )}
                renderFooter={(close) => (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        toggleBookmark(session.id, session.title);
                      }}
                      className={`px-4 py-2 rounded-xl font-sans text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        isBookmarked
                          ? 'bg-status-available text-on-status'
                          : 'bg-brand hover:bg-brand-hover text-on-brand'
                      }`}
                    >
                      <FontAwesomeIcon icon={faBookmark} />
                      <span>{isBookmarked ? 'Saved to Agenda' : 'Save Session'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={close}
                      className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium cursor-pointer"
                    >
                      Close
                    </button>
                  </>
                )}
              />
            );
          })}

          {filteredSessions.length === 0 && (
            <div className="col-span-full py-20 text-center flex flex-col items-center rounded-2xl bg-sidebar border border-subtle/50">
              <FontAwesomeIcon icon={faFilter} className="w-10 h-10 text-subtle mb-4" />
              <h3 className="text-lg font-bold text-ink-primary">No matching sessions</h3>
              <p className="text-sm text-ink-secondary mt-1 font-sans">
                Try another track, format, or search query.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
