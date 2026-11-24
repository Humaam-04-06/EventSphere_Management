import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStore,
  faLayerGroup,
  faSearch,
  faFilter,
  faCalendarCheck,
  faArrowRight,
  faCircleCheck,
  faBolt,
  faXmark,
  faHandshake,
} from '@fortawesome/free-solid-svg-icons';

const EXHIBITORS_DATA = [
  {
    id: 'ex-01',
    name: 'Unitree Robotics Inc.',
    category: 'Humanoid & Quadruped Robotics',
    booth: 'Hall A • Booth A-03 (Grand Island)',
    floorPlanId: 'A-03',
    city: 'Hangzhou & San Jose, CA',
    description:
      'Pioneering mass-market bipedal humanoids (H1 & G1) and quadruped robotic platforms for industrial inspection, logistics, and emergency response.',
    products: ['Unitree H1 Humanoid v2', 'Go2 Industrial Quadruped', 'B2 Heavy Payload Carrier'],
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: '#c86142',
  },
  {
    id: 'ex-02',
    name: 'Figure AI Corporation',
    category: 'Autonomous AI Workers',
    booth: 'Hall A • Booth A-07 (Centerpiece Rig)',
    floorPlanId: 'A-07',
    city: 'Sunnyvale, CA',
    description:
      'Autonomous humanoid workforce designed for initial commercial deployment in manufacturing, warehousing, and logistics assembly plants.',
    products: ['Figure 02 Production Model', 'Helix Neural Manipulation Engine', 'Fleet Telemetry Hub'],
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: '#0ea5e9',
  },
  {
    id: 'ex-03',
    name: 'NVIDIA Robotics & Omniverse Labs',
    category: 'Silicon & Spatial Computing',
    booth: 'Hall A • Booth A-14 (Island Pavilion)',
    floorPlanId: 'A-14',
    city: 'Santa Clara, CA',
    description:
      'Hardware acceleration platforms for physical AI, Isaac Sim synthetic data pipelines, and Jetson Thor edge computing modules.',
    products: ['Jetson Thor Edge Modules', 'Isaac Lab Reinforcement Learning', 'Project GR00T Foundation Models'],
    leadStatus: 'VIP Meeting Suite Active',
    accent: '#16a34a',
  },
  {
    id: 'ex-04',
    name: 'Boston Dynamics',
    category: 'Mobile Manipulation Systems',
    booth: 'Hall A • Booth A-22 (Island Pavilion)',
    floorPlanId: 'A-22',
    city: 'Waltham, MA',
    description:
      'All-electric Atlas humanoid and Spot fleet automation delivering real-world industrial autonomy in automotive manufacturing plants.',
    products: ['Electric Atlas Prototype', 'Spot Enterprise Robot', 'Orbit Fleet Manager'],
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: '#f59e0b',
  },
  {
    id: 'ex-05',
    name: 'Agility Robotics',
    category: 'Warehouse Bipedal Systems',
    booth: 'Hall A • Booth A-31 (Standard Inline)',
    floorPlanId: 'A-31',
    city: 'Corvallis, OR',
    description:
      'Digit humanoid logistics robots operating in active distribution centers, moving totes from shelf to autonomous mobile robots (AMRs).',
    products: ['Digit v4 Commercial Unit', 'Agility Arc Cloud Fleet Director'],
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: '#c86142',
  },
  {
    id: 'ex-06',
    name: 'Sanctuary Cognitive Systems',
    category: 'General Purpose Tele-Humanoids',
    booth: 'Hall A • Booth A-44 (Corner Pavilion)',
    floorPlanId: 'A-44',
    city: 'Vancouver, Canada',
    description:
      'Phoenix humanoid robot equipped with carbon-fiber dexterous hands with 20 degrees of freedom, piloted via telepresence and imitation learning.',
    products: ['Phoenix Gen 7 Humanoid', 'Carbon Robotic Hands', 'Imitation AI Pipeline'],
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: '#0ea5e9',
  },
];

const CATEGORIES = ['All Categories', 'Humanoid & Quadruped Robotics', 'Autonomous AI Workers', 'Silicon & Spatial Computing', 'Warehouse Bipedal Systems'];

export default function ExhibitorsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMeetingExhibitor, setActiveMeetingExhibitor] = useState(null);
  const [meetingBooked, setMeetingBooked] = useState(false);

  const filteredExhibitors = EXHIBITORS_DATA.filter((ex) => {
    const matchesCat = selectedCategory === 'All Categories' || ex.category === selectedCategory;
    const matchesSearch =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.booth.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.products.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const handleBookMeeting = () => {
    setMeetingBooked(true);
    setTimeout(() => {
      setActiveMeetingExhibitor(null);
      setMeetingBooked(false);
    }, 2200);
  };

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428] border border-[#30343a] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faStore} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Exhibitor Directory & B2B Matchmaking Hub
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight">
            Exhibitor Marketplace &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Trade Directory
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
            Directly connect with 340+ verified manufacturers, roboticists, and silicon partners. Book high-priority B2B meetings and locate booths on the 2D floor plan.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#1a1c20]/90 border border-[#30343a]/70 p-4 rounded-2xl mb-8 shadow-xl backdrop-blur-md">
          <div className="relative w-full md:w-96">
            <FontAwesomeIcon icon={faSearch} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by company, product, or booth..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white placeholder-[#a19d95]/70 focus:outline-none focus:border-[#c86142] font-mono"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#c86142] text-white font-bold shadow-md shadow-[#c86142]/30'
                    : 'bg-[#222428] text-[#a19d95] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Exhibitors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredExhibitors.map((ex) => (
            <div
              key={ex.id}
              className="rounded-2xl bg-[#181a1e]/90 border border-[#30343a]/70 hover:border-[#c86142]/60 p-6 shadow-xl flex flex-col justify-between transition-all duration-200"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#222428] border border-white/[0.08] flex items-center justify-center font-bold font-display text-lg text-white">
                      {ex.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-display text-white">{ex.name}</h3>
                      <span className="text-[11px] font-mono text-[#c86142] block">{ex.city}</span>
                    </div>
                  </div>
                </div>

                <div className="inline-block px-2.5 py-1 rounded-md bg-[#222428] text-[10px] font-mono text-[#0ea5e9] border border-white/[0.08] mb-3">
                  {ex.booth}
                </div>

                <p className="text-xs text-[#a19d95] leading-relaxed mb-4 font-normal">
                  {ex.description}
                </p>

                {/* Products */}
                <div className="space-y-1.5 mb-6">
                  <span className="text-[10px] font-mono text-[#a19d95] uppercase tracking-wider block">Featured Rigs:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {ex.products.map((prod, idx) => (
                      <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#141517] text-[#f4f1eb] border border-white/[0.05]">
                        {prod}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#30343a]/50 flex items-center justify-between gap-3">
                <Link
                  to="/floor-plan"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#a19d95] hover:text-[#c86142]"
                >
                  <FontAwesomeIcon icon={faLayerGroup} className="text-[#c86142]" />
                  <span>Locate Booth</span>
                </Link>

                <button
                  onClick={() => setActiveMeetingExhibitor(ex)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#222428] hover:bg-[#c86142] text-white font-semibold text-xs font-mono transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <FontAwesomeIcon icon={faHandshake} />
                  <span>Book B2B Meeting</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Meeting Request Modal */}
      {activeMeetingExhibitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#1c1e22] border border-[#30343a] p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setActiveMeetingExhibitor(null)}
              className="absolute top-5 right-5 text-[#a19d95] hover:text-white cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {meetingBooked ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-[#16a34a]/20 border border-[#16a34a] flex items-center justify-center text-[#16a34a] mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-white">Meeting Scheduled!</h3>
                <p className="text-xs text-[#a19d95] mt-2 font-mono">
                  Your executive briefing with {activeMeetingExhibitor.name} at {activeMeetingExhibitor.booth} has been confirmed on the calendar.
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold font-display text-white mb-1">
                  Book B2B Meeting with {activeMeetingExhibitor.name}
                </h3>
                <p className="text-xs text-[#a19d95] mb-6 font-mono">
                  {activeMeetingExhibitor.booth}
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Your Full Name & Title</label>
                    <input
                      type="text"
                      defaultValue="Dr. Elena Vance • Principal Tech Lead"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Preferred Time Slot</label>
                    <select className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]">
                      <option>Day 1: 02:00 PM - 02:30 PM (Private Hospitality Suite)</option>
                      <option>Day 1: 04:00 PM - 04:30 PM (Booth Rig Area)</option>
                      <option>Day 2: 11:30 AM - 12:00 PM (Executive Lounge)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Brief Agenda / Discussion Topic</label>
                    <textarea
                      rows="3"
                      defaultValue="Discussing fleet procurement of humanoid bipedal units for automated warehouse pilots."
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#30343a]/50">
                  <button
                    onClick={() => setActiveMeetingExhibitor(null)}
                    className="px-4 py-2 rounded-lg text-xs font-mono text-[#a19d95] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBookMeeting}
                    className="px-5 py-2.5 rounded-lg bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Submit Meeting Invitation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
