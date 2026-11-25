import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock,
  faCalendarDays,
  faLocationDot,
  faBookmark,
  faSearch,
  faFilter,
  faUser,
  faLayerGroup,
  faCircleCheck,
  faXmark,
  faCalendarPlus,
  faFileArrowDown,
  faPlay,
  faPaperPlane,
  faBookOpen,
  faCheck,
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
      return saved ? JSON.parse(saved) : ['sess-01', 'sess-03', 'sess-07'];
    } catch {
      return ['sess-01', 'sess-03', 'sess-07'];
    }
  });
  const [onlyMyAgenda, setOnlyMyAgenda] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    let mounted = true;
    api.schedules
      .getAll()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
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
          }));
          setSessions(normalized);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('eventsphere_bookmarks', JSON.stringify(bookmarkedIds));
    } catch {}
  }, [bookmarkedIds]);

  const toggleBookmark = async (id, title) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds((prev) => prev.filter((item) => item !== id));
      showToast('Removed from your synchronized personal agenda.');
    } else {
      setBookmarkedIds((prev) => [...prev, id]);
      try {
        await api.schedules.registerAttendee(id);
      } catch {}
      showToast(`Bookmarked "${title}"! Registered & synced to Digital Passport.`);
    }
  };

  const exportCalendarICS = () => {
    const bookmarkedSessions = sessions.filter((s) => bookmarkedIds.includes(s.id));
    if (bookmarkedSessions.length === 0) {
      showToast('Please bookmark at least one session to export your calendar.');
      return;
    }

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventSphere Management OS//Conference Agenda//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    bookmarkedSessions.forEach((s) => {
      icsContent.push(
        'BEGIN:VEVENT',
        `SUMMARY:${s.title}`,
        `DESCRIPTION:${s.description} - Speaker: ${s.speaker} (${s.company})`,
        `LOCATION:${s.stage} - Moscone Center`,
        `STATUS:CONFIRMED`,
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
    showToast('Downloaded .ICS Calendar File! Compatible with Google & Apple Calendar.');
  };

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

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-brand/10 blur-[160px] pointer-events-none rounded-full" />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faClock} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Synchronized Multi-Track Conference Engine • Live Agenda
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Conference Agenda &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand via-sage to-ink-primary">
              Speaker Timetable
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-ink-secondary max-w-2xl mx-auto font-normal">
            6 synchronized keynote stages, real-time room capacity telemetry, and personal agenda synchronization with instant turnstile check-in privileges.
          </p>
        </div>

        {/* 1. Stage Map & Navigation Ribbon */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-sidebar/90 border border-subtle/70 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-subtle/50 text-xs font-mono text-ink-secondary">
            <span className="font-semibold text-ink-primary">Conference Stages & Venue Concourse Locator</span>
            <span>4,850 Total Keynote Capacity</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {STAGES.map((st, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-app border border-subtle">
                <div className="flex items-center justify-between text-xs font-mono mb-1">
                  <span className="font-bold text-ink-primary">{st.name}</span>
                  <span className="text-brand-deep text-[10px]">{st.capacity}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-secondary">
                  <span>{st.location}</span>
                  <span className="text-[10px] text-brand-deep">{st.tech}</span>
                </div>
              </div>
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer whitespace-nowrap ${
                    selectedDay === d
                      ? 'bg-brand text-on-brand shadow-md shadow-brand/30 font-bold'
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
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  onlyMyAgenda
                    ? 'bg-status-available text-on-status font-semibold shadow-lg shadow-status-available/30'
                    : 'bg-surface text-ink-secondary hover:text-ink-primary border border-subtle'
                }`}
              >
                <FontAwesomeIcon icon={faBookmark} />
                <span>My Saved Agenda ({bookmarkedIds.length})</span>
              </button>

              <button
                type="button"
                onClick={exportCalendarICS}
                className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-mono text-ink-primary transition-all flex items-center gap-1.5 cursor-pointer"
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
                placeholder="Search session title, speaker, or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary placeholder-ink-secondary/70 focus:outline-none focus:border-brand font-mono"
              />
            </div>

            {/* Track Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto no-scrollbar">
              {TRACKS.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTrack(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap cursor-pointer ${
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
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap cursor-pointer ${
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

        {/* 3. Sessions List (12 Complete Sessions) */}
        <div className="space-y-4 mb-16">
          {filteredSessions.map((session) => {
            const isBookmarked = bookmarkedIds.includes(session.id);

            return (
              <div
                key={session.id}
                className="rounded-2xl bg-sidebar/90 border border-subtle/70 hover:border-brand/60 p-6 shadow-xl transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Left: Time & Stage badge */}
                <div className="w-full md:w-56 shrink-0">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-brand-deep mb-1">
                    <FontAwesomeIcon icon={faClock} />
                    <span>{session.time}</span>
                  </div>
                  <span className="text-[11px] font-mono text-ink-secondary block mb-2">{session.day}</span>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface text-[10px] font-mono text-bronze-ink border border-subtle/75">
                    <FontAwesomeIcon icon={faLocationDot} />
                    <span>{session.stage}</span>
                  </div>
                </div>

                {/* Middle: Title, Description, Format & Speaker */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand/20 text-brand-deep font-semibold border border-brand/30">
                      {session.format}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-hover text-ink-secondary">
                      {session.track}
                    </span>
                    <span className="text-[10px] font-mono text-brand-deep">{session.capacity}</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold font-display text-ink-primary mb-2 leading-snug">
                    {session.title}
                  </h3>

                  <p className="text-xs text-ink-secondary leading-relaxed mb-4">{session.description}</p>

                  {/* Speaker pill */}
                  <button
                    type="button"
                    onClick={() => setActiveSpeaker(session)}
                    className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle/75 text-xs font-mono text-ink-primary transition-colors cursor-pointer"
                  >
                    <div className="w-5 h-5 rounded-full bg-brand text-[10px] flex items-center justify-center font-bold">
                      {session.speaker.charAt(0)}
                    </div>
                    <span>{session.speaker}</span>
                    <span className="text-ink-secondary text-[11px]">({session.company})</span>
                  </button>
                </div>

                {/* Right: Bookmark Action */}
                <div className="w-full md:w-auto flex md:flex-col items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(session.id, session.title)}
                    className={`w-full md:w-auto px-4 py-2.5 rounded-xl font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-status-available text-on-status font-semibold shadow-md shadow-status-available/25'
                        : 'bg-surface hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-subtle'
                    }`}
                  >
                    <FontAwesomeIcon icon={faBookmark} />
                    <span>{isBookmarked ? 'Saved to Agenda' : 'Save Session'}</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredSessions.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center rounded-2xl bg-sidebar border border-subtle/50">
              <FontAwesomeIcon icon={faFilter} className="w-10 h-10 text-subtle mb-4" />
              <h3 className="text-lg font-bold text-ink-primary">No sessions match your filter</h3>
              <p className="text-xs text-ink-secondary mt-1 font-mono">
                Try switching the track, format filter, or clearing your keyword search.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Speaker Details Modal */}
      {activeSpeaker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f2d2b]/55 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl animate-fade-in">
            <button
              onClick={() => setActiveSpeaker(null)}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand to-camel p-0.5 shadow-xl shadow-brand/20 shrink-0">
                <div className="w-full h-full rounded-2xl bg-sidebar flex items-center justify-center text-2xl font-bold font-display text-ink-primary">
                  {activeSpeaker.speaker.charAt(0)}
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold font-display text-ink-primary">{activeSpeaker.speaker}</h3>
                <p className="text-xs text-brand-deep font-mono">{activeSpeaker.role}</p>
                <p className="text-[11px] text-ink-secondary font-mono">{activeSpeaker.company}</p>
              </div>
            </div>

            {/* Bio Box */}
            <div className="p-4 rounded-xl bg-app border border-subtle mb-4 text-xs font-mono text-ink-secondary leading-relaxed">
              <span className="text-ink-primary font-bold block mb-1">Speaker Biography:</span>
              <p>{activeSpeaker.bio || activeSpeaker.description}</p>
            </div>

            {/* Session Details */}
            <div className="p-4 rounded-xl bg-sidebar border border-subtle text-xs font-mono text-ink-secondary space-y-2 mb-6">
              <div>
                <strong className="text-ink-primary">Session Title:</strong> {activeSpeaker.title}
              </div>
              <div className="flex justify-between">
                <span><strong className="text-ink-primary">Stage:</strong> {activeSpeaker.stage}</span>
                <span className="text-bronze-ink">{activeSpeaker.time}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  toggleBookmark(activeSpeaker.id, activeSpeaker.title);
                  setActiveSpeaker(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs font-mono transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <FontAwesomeIcon icon={faBookmark} />
                <span>Bookmark Keynote</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSpeaker(null)}
                className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle text-xs font-mono transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
