import React, { useState, useEffect } from 'react';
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
} from '@fortawesome/free-solid-svg-icons';

const SESSIONS_DATA = [
  {
    id: 'sess-01',
    day: 'Day 1 (Oct 14)',
    time: '09:00 AM - 10:30 AM',
    stage: 'Grand Arena Stage (Hall A)',
    track: 'Keynote',
    title: 'Opening Keynote: The Physical Embodiment of Foundation Models in Heavy Industry',
    speaker: 'Dr. Elena Vance',
    role: 'Managing Partner, DeepTech Ventures',
    company: 'Former Robotics Principal at MIT',
    description:
      'How vision-language-action (VLA) architectures are shifting from simulated environments to autonomous warehouse operations with zero human intervention.',
    capacity: '2,400 Seats • Full Rig Broadcast',
    tags: ['Robotics', 'Foundation Models', 'Keynote'],
  },
  {
    id: 'sess-02',
    day: 'Day 1 (Oct 14)',
    time: '11:00 AM - 12:15 PM',
    stage: 'Stage 2: Neural Compute Hub',
    track: 'AI Infrastructure',
    title: 'Cluster Interconnects: Overcoming Memory Walls in Multi-Tier AI Scaling',
    speaker: 'Marcus Sterling',
    role: 'VP Silicon Infrastructure, NVIDIA Robotics',
    company: 'NVIDIA Labs',
    description:
      'Architecting optical interconnects and ultra-low latency InfiniBand fabrics to support 50,000+ node distributed transformer training runs.',
    capacity: '800 Seats',
    tags: ['Silicon', 'InfiniBand', 'Inference'],
  },
  {
    id: 'sess-03',
    day: 'Day 1 (Oct 14)',
    time: '01:30 PM - 02:45 PM',
    stage: 'Stage 3: Autonomous Robotics',
    track: 'Robotics',
    title: 'Bipedal Locomotion on Unstructured Terrain: Sim-to-Real Deployment',
    speaker: 'Aria Chen',
    role: 'Distinguished Research Scientist',
    company: 'Google DeepMind',
    description:
      'Techniques for closing the reality gap using massive randomized physics simulations and real-time sensor fusion on quadruped and humanoid limbs.',
    capacity: '950 Seats',
    tags: ['Robotics', 'Sim-to-Real', 'Reinforcement Learning'],
  },
  {
    id: 'sess-04',
    day: 'Day 2 (Oct 15)',
    time: '10:00 AM - 11:30 AM',
    stage: 'Grand Arena Stage (Hall A)',
    track: 'Keynote',
    title: 'Sovereign AI Infrastructure: The Next Decade of National Computing Grids',
    speaker: 'Dr. Julian Ross',
    role: 'Chief Scientist, Frontier Intelligence',
    company: 'Frontier AI Institute',
    description:
      'How nation-states and global enterprises are constructing independent data enclaves and clean-energy compute campuses.',
    capacity: '2,400 Seats',
    tags: ['Sovereign AI', 'Energy', 'Policy'],
  },
  {
    id: 'sess-05',
    day: 'Day 2 (Oct 15)',
    time: '01:00 PM - 02:30 PM',
    stage: 'Stage 4: Executive B2B Suite',
    track: 'Executive & B2B',
    title: 'Scaling Trade Show ROI: Digital Lead Capture & Mutex Floor Plan Operations',
    speaker: 'Sarah Jenkins',
    role: 'Chief Operating Officer, EventSphere Management',
    company: 'EventSphere OS',
    description:
      'Best practices in eliminating double-booking friction, accelerating exhibitor lead cycle times, and integrating dynamic turnstile security.',
    capacity: '400 Executive Seats',
    tags: ['Expo Operations', 'Lead Gen', 'Event Tech'],
  },
  {
    id: 'sess-06',
    day: 'Day 3 (Oct 16)',
    time: '11:00 AM - 12:30 PM',
    stage: 'Grand Arena Stage (Hall A)',
    track: 'Keynote',
    title: 'Expo Awards Ceremony & 2027 International Pavilion Reveal',
    speaker: 'Organizing Committee Panel',
    role: 'Host Organizers',
    company: 'World Expo Federation',
    description:
      'Honoring standout breakthrough robotics, innovative startup pavilions, and unveiling the 2027 global host cities.',
    capacity: '2,400 Seats',
    tags: ['Awards', 'Global Expo', 'Closing'],
  },
];

const DAYS = ['All Days', 'Day 1 (Oct 14)', 'Day 2 (Oct 15)', 'Day 3 (Oct 16)'];
const TRACKS = ['All Tracks', 'Keynote', 'AI Infrastructure', 'Robotics', 'Executive & B2B'];

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState('All Days');
  const [selectedTrack, setSelectedTrack] = useState('All Tracks');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('eventsphere_bookmarks');
      return saved ? JSON.parse(saved) : ['sess-01', 'sess-03'];
    } catch {
      return ['sess-01', 'sess-03'];
    }
  });
  const [onlyMyAgenda, setOnlyMyAgenda] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('eventsphere_bookmarks', JSON.stringify(bookmarkedIds));
    } catch {}
  }, [bookmarkedIds]);

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredSessions = SESSIONS_DATA.filter((s) => {
    const matchesDay = selectedDay === 'All Days' || s.day === selectedDay;
    const matchesTrack = selectedTrack === 'All Tracks' || s.track === selectedTrack;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.speaker.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.stage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMyAgenda = !onlyMyAgenda || bookmarkedIds.includes(s.id);

    return matchesDay && matchesTrack && matchesSearch && matchesMyAgenda;
  });

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428] border border-[#30343a] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faClock} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Synchronized Multi-Track Conference Engine • Live Agenda
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight">
            Conference Agenda &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Speaker Timetable
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
            6 synchronized stages, real-time room capacity updates, and personal agenda synchronization with instant turnstile check-in privileges.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="space-y-4 mb-8">
          {/* Day Switcher + My Agenda Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1a1c20]/90 border border-[#30343a]/70 p-3 rounded-2xl backdrop-blur-md">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {DAYS.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                    selectedDay === d
                      ? 'bg-[#c86142] text-white shadow-md shadow-[#c86142]/30 font-bold'
                      : 'bg-[#222428] text-[#a19d95] hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <button
              onClick={() => setOnlyMyAgenda(!onlyMyAgenda)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer ${
                onlyMyAgenda
                  ? 'bg-[#16a34a] text-white shadow-lg shadow-[#16a34a]/30'
                  : 'bg-[#222428] text-[#a19d95] hover:text-white border border-[#30343a]'
              }`}
            >
              <FontAwesomeIcon icon={faBookmark} />
              <span>My Saved Agenda ({bookmarkedIds.length})</span>
            </button>
          </div>

          {/* Search + Track Filter Row */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-96">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="text"
                placeholder="Search session title, speaker, or stage..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-[#f4f1eb] placeholder-[#a19d95]/70 focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar">
              {TRACKS.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTrack(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap cursor-pointer ${
                    selectedTrack === t
                      ? 'bg-[#2b2e34] text-white border border-[#c86142] font-semibold'
                      : 'bg-[#181a1e] text-[#a19d95] hover:text-white border border-[#30343a]/50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {filteredSessions.map((session) => {
            const isBookmarked = bookmarkedIds.includes(session.id);

            return (
              <div
                key={session.id}
                className="rounded-2xl bg-[#181a1e]/90 border border-[#30343a]/70 hover:border-[#c86142]/60 p-6 shadow-xl transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Left: Time & Stage badge */}
                <div className="w-full md:w-56 shrink-0">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#c86142] mb-1">
                    <FontAwesomeIcon icon={faClock} />
                    <span>{session.time}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#a19d95] block mb-2">{session.day}</span>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#222428] text-[10px] font-mono text-[#0ea5e9] border border-white/[0.08]">
                    <FontAwesomeIcon icon={faLocationDot} />
                    <span>{session.stage}</span>
                  </div>
                </div>

                {/* Middle: Title, Description & Speaker */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2b2e34] text-[#a19d95]">
                      {session.track}
                    </span>
                    <span className="text-[10px] font-mono text-[#16a34a]">{session.capacity}</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold font-display text-white mb-2 leading-snug">
                    {session.title}
                  </h3>

                  <p className="text-xs text-[#a19d95] leading-relaxed mb-4">{session.description}</p>

                  {/* Speaker pill */}
                  <button
                    onClick={() => setActiveSpeaker(session)}
                    className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-white/[0.08] text-xs font-mono text-white transition-colors cursor-pointer"
                  >
                    <div className="w-5 h-5 rounded-full bg-[#c86142] text-[10px] flex items-center justify-center font-bold">
                      {session.speaker.charAt(0)}
                    </div>
                    <span>{session.speaker}</span>
                    <span className="text-[#a19d95] text-[11px]">({session.company})</span>
                  </button>
                </div>

                {/* Right: Bookmark Action */}
                <div className="w-full md:w-auto flex md:flex-col items-center justify-end gap-2">
                  <button
                    onClick={() => toggleBookmark(session.id)}
                    className={`w-full md:w-auto px-4 py-2.5 rounded-xl font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-[#16a34a] text-white shadow-md shadow-[#16a34a]/25'
                        : 'bg-[#222428] hover:bg-[#2c2f35] text-[#a19d95] hover:text-white border border-[#30343a]'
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
            <div className="py-20 text-center flex flex-col items-center rounded-2xl bg-[#181a1e] border border-[#30343a]/50">
              <FontAwesomeIcon icon={faFilter} className="w-10 h-10 text-[#30343a] mb-4" />
              <h3 className="text-lg font-bold text-[#f4f1eb]">No sessions match your filter</h3>
              <p className="text-xs text-[#a19d95] mt-1 font-mono">
                Try switching the track filter or clearing your search term.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Speaker Details Modal */}
      {activeSpeaker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl bg-[#1c1e22] border border-[#30343a] p-6 shadow-2xl">
            <button
              onClick={() => setActiveSpeaker(null)}
              className="absolute top-4 right-4 text-[#a19d95] hover:text-white cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            <div className="text-center mb-4">
              <div className="w-16 h-16 rounded-full mx-auto bg-gradient-to-tr from-[#c86142] to-[#f59e0b] p-0.5 mb-3">
                <div className="w-full h-full rounded-full bg-[#181a1e] flex items-center justify-center text-xl font-bold font-display text-white">
                  {activeSpeaker.speaker.charAt(0)}
                </div>
              </div>
              <h3 className="text-xl font-bold font-display text-white">{activeSpeaker.speaker}</h3>
              <p className="text-xs text-[#c86142] font-mono mt-0.5">{activeSpeaker.role}</p>
              <p className="text-[11px] text-[#a19d95] font-mono">{activeSpeaker.company}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#141517] border border-[#30343a] text-xs font-mono text-[#a19d95] space-y-2 mb-6">
              <div>
                <strong className="text-white">Session:</strong> {activeSpeaker.title}
              </div>
              <div>
                <strong className="text-white">Stage:</strong> {activeSpeaker.stage}
              </div>
              <div>
                <strong className="text-white">Time:</strong> {activeSpeaker.time}
              </div>
            </div>

            <button
              onClick={() => setActiveSpeaker(null)}
              className="w-full py-2.5 rounded-xl bg-[#c86142] text-white font-semibold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
