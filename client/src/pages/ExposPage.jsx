import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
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
  faCoins,
  faPlane,
  faBuilding,
  faChevronDown,
  faFilePdf,
  faDownload,
  faCheck,
  faShieldHalved,
  faCar,
  faHotel,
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
    accentColor: 'var(--color-primary)',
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
    accentColor: 'var(--color-sage)',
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
    accentColor: 'var(--status-available)',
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
    accentColor: 'var(--color-camel)',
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
    accentColor: 'var(--color-salmon)',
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
    accentColor: 'var(--status-available)',
    description:
      'Utility-scale battery storage, virtual power plants (VPPs), industrial carbon capture, and decentralized microgrid orchestration.',
    halls: ['Hall 1 (Solar & Storage)', 'Hall 2 (Grid Orchestration)', 'Hall 3 (Clean Tech Pitch)'],
  },
];

const INDUSTRIES = [
  'All',
  'Robotics & AI',
  'Artificial Intelligence',
  'Healthcare & BioTech',
  'Automotive & EV',
  'Cybersecurity',
  'Energy & Climate',
];

const PRICING_TIERS = [
  {
    name: 'Standard Trade Pass',
    price: '$499',
    badge: 'Standard Ingress',
    description: 'Full 3-day access to general expo floor, innovation pavilions, and product demo theaters.',
    features: [
      'Access to All Exhibition Halls (A, B, C)',
      'Digital Attendee Passport with TOTP QR',
      'Daily Keynote Access (General Seating)',
      'Standard WiFi 6 Concourse Coverage',
      'EventSphere Networking App Access',
    ],
    highlight: false,
    cta: 'Select Standard',
  },
  {
    name: 'Exhibitor Delegate',
    price: '$899',
    badge: 'Most Popular for Teams',
    description: 'Designed for company representatives, hardware vendors, and technology developers.',
    features: [
      'Early Hall Entry (1 Hour Before Public Opening)',
      'Lead Scanner CRM Integration (Unlimited Scans)',
      'Freight Dock & Setup Access Credentials',
      'Exhibitor Networking Lounge & Coffee Bar',
      'B2B Meeting Room Booking (3 Slots / Day)',
      'All Standard Trade Pass Inclusions',
    ],
    highlight: true,
    cta: 'Register Exhibitor',
  },
  {
    name: 'VIP Platinum Keynote',
    price: '$1,499',
    badge: 'Executive All-Access',
    description: 'Premium access for C-suite executives, institutional investors, and sovereign delegations.',
    features: [
      'Sub-180ms Priority FastTrack Concourse Turnstiles',
      'Front-Row Reserved Keynote Theater Seating',
      'Private VIP Executive Lounge & Hosted Catering',
      'Exclusive Investor & Founder Dinner Invitation',
      'Full Keynote Slide Decks & Whitepaper Bundle',
      'Dedicated On-Site Concierge Hotline',
    ],
    highlight: false,
    cta: 'Secure VIP Pass',
  },
];

const VENUE_LOGISTICS = [
  {
    name: 'Moscone Convention Center',
    city: 'San Francisco, California',
    airport: 'SFO (14 miles / 22 mins via BART)',
    freightHours: '06:00 AM - 10:00 PM Daily',
    parking: 'Third & Mission Garage (1,100 spaces)',
    transitNotes: 'Direct Powell St & Yerba Buena BART/Muni connections.',
    evCharging: '24 Level 2 Chargers on Concourse Level',
    hotelRates: 'Discounted blocks from $229/night at Marriott Marquis.',
  },
  {
    name: 'McCormick Place Complex',
    city: 'Chicago, Illinois',
    airport: 'ORD (18 miles) • MDW (10 miles)',
    freightHours: '24-Hour Marshalling Yard Access',
    parking: 'Lot A & C (3,800 spaces)',
    transitNotes: 'Direct Metra Electric line into McCormick Place Station.',
    evCharging: '32 High-Speed DC Fast Chargers',
    hotelRates: 'Direct skybridge access to Hyatt Regency McCormick.',
  },
  {
    name: 'ExCeL London International',
    city: 'London, United Kingdom',
    airport: 'LCY (5 mins) • LHR (45 mins via Elizabeth Line)',
    freightHours: '07:00 AM - 09:00 PM',
    parking: 'Undercroft Car Park (1,800 bays)',
    transitNotes: 'Custom House & Prince Regent DLR stations.',
    evCharging: 'Pod Point Network across East/West entrances',
    hotelRates: 'Aloft London Excel & Novotel adjacent.',
  },
];

const FAQS = [
  {
    question: 'How are attendee digital badges issued and verified at turnstiles?',
    answer:
      'Upon registration, your digital badge is provisioned in the PassOS hub with a 30-second revolving cryptographic TOTP QR code and simulated NFC DESFire EV3 payload. When scanned at venue gates, our distributed edge enclaves authenticate your credentials in under 180ms, enforcing anti-passback security.',
  },
  {
    question: 'Can international delegates request official visa invitation letters?',
    answer:
      'Yes. Once your registration is confirmed, your account portal generates an authorized, cryptographically stamped Visa Support Letter compliant with consular requirements.',
  },
  {
    question: 'What is the refund and badge transfer policy?',
    answer:
      'All passes can be transferred to a colleague within your organization at zero fee up to 48 hours before the summit opening day. Full refunds are eligible up to 30 calendar days before the event.',
  },
  {
    question: 'How do exhibitors reserve booths and request 3-phase power drops?',
    answer:
      'Exhibitors can view the interactive 2D Vector Floor Plan, place a 10-minute mutex hold on an available booth, and configure power drops (e.g., 100A 3-Phase, clean AV drops) during the checkout process.',
  },
  {
    question: 'Is on-site WiFi included for all attendees and booth staff?',
    answer:
      'Yes. High-density WiFi 6 coverage is provided throughout all halls. Verified exhibitors also receive dedicated 1Gbps hardwired fiber Ethernet drops inside island and corner pavilions.',
  },
];

export default function ExposPage() {
  const [exposList, setExposList] = useState(EXPOS_DATA);
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [activeVenueTab, setActiveVenueTab] = useState(0);
  const [regForm, setRegForm] = useState({
    fullName: 'Marcus Sterling',
    organization: 'NVIDIA Robotics Labs',
    passType: 'vip',
  });

  useEffect(() => {
    let mounted = true;
    api.expos
      .getAll()
      .then((res) => {
        if (mounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
          const normalized = res.data.map((e) => ({
            ...e,
            id: e._id || e.id,
            date:
              e.date ||
              (e.startDate
                ? `${new Date(e.startDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase()} - ${new Date(e.endDate || e.startDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()}`
                : 'OCTOBER 2026'),
            attendees: e.attendees || '48,000+',
            badgeType: e.badgeType || 'Enterprise Tier',
            accentColor: e.accentColor || 'var(--color-primary)',
            halls: e.halls || ['Hall A (Main)', 'Hall B (Partner)'],
          }));
          setExposList(normalized);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredExpos = exposList.filter((expo) => {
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

  const confirmRegistration = async () => {
    try {
      await api.registrations.register({
        expoId: selectedExpo.id,
        passType: regForm.passType,
        fullName: regForm.fullName,
        organization: regForm.organization,
      });
    } catch {}
    setBookingSuccess(true);
    const title = selectedExpo.title;
    setTimeout(() => {
      setSelectedExpo(null);
      setBookingSuccess(false);
      showToast(`Digital Pass for "${title}" issued & stored! Check Passports tab.`);
    }, 1800);
  };

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background radial gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-brand/10 blur-[160px] pointer-events-none rounded-full" />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header Eyebrow & Title */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faCompass} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Global Trade Show Directory • Real-Time Concurrency OS
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Explore Active & Upcoming{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand via-sage to-ink-primary">
              Global Expos
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-ink-secondary max-w-2xl mx-auto font-normal">
            Conflict-free booth allocations, synchronized multi-track agendas, and sub-180ms turnstile ingress across top international trade summits.
          </p>
        </div>

        {/* 1. Global Summit Macro Telemetry Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-2">
              <span>Annual Visitors</span>
              <FontAwesomeIcon icon={faUsers} className="text-bronze-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">280,000+</span>
            <span className="block text-[10px] font-mono text-brand-deep mt-1">Verified Trade Delegates</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-2">
              <span>B2B Contract Volume</span>
              <FontAwesomeIcon icon={faCoins} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">$1.84 Billion</span>
            <span className="block text-[10px] font-mono text-brand-deep mt-1">Closed on Expo Floors</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-2">
              <span>Verified Hardware Rigs</span>
              <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">1,420 Rigs</span>
            <span className="block text-[10px] font-mono text-ink-secondary mt-1">Across 18 Convention Halls</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-2">
              <span>Global Presence</span>
              <FontAwesomeIcon icon={faPlane} className="text-coral-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">64 Nations</span>
            <span className="block text-[10px] font-mono text-brand-deep mt-1">Sovereign & Enterprise Teams</span>
          </div>
        </div>

        {/* 2. Search & Filter Controls */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4 bg-sidebar/90 border border-subtle/70 p-4 rounded-2xl shadow-xl backdrop-blur-md">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
            />
            <input
              type="text"
              placeholder="Search by summit title, city, or venue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary placeholder-ink-secondary/70 focus:outline-none focus:border-brand transition-colors font-mono"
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
                    ? 'bg-brand text-on-brand font-semibold shadow-md shadow-brand/30'
                    : 'bg-surface text-ink-secondary hover:text-ink-primary hover:bg-surface-hover'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Expos Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-16">
          {filteredExpos.map((expo) => (
            <div
              key={expo.id}
              className="group relative flex flex-col justify-between rounded-2xl bg-sidebar/90 border border-subtle/60 hover:border-brand/60 p-6 shadow-xl hover:shadow-2xl hover:shadow-ink-primary/10 transition-all duration-300"
            >
              {/* Card Header & Badge */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-surface border border-subtle/75 text-ink-primary">
                    {expo.industry}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-brand-deep">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-available animate-pulse" />
                    <span>{expo.availableBooths} Booths Left</span>
                  </div>
                </div>

                <h3 className="text-lg sm:text-xl font-bold font-display text-ink-primary group-hover:text-brand-deep transition-colors leading-snug mb-3">
                  {expo.title}
                </h3>

                <p className="text-xs text-ink-secondary leading-relaxed mb-6 font-normal">
                  {expo.description}
                </p>

                {/* Key Metrics */}
                <div className="space-y-2 pt-4 border-t border-subtle/40 text-xs font-mono text-ink-secondary">
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCalendarDays} className="text-brand-deep w-3.5 h-3.5" />
                    <span>{expo.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faLocationDot} className="text-bronze-ink w-3.5 h-3.5" />
                    <span>{expo.venue}, {expo.city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faUsers} className="text-brand-deep w-3.5 h-3.5" />
                    <span>{expo.attendees} Global Trade Attendees</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 pt-4 border-t border-subtle/40 flex items-center justify-between gap-3">
                <Link
                  to="/floor-plan"
                  className="inline-flex items-center gap-2 text-xs font-mono text-ink-secondary hover:text-brand-deep transition-colors"
                >
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3.5 h-3.5 text-brand-deep" />
                  <span>Floor Plan</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </Link>

                <button
                  onClick={() => handleRegister(expo)}
                  className="px-4 py-2 rounded-xl bg-surface hover:bg-brand text-ink-primary hover:text-on-brand font-semibold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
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
            <FontAwesomeIcon icon={faFilter} className="w-10 h-10 text-subtle mb-4" />
            <h3 className="text-lg font-bold text-ink-primary">No summits found</h3>
            <p className="text-xs text-ink-secondary mt-1">Try adjusting your keyword search or industry filter.</p>
          </div>
        )}

        {/* 4. Flagship Summit Deep-Dive Showcase (World Robotics 2026) */}
        <div className="rounded-3xl bg-gradient-to-br from-sidebar via-sidebar to-app border border-subtle p-6 sm:p-10 mb-16 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/20 border border-brand/40 text-brand-deep text-xs font-mono font-semibold mb-3">
                <FontAwesomeIcon icon={faBolt} />
                <span>Featured Flagship Summit • San Francisco, CA</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary mb-3">
                World Robotics & Autonomous Systems Expo 2026
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed mb-6 font-mono">
                Over 48,000 roboticists, hardware architects, and AI founders will assemble across 3 full halls at Moscone Center. Featuring live humanoid demonstrations, heavy industrial automation rigs, and vision-language-action (VLA) foundation model keynotes.
              </p>

              {/* Pavilion Pills */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="px-3 py-1.5 rounded-xl bg-app border border-subtle text-xs font-mono text-ink-primary">
                  🤖 Hall A: Humanoid & Bipedal AI
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-app border border-subtle text-xs font-mono text-ink-primary">
                  🚚 Hall B: Autonomous Freight & AGVs
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-app border border-subtle text-xs font-mono text-ink-primary">
                  ⚡ Hall C: Edge Silicon & Tensor Rigs
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/floor-plan"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs font-mono transition-all shadow-lg shadow-brand/30 flex items-center gap-2"
                >
                  <FontAwesomeIcon icon={faLayerGroup} />
                  <span>Reserve Booth on Vector Floor Plan</span>
                </Link>

                <button
                  type="button"
                  onClick={() => showToast('Downloading Official 48-Page Summit Prospectus (PDF)...')}
                  className="px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle font-mono text-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faFilePdf} className="text-brand-deep" />
                  <span>Download Prospectus (PDF)</span>
                </button>
              </div>
            </div>

            {/* Quick Summit Stats Capsule */}
            <div className="grid grid-cols-2 gap-3 w-full lg:w-80 shrink-0">
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-ink-primary block">340+</span>
                <span className="text-[10px] font-mono text-ink-secondary">Exhibiting Companies</span>
              </div>
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-brand-deep block">42 Left</span>
                <span className="text-[10px] font-mono text-ink-secondary">Available Booths</span>
              </div>
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-bronze-ink block">180+</span>
                <span className="text-[10px] font-mono text-ink-secondary">Keynote Speakers</span>
              </div>
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-coral-ink block">4 Days</span>
                <span className="text-[10px] font-mono text-ink-secondary">Oct 14-17, 2026</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Pricing Tiers & Pass Comparison Matrix */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary">
              Trade Pass Clearance Tiers
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary font-mono mt-1">
              Select your clearance level for all-access keynotes, networking lounges, and lead-capture systems
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_TIERS.map((tier, idx) => (
              <div
                key={idx}
                className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative ${
                  tier.highlight
                    ? 'bg-sidebar border-2 border-brand shadow-2xl shadow-brand/20'
                    : 'bg-sidebar border border-subtle'
                }`}
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-brand text-on-brand text-[10px] font-mono font-bold uppercase tracking-wider shadow-md">
                    {tier.badge}
                  </span>
                )}

                <div>
                  <h3 className="text-xl font-bold font-display text-ink-primary mb-1">{tier.name}</h3>
                  <p className="text-xs text-ink-secondary font-mono mb-4">{tier.description}</p>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-3xl sm:text-4xl font-bold font-mono text-ink-primary">{tier.price}</span>
                    <span className="text-xs font-mono text-ink-secondary">/ full access</span>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-subtle/50 mb-8">
                    {tier.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs font-mono text-ink-primary">
                        <FontAwesomeIcon icon={faCheck} className="text-brand-deep w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRegister(exposList[0] || EXPOS_DATA[0])}
                  className={`w-full py-3 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                    tier.highlight
                      ? 'bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-lg shadow-brand/30'
                      : 'bg-surface hover:bg-surface-hover text-ink-primary border border-subtle'
                  }`}
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Venue Transit & Logistics Information */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 mb-16 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold font-display text-ink-primary">Convention Venue & Transit Intelligence</h2>
              <p className="text-xs text-ink-secondary font-mono mt-0.5">
                Airport connectivity, freight marshalling hours, and delegate accommodation
              </p>
            </div>

            {/* Venue Tabs */}
            <div className="flex items-center gap-1.5 bg-app p-1 rounded-xl border border-subtle">
              {VENUE_LOGISTICS.map((v, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveVenueTab(idx)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    activeVenueTab === idx
                      ? 'bg-surface text-ink-primary border border-brand font-semibold'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {v.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Active Venue Details Grid */}
          <div className="p-5 rounded-2xl bg-app border border-subtle">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4 pb-4 border-b border-subtle/50">
              <div>
                <h3 className="text-base font-bold text-ink-primary">{VENUE_LOGISTICS[activeVenueTab].name}</h3>
                <span className="text-xs font-mono text-brand-deep">{VENUE_LOGISTICS[activeVenueTab].city}</span>
              </div>
              <span className="text-xs font-mono text-brand-deep">Freight Dock: {VENUE_LOGISTICS[activeVenueTab].freightHours}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-sidebar border border-subtle">
                <div className="flex items-center gap-2 text-ink-secondary mb-1">
                  <FontAwesomeIcon icon={faPlane} className="text-bronze-ink" />
                  <span>Airport Link</span>
                </div>
                <span className="text-ink-primary block font-medium">{VENUE_LOGISTICS[activeVenueTab].airport}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-sidebar border border-subtle">
                <div className="flex items-center gap-2 text-ink-secondary mb-1">
                  <FontAwesomeIcon icon={faCar} className="text-coral-ink" />
                  <span>Parking & EV</span>
                </div>
                <span className="text-ink-primary block font-medium">{VENUE_LOGISTICS[activeVenueTab].parking}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-sidebar border border-subtle">
                <div className="flex items-center gap-2 text-ink-secondary mb-1">
                  <FontAwesomeIcon icon={faBuilding} className="text-brand-deep" />
                  <span>Transit & Subway</span>
                </div>
                <span className="text-ink-primary block font-medium">{VENUE_LOGISTICS[activeVenueTab].transitNotes}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-sidebar border border-subtle">
                <div className="flex items-center gap-2 text-ink-secondary mb-1">
                  <FontAwesomeIcon icon={faHotel} className="text-brand-deep" />
                  <span>Hotel Partner Block</span>
                </div>
                <span className="text-ink-primary block font-medium">{VENUE_LOGISTICS[activeVenueTab].hotelRates}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 7. Summit FAQ Accordion */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-3xl font-bold font-display text-ink-primary">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary font-mono mt-1">
              Everything you need to know about registration, pass credentials, and on-site logistics
            </p>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-app border border-subtle overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-sidebar transition-colors"
                >
                  <span className="text-xs sm:text-sm font-semibold text-ink-primary">{faq.question}</span>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`w-3 h-3 text-ink-secondary transition-transform duration-300 ${
                      activeFaq === idx ? 'rotate-180 text-brand-deep' : ''
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs text-ink-secondary font-mono leading-relaxed border-t border-subtle/40 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      {selectedExpo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f2d2b]/55 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setSelectedExpo(null)}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-status-available/20 border border-status-available flex items-center justify-center text-brand-deep mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary">Registration Confirmed!</h3>
                <p className="text-xs text-ink-secondary mt-2 font-mono">
                  Your digital badge for {selectedExpo.title} has been initialized with dynamic TOTP encryption.
                </p>
                <Link
                  to="/passports"
                  className="mt-6 px-6 py-2.5 rounded-full bg-brand text-on-brand font-semibold text-xs"
                >
                  View Digital Passport →
                </Link>
              </div>
            ) : (
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface text-xs font-mono text-brand-deep mb-3">
                  <FontAwesomeIcon icon={faTicket} />
                  <span>Trade Pass Registration</span>
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary mb-2">
                  {selectedExpo.title}
                </h3>
                <p className="text-xs text-ink-secondary mb-6 font-mono">
                  {selectedExpo.date} • {selectedExpo.venue}
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-xs font-mono text-ink-secondary mb-1">Full Name</label>
                    <input
                      type="text"
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-ink-secondary mb-1">Organization / Enterprise</label>
                    <input
                      type="text"
                      value={regForm.organization}
                      onChange={(e) => setRegForm({ ...regForm, organization: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-ink-secondary mb-1">Pass Clearance Tier</label>
                    <select
                      value={regForm.passType}
                      onChange={(e) => setRegForm({ ...regForm, passType: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    >
                      <option value="vip">VIP Platinum All-Access ($1,499 / Free for Verified Exhibitor)</option>
                      <option value="exhibitor">Exhibitor Delegate ($899)</option>
                      <option value="general">Standard Trade Pass ($499)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/50">
                  <button
                    onClick={() => setSelectedExpo(null)}
                    className="px-4 py-2 rounded-lg text-xs font-mono text-ink-secondary hover:text-ink-primary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmRegistration}
                    className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs transition-colors cursor-pointer"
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
