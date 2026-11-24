import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCompass,
  faCalendarDays,
  faLocationDot,
  faUsers,
  faLayerGroup,
  faArrowRight,
  faFilter,
  faSearch,
  faCircleCheck,
  faBolt,
  faTicket,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

// Mock Expo Database matching MERN specifications
const EXPOS_DATA = [
  {
    id: 'expo-robotics-2026',
    title: 'World Robotics & Autonomous Systems Expo 2026',
    industry: 'Robotics & AI',
    date: 'OCTOBER 14-17, 2026',
    venue: 'Moscone Convention Center',
    city: 'San Francisco, CA',
    attendees: '48,000+',
    totalBooths: 340,
    availableBooths: 42,
    badgeType: 'Platinum Tier',
    accentColor: '#c86142',
    description:
      'The premier international trade summit for humanoid robotics, warehouse automation, generative spatial AI, and industrial quadrupeds.',
    halls: ['Hall A (Robotics)', 'Hall B (Autonomous Mobility)', 'Hall C (Edge AI)'],
  },
  {
    id: 'expo-frontier-ai-2026',
    title: 'Global Frontier AI & Neural Compute Summit',
    industry: 'Artificial Intelligence',
    date: 'NOVEMBER 04-07, 2026',
    venue: 'McCormick Place Convention Complex',
    city: 'Chicago, IL',
    attendees: '62,000+',
    totalBooths: 450,
    availableBooths: 18,
    badgeType: 'Enterprise Keynote',
    accentColor: '#0ea5e9',
    description:
      'Accelerating multi-modal intelligence, sovereign model clusters, silicon architecture, and high-concurrency neural inference pipelines.',
    halls: ['Hall 1 (Compute Clusters)', 'Hall 2 (Foundation Models)', 'Hall 3 (AI Ethics & Policy)'],
  },
  {
    id: 'expo-biotech-health-2026',
    title: 'BioTech World & Digital Health Innovations Expo',
    industry: 'Healthcare & BioTech',
    date: 'DECEMBER 02-05, 2026',
    venue: 'ExCeL International Exhibition Centre',
    city: 'London, UK',
    attendees: '35,000+',
    totalBooths: 280,
    availableBooths: 64,
    badgeType: 'Clinical & Research',
    accentColor: '#16a34a',
    description:
      'Next-generation genomic therapeutics, automated clinical trials, AI diagnostic imaging, and decentralized healthcare telemetry.',
    halls: ['Hall A (Biopharma)', 'Hall B (Diagnostic Robotics)', 'Hall C (MedTech Pavilion)'],
  },
  {
    id: 'expo-mobility-ev-2027',
    title: 'International Clean Mobility & Smart Automotive Show',
    industry: 'Automotive & EV',
    date: 'JANUARY 18-22, 2027',
    venue: 'Messe Frankfurt Exhibition Grounds',
    city: 'Frankfurt, Germany',
    attendees: '75,000+',
    totalBooths: 520,
    availableBooths: 89,
    badgeType: 'Global Manufacturer',
    accentColor: '#f59e0b',
    description:
      'Solid-state battery breakthroughs, software-defined vehicle architectures, bidirectional charging grids, and hydrogen heavy freight.',
    halls: ['Hall 1 (EV Powertrains)', 'Hall 2 (Autonomous Drive)', 'Hall 3 (Charging Infrastructure)'],
  },
  {
    id: 'expo-cyber-defense-2027',
    title: 'Sovereign Cloud & Cyber Defense Pavilion',
    industry: 'Cybersecurity',
    date: 'FEBRUARY 10-13, 2027',
    venue: 'Marina Bay Sands Expo Center',
    city: 'Singapore',
    attendees: '29,000+',
    totalBooths: 220,
    availableBooths: 26,
    badgeType: 'Defense & Government',
    accentColor: '#e27d5d',
    description:
      'Zero-trust mesh architectures, quantum-resistant cryptography, hardware enclaves, and mission-critical telemetry grids.',
    halls: ['Hall A (Zero Trust Enclave)', 'Hall B (Quantum Security)', 'Hall C (Threat Telemetry)'],
  },
  {
    id: 'expo-clean-energy-2027',
    title: 'Future Energy & Grid Decarbonization Forum',
    industry: 'Energy & Climate',
    date: 'MARCH 24-27, 2027',
    venue: 'Dubai World Trade Centre',
    city: 'Dubai, UAE',
    attendees: '42,000+',
    totalBooths: 310,
    availableBooths: 51,
    badgeType: 'Utility & Infrastructure',
    accentColor: '#16a34a',
    description:
      'Utility-scale battery storage, virtual power plants (VPPs), industrial carbon capture, and decentralized microgrid orchestration.',
    halls: ['Hall 1 (Solar & Storage)', 'Hall 2 (Grid Orchestration)', 'Hall 3 (Clean Tech Pitch)'],
  },
];

const INDUSTRIES = ['All', 'Robotics & AI', 'Artificial Intelligence', 'Healthcare & BioTech', 'Automotive & EV', 'Cybersecurity', 'Energy & Climate'];

export default function ExposPage() {
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const filteredExpos = EXPOS_DATA.filter((expo) => {
    const matchesIndustry = selectedIndustry === 'All' || expo.industry === selectedIndustry;
    const matchesSearch =
      expo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expo.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expo.venue.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesSearch;
  });

  const handleRegister = (expo) => {
    setSelectedExpo(expo);
    setBookingSuccess(false);
  };

  const confirmRegistration = () => {
    setBookingSuccess(true);
    setTimeout(() => {
      setSelectedExpo(null);
      setBookingSuccess(false);
    }, 2200);
  };

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background radial gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header Eyebrow & Title */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428] border border-[#30343a] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faCompass} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Global Trade Show Directory • Live Concurrency OS
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight">
            Explore Active & Upcoming{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Global Expos
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
            Real-time verified floor plans, conflict-free booth reservations, and synchronized agendas across top international summits.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4 bg-[#1a1c20]/90 border border-[#30343a]/70 p-4 rounded-2xl shadow-xl backdrop-blur-md">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <FontAwesomeIcon icon={faSearch} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by summit title, city, or venue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-[#f4f1eb] placeholder-[#a19d95]/70 focus:outline-none focus:border-[#c86142] transition-colors font-mono"
            />
          </div>

          {/* Industry Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-1 md:pb-0">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind}
                onClick={() => setSelectedIndustry(ind)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedIndustry === ind
                    ? 'bg-[#c86142] text-white font-semibold shadow-md shadow-[#c86142]/30'
                    : 'bg-[#222428] text-[#a19d95] hover:text-[#f4f1eb] hover:bg-[#2b2e34]'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Expos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredExpos.map((expo) => (
            <div
              key={expo.id}
              className="group relative flex flex-col justify-between rounded-2xl bg-[#181a1e]/90 border border-[#30343a]/60 hover:border-[#c86142]/60 p-6 shadow-xl hover:shadow-2xl hover:shadow-black/60 transition-all duration-300"
            >
              {/* Card Header & Badge */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#222428] border border-white/[0.08] text-[#f4f1eb]">
                    {expo.industry}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#16a34a]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
                    <span>{expo.availableBooths} Booths Left</span>
                  </div>
                </div>

                <h3 className="text-lg sm:text-xl font-bold font-display text-[#f4f1eb] group-hover:text-[#c86142] transition-colors leading-snug mb-3">
                  {expo.title}
                </h3>

                <p className="text-xs text-[#a19d95] leading-relaxed mb-6 font-normal">
                  {expo.description}
                </p>

                {/* Key Metrics */}
                <div className="space-y-2 pt-4 border-t border-[#30343a]/40 text-xs font-mono text-[#a19d95]">
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCalendarDays} className="text-[#c86142] w-3.5 h-3.5" />
                    <span>{expo.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faLocationDot} className="text-[#0ea5e9] w-3.5 h-3.5" />
                    <span>{expo.venue}, {expo.city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faUsers} className="text-[#16a34a] w-3.5 h-3.5" />
                    <span>{expo.attendees} Global Trade Attendees</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 pt-4 border-t border-[#30343a]/40 flex items-center justify-between gap-3">
                <Link
                  to="/floor-plan"
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#a19d95] hover:text-[#c86142] transition-colors"
                >
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3.5 h-3.5 text-[#c86142]" />
                  <span>Floor Plan</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </Link>

                <button
                  onClick={() => handleRegister(expo)}
                  className="px-4 py-2 rounded-xl bg-[#222428] hover:bg-[#c86142] text-[#f4f1eb] font-semibold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Register Pass
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty Search State */}
        {filteredExpos.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center">
            <FontAwesomeIcon icon={faFilter} className="w-10 h-10 text-[#30343a] mb-4" />
            <h3 className="text-lg font-bold text-[#f4f1eb]">No summits found</h3>
            <p className="text-xs text-[#a19d95] mt-1">Try adjusting your keyword search or industry filter.</p>
          </div>
        )}
      </div>

      {/* Registration Modal */}
      {selectedExpo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#1c1e22] border border-[#30343a] p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setSelectedExpo(null)}
              className="absolute top-5 right-5 text-[#a19d95] hover:text-white cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-[#16a34a]/20 border border-[#16a34a] flex items-center justify-center text-[#16a34a] mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-white">Registration Confirmed!</h3>
                <p className="text-xs text-[#a19d95] mt-2 font-mono">
                  Your digital badge for {selectedExpo.title} has been initialized with dynamic TOTP encryption.
                </p>
                <Link
                  to="/passports"
                  className="mt-6 px-6 py-2.5 rounded-full bg-[#c86142] text-white font-semibold text-xs"
                >
                  View Digital Passport →
                </Link>
              </div>
            ) : (
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222428] text-xs font-mono text-[#c86142] mb-3">
                  <FontAwesomeIcon icon={faTicket} />
                  <span>Trade Pass Registration</span>
                </div>
                <h3 className="text-xl font-bold font-display text-white mb-2">
                  {selectedExpo.title}
                </h3>
                <p className="text-xs text-[#a19d95] mb-6 font-mono">
                  {selectedExpo.date} • {selectedExpo.venue}
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Full Name</label>
                    <input
                      type="text"
                      defaultValue="Marcus Sterling"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Organization / Enterprise</label>
                    <input
                      type="text"
                      defaultValue="NVIDIA Robotics Labs"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Pass Clearance Tier</label>
                    <select className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]">
                      <option>VIP Platinum All-Access ($1,299 / Free for Verified Exhibitor)</option>
                      <option>Exhibitor Lead-Capture Pass</option>
                      <option>General Keynote & Pavilion Attendee</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#30343a]/50">
                  <button
                    onClick={() => setSelectedExpo(null)}
                    className="px-4 py-2 rounded-lg text-xs font-mono text-[#a19d95] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmRegistration}
                    className="px-5 py-2.5 rounded-lg bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Confirm & Issue Digital Badge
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
