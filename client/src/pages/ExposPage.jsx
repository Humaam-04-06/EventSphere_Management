import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { downloadPdfDocument } from '../lib/downloads';
import { useAuthSession } from '../lib/auth';
import { useRequestModalMachine } from '../lib/stateMachines';
import { onExpoChanged } from '../lib/socket';
import EntityModalCard from '../components/common/EntityModalCard';
import { usePageSkeleton } from '../lib/skeleton';
import { DirectoryPageSkeleton } from '../components/skeletons/PageSkeletons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCompass,
  faCalendarDays,
  faLocationDot,
  faUsers,
  faLayerGroup,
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
    question: 'Can a teammate use or transfer my registration badge?',
    answer:
      'All passes can be transferred to a colleague within your organization up to 48 hours before the summit opening day directly from your dashboard.',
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
  const navigate = useNavigate();
  const { authenticated, user } = useAuthSession();
  const [exposList, setExposList] = useState(EXPOS_DATA);
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const regModal = useRequestModalMachine();
  const regTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [activeFaq, setActiveFaq] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [activeVenueTab, setActiveVenueTab] = useState(0);
  const [regForm, setRegForm] = useState({
    fullName: user?.name || '',
    organization: user?.company || '',
    passType: 'vip',
  });

  const selectedExpo = regModal.state.target;
  const bookingSuccess = regModal.state.status === 'succeeded';
  const bookingSubmitting = regModal.state.status === 'submitting';

  useEffect(() => {
    return () => {
      if (regTimerRef.current) clearTimeout(regTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  useEffect(() => {
    let isMounted = true;

    const fetchExpos = async () => {
      try {
        const res = await api.expos.getAll();
        if (isMounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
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
      } catch {
      } finally {
        if (isMounted) setDataLoaded(true);
      }
    };

    void fetchExpos();
    const unsubscribe = onExpoChanged(() => {
      void fetchExpos();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const industryOptions = [
    'All',
    ...new Set([
      ...INDUSTRIES.slice(1),
      ...exposList.map((e) => e.industry).filter(Boolean),
    ]),
  ];

  const resolveExpoFloorPlanUrl = (expo) => {
    const firstHall = expo?.halls?.[0] || '';
    if (/hall\s*b/i.test(firstHall)) return `/floor-plan?hall=${encodeURIComponent('Hall B (Autonomous Mobility)')}`;
    if (/hall\s*c/i.test(firstHall)) return `/floor-plan?hall=${encodeURIComponent('Hall C (Edge AI)')}`;
    return `/floor-plan?hall=${encodeURIComponent('Hall A (Robotics)')}`;
  };

  const featuredExpo = exposList.find((e) => e.status === 'active') || exposList[0] || EXPOS_DATA[0];

  const handleDownloadProspectus = () => {
    downloadPdfDocument({
      filename: `${featuredExpo.slug || featuredExpo.id || 'EventSphere-Summit'}-Prospectus.pdf`,
      title: `Summit Prospectus - ${featuredExpo.title}`,
      subtitle: `${featuredExpo.venue} | ${featuredExpo.city} | ${featuredExpo.date}`,
      lines: [
        featuredExpo.description || '',
        '',
        `EXPECTED ATTENDANCE: ${featuredExpo.attendees || '48,000+'} Delegates`,
        `FLOOR INVENTORY: ${featuredExpo.totalBooths || 340} Total Booths (${featuredExpo.availableBooths ?? 42} Available)`,
        `ALLOCATED HALLS: ${(featuredExpo.halls || []).join(', ')}`,
        '',
        'EXHIBITOR PACKAGE TIERS:',
        '  - Grand Island (20ft x 20ft): 100A 3-Phase + 10Gbps Fiber Drop',
        '  - Corner Pavilion (15ft x 15ft): 50A 208V Dual Drop + Telemetry',
        '  - Standard Inline (10ft x 10ft): 30A 120V + Dual GigE Drops',
        '',
        'DIGITAL ACCESS & CONCURRENCY:',
        '  - Distributed 10-minute mutex hold during floor booth checkout',
        '  - Revolving 30-second QR & DESFire EV3 NFC badge credentials',
      ],
    });
    showToast(`Downloaded Prospectus PDF for "${featuredExpo.title}".`);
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
    if (user) {
      setRegForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        organization: prev.organization || user.company || '',
      }));
    }
    regModal.open(expo);
  };

  const confirmRegistration = async () => {
    if (!authenticated) {
      regModal.close();
      showToast('Please sign in first to register an official digital expo pass.');
      navigate('/login', { state: { from: '/expos' } });
      return;
    }
    if (bookingSubmitting || bookingSuccess || !selectedExpo) return;
    regModal.submit();

    try {
      const res = await api.registrations.register({
        expoId: selectedExpo.id,
        passType: regForm.passType,
        fullName: regForm.fullName || user?.name,
        organization: regForm.organization || user?.company,
        email: user?.email,
      });
      if (!res?.success) {
        regModal.fail(res?.message || 'Unable to register digital pass.');
        showToast(res?.message || 'Unable to register digital pass.');
        return;
      }
    } catch {
      regModal.fail('Server error during registration. Please try again.');
      showToast('Server error during registration. Please try again.');
      return;
    }
    regModal.succeed();
    const title = selectedExpo.title;
    regTimerRef.current = setTimeout(() => {
      regModal.close();
      showToast(`Digital Pass for "${title}" issued & stored! Check Passports tab.`);
    }, 1500);
  };

  if (showSkeleton) {
    return <DirectoryPageSkeleton statCount={4} cardCount={6} hasBottomBanner />;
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
        {/* Header Eyebrow & Title */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faCompass} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
              Global Summit Directory
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Explore Upcoming{' '}
            <span className="text-brand-deep">
              Global Expos
            </span>
          </h1>

          <p className="mt-4 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans">
            Browse expos, inspect floor maps, and register passes in seconds.
          </p>
        </div>

        {/* 1. Global Summit Macro Telemetry Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
              <span>Annual Visitors</span>
              <FontAwesomeIcon icon={faUsers} className="text-bronze-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">280K+</span>
            <span className="block text-xs font-sans text-brand-deep mt-1">Verified Delegates</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
              <span>B2B Contracts</span>
              <FontAwesomeIcon icon={faCoins} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">$1.84B</span>
            <span className="block text-xs font-sans text-brand-deep mt-1">Floor Pipeline</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
              <span>Hardware Rigs</span>
              <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">1,420</span>
            <span className="block text-xs font-sans text-ink-secondary mt-1">18 Expo Halls</span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
              <span>Countries</span>
              <FontAwesomeIcon icon={faPlane} className="text-coral-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">64</span>
            <span className="block text-xs font-sans text-brand-deep mt-1">Global Teams</span>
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
              placeholder="Search summits, cities, or venues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-app border border-subtle text-sm text-ink-primary placeholder-ink-secondary/70 focus:outline-none focus:border-brand transition-colors font-sans"
            />
          </div>

          {/* Industry Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-1 md:pb-0">
            {industryOptions.map((ind) => (
              <button
                key={ind}
                onClick={() => setSelectedIndustry(ind)}
                className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedIndustry === ind
                    ? 'bg-brand text-on-brand font-semibold shadow-sm'
                    : 'bg-surface text-ink-secondary hover:text-ink-primary hover:bg-surface-hover'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Expos Directory Grid */}
        <div className="perf-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 mb-16">
          {filteredExpos.map((expo) => (
            <EntityModalCard
              key={expo.id}
              title={expo.title}
              indicatorClassName="bg-status-available animate-pulse"
              cardClassName="p-5 bg-sidebar/90 hover:border-brand/60 shadow-lg"
              renderContent={() => (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-sans font-medium px-2.5 py-1 rounded-full bg-app border border-subtle text-ink-primary">
                      {expo.industry}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-mono text-brand-deep">
                      <span className="w-1.5 h-1.5 rounded-full bg-status-available animate-pulse" />
                      <span>{expo.availableBooths} Left</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold font-display text-ink-primary leading-snug mb-3">
                    {expo.title}
                  </h3>

                  <p className="text-sm text-ink-secondary leading-relaxed mb-5 font-sans">
                    {expo.description}
                  </p>

                  <div className="space-y-2.5 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary">
                    <div className="flex items-center gap-2 font-mono">
                      <FontAwesomeIcon icon={faCalendarDays} className="text-brand-deep w-3.5 h-3.5" />
                      <span className="text-ink-primary">{expo.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faLocationDot} className="text-bronze-ink w-3.5 h-3.5" />
                      <span className="text-ink-primary">{expo.venue} • {expo.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faUsers} className="text-brand-deep w-3.5 h-3.5" />
                      <span><span className="font-mono text-ink-primary font-semibold">{expo.attendees}</span> Attendees</span>
                    </div>
                  </div>
                </div>
              )}
              renderFooter={(close) => (
                <>
                  <Link
                    to={resolveExpoFloorPlanUrl(expo)}
                    onClick={close}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-ink-primary transition-colors"
                  >
                    <FontAwesomeIcon icon={faLayerGroup} className="w-3.5 h-3.5 text-brand-deep" />
                    <span>Floor Plan</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      close();
                      handleRegister(expo);
                    }}
                    className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all shadow-md cursor-pointer"
                  >
                    Register Pass
                  </button>
                </>
              )}
            />
          ))}
        </div>

        {/* Empty Search State */}
        {filteredExpos.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center">
            <FontAwesomeIcon icon={faFilter} className="w-10 h-10 text-subtle mb-4" />
            <h3 className="text-lg font-bold text-ink-primary">No summits found</h3>
            <p className="text-sm text-ink-secondary font-sans mt-1">Try another search or industry filter.</p>
          </div>
        )}

        {/* 4. Flagship Summit Deep-Dive Showcase (World Robotics 2026) */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-10 mb-16 shadow-sm relative overflow-hidden">

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/20 border border-brand/40 text-brand-deep text-xs font-sans font-semibold mb-3">
                <FontAwesomeIcon icon={faBolt} />
                <span>Featured Summit • {featuredExpo.city}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary mb-3">
                {featuredExpo.title}
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed mb-6 font-sans">
                {featuredExpo.description}
              </p>

              {/* Pavilion Pills */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {[
                  { hall: 'Hall A (Robotics)', label: 'Hall A: Robotics' },
                  { hall: 'Hall B (Autonomous Mobility)', label: 'Hall B: Autonomous Mobility' },
                  { hall: 'Hall C (Edge AI)', label: 'Hall C: Edge AI' },
                ].map((item) => (
                  <Link
                    key={item.hall}
                    to={`/floor-plan?hall=${encodeURIComponent(item.hall)}`}
                    className="px-3 py-1.5 rounded-xl bg-app hover:bg-surface border border-subtle hover:border-brand text-xs font-sans text-ink-primary transition-colors"
                  >
                    {item.label} →
                  </Link>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={resolveExpoFloorPlanUrl(featuredExpo)}
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all shadow-sm flex items-center gap-2"
                >
                  <FontAwesomeIcon icon={faLayerGroup} />
                  <span>Reserve Booth</span>
                </Link>

                <button
                  type="button"
                  onClick={handleDownloadProspectus}
                  className="px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle font-sans font-medium text-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faFilePdf} className="text-brand-deep" />
                  <span>Prospectus (PDF)</span>
                </button>
              </div>
            </div>

            {/* Quick Summit Stats Capsule */}
            <div className="grid grid-cols-2 gap-3 w-full lg:w-80 shrink-0">
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-ink-primary block">{featuredExpo.totalBooths || 340}+</span>
                <span className="text-xs font-sans text-ink-secondary">Total Booths</span>
              </div>
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-brand-deep block">{featuredExpo.availableBooths ?? 42}</span>
                <span className="text-xs font-sans text-ink-secondary">Booths Left</span>
              </div>
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-bronze-ink block">{featuredExpo.attendees || '48,000+'}</span>
                <span className="text-xs font-sans text-ink-secondary">Delegates</span>
              </div>
              <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
                <span className="text-2xl font-bold font-mono text-coral-ink block">{(featuredExpo.halls || []).length || 3} Halls</span>
                <span className="text-xs font-sans text-ink-secondary">{featuredExpo.date?.split(',')[0] || 'Oct 14–17'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Venue Transit & Logistics Information */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 mb-16 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold font-display text-ink-primary">Venue & Transit Guide</h2>
              <p className="text-sm text-ink-secondary font-sans mt-0.5">
                Airport links, parking, transit, and partner hotels
              </p>
            </div>

            {/* Venue Tabs */}
            <div className="flex items-center gap-1.5 bg-app p-1 rounded-xl border border-subtle">
              {VENUE_LOGISTICS.map((v, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveVenueTab(idx)}
                  className={`px-3 py-1 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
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
                <span className="text-xs font-sans text-brand-deep">{VENUE_LOGISTICS[activeVenueTab].city}</span>
              </div>
              <span className="text-xs font-mono text-brand-deep">Dock: {VENUE_LOGISTICS[activeVenueTab].freightHours}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-sans">
              <div className="p-3.5 rounded-xl bg-sidebar border border-subtle">
                <div className="flex items-center gap-2 text-ink-secondary mb-1">
                  <FontAwesomeIcon icon={faPlane} className="text-bronze-ink" />
                  <span>Airport</span>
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
                  <span>Transit</span>
                </div>
                <span className="text-ink-primary block font-medium">{VENUE_LOGISTICS[activeVenueTab].transitNotes}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-sidebar border border-subtle">
                <div className="flex items-center gap-2 text-ink-secondary mb-1">
                  <FontAwesomeIcon icon={faHotel} className="text-brand-deep" />
                  <span>Hotels</span>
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
              Common Questions
            </h2>
            <p className="text-sm text-ink-secondary font-sans mt-1">
              Registration, badge security, and booth reservations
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
                  <span className="text-sm font-semibold text-ink-primary font-sans">{faq.question}</span>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`w-3 h-3 text-ink-secondary transition-transform duration-300 ${
                      activeFaq === idx ? 'rotate-180 text-brand-deep' : ''
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-sm text-ink-secondary font-sans leading-relaxed border-t border-subtle/40 pt-3">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              onClick={regModal.close}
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
                <p className="text-sm text-ink-secondary mt-2 font-sans max-w-sm">
                  Your digital badge for {selectedExpo.title} is ready.
                </p>
                <Link
                  to="/passports"
                  className="mt-6 px-6 py-2.5 rounded-full bg-brand text-on-brand font-semibold text-xs font-sans"
                >
                  View Digital Passport →
                </Link>
              </div>
            ) : (
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface text-xs font-sans font-semibold text-brand-deep mb-3">
                  <FontAwesomeIcon icon={faTicket} />
                  <span>Pass Registration</span>
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary mb-2">
                  {selectedExpo.title}
                </h3>
                <p className="text-xs text-ink-secondary mb-6 font-sans">
                  <span className="font-mono">{selectedExpo.date}</span> • {selectedExpo.venue}
                </p>

                {regModal.state.error && (
                  <div className="mb-4 p-2.5 rounded-lg bg-status-danger/15 border border-status-danger/30 text-coral-ink text-xs font-sans">
                    {regModal.state.error}
                  </div>
                )}

                <div className="space-y-4 mb-6 font-sans">
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Full Name</label>
                    <input
                      type="text"
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Organization</label>
                    <input
                      type="text"
                      value={regForm.organization}
                      onChange={(e) => setRegForm({ ...regForm, organization: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1">Badge Role</label>
                    <select
                      value={regForm.passType}
                      onChange={(e) => setRegForm({ ...regForm, passType: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    >
                      <option value="vip">VIP All-Access</option>
                      <option value="exhibitor">Exhibitor Delegate</option>
                      <option value="general">Standard Attendee</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/50 font-sans">
                  <button
                    onClick={regModal.close}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink-primary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmRegistration}
                    disabled={bookingSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {bookingSubmitting ? 'Issuing Badge...' : 'Confirm Badge'}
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
