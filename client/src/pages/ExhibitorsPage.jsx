import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { downloadPdfDocument } from '../lib/downloads';
import { useAuthSession } from '../lib/auth';
import { useRequestModalMachine } from '../lib/stateMachines';
import { onExhibitorChanged } from '../lib/socket';
import EntityModalCard from '../components/common/EntityModalCard';
import { usePageSkeleton } from '../lib/skeleton';
import { DirectoryPageSkeleton } from '../components/skeletons/PageSkeletons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStore,
  faLayerGroup,
  faSearch,
  faCircleCheck,
  faBolt,
  faXmark,
  faHandshake,
  faGlobe,
  faFilePdf,
  faVideo,
  faDollarSign,
  faBuilding,
  faCertificate,
  faChartLine,
} from '@fortawesome/free-solid-svg-icons';

const PAVILIONS_DATA = [
  {
    id: 'pav-all',
    name: 'All Delegations',
    region: 'Global',
    boothCount: '340+ Rigs',
    hall: 'Halls A, B & Mezzanine',
  },
  {
    id: 'pav-sv',
    name: 'Silicon Valley AI Vanguard',
    region: 'United States',
    boothCount: '48 Exhibitors',
    hall: 'Hall A • Central Atrium',
  },
  {
    id: 'pav-jp',
    name: 'Japan Advanced Robotics',
    region: 'Japan',
    boothCount: '36 Exhibitors',
    hall: 'Hall A • East Quad',
  },
  {
    id: 'pav-de',
    name: 'German Automation Consortium',
    region: 'Germany / EU',
    boothCount: '42 Exhibitors',
    hall: 'Hall B • Heavy Machinery',
  },
  {
    id: 'pav-uk',
    name: 'UK & Nordic DeepTech',
    region: 'United Kingdom & Nordics',
    boothCount: '28 Exhibitors',
    hall: 'Hall B • Innovation Zone',
  },
];

const LIVE_DEMOS = [
  {
    time: '10:00 AM',
    company: 'Figure AI',
    rig: 'Figure 02 Bipedal',
    location: 'Demo Cage Alpha (Hall A)',
    topic: 'Sub-millimeter sheet metal pick & assembly cycle',
  },
  {
    time: '11:30 AM',
    company: 'Boston Dynamics',
    rig: 'Electric Atlas',
    location: 'Main Arena Ring (Hall A)',
    topic: 'Full 360-degree high-torque torso rotation & heavy crate stacking',
  },
  {
    time: '01:45 PM',
    company: 'Unitree Robotics',
    rig: 'Unitree H1 & Go2',
    location: 'Demo Cage Alpha (Hall A)',
    topic: 'Extreme terrain navigation, 3.3m/s sprint & dynamic balance',
  },
  {
    time: '03:15 PM',
    company: 'KUKA Robotics AG',
    rig: 'KR QUANTEC Cell',
    location: 'Heavy Cage Beta (Hall B)',
    topic: 'Synchronized multi-arm automotive chassis spot-welding',
  },
];

const EXHIBITORS_DATA = [
  {
    id: 'ex-01',
    name: 'Unitree Robotics Inc.',
    category: 'Humanoid & Quadruped Robotics',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-jp',
    pavilionName: 'Japan & APAC Robotics',
    booth: 'Hall A • Booth A-03 (Grand Island)',
    floorPlanId: 'A-03',
    city: 'Hangzhou & San Jose, CA',
    country: 'United States / APAC',
    description:
      'Pioneering mass-market bipedal humanoids (H1 & G1) and quadruped robotic platforms for industrial perimeter inspection, agile logistics, and extreme hazard response.',
    products: ['Unitree H1 Humanoid v2', 'Go2 Industrial Quadruped', 'B2 Heavy Payload Carrier (120kg)'],
    certifications: ['ISO 10218-1 Industrial Safety', 'CE Machine Directive', 'IP67 Ingress Rated'],
    demoSlot: '11:15 AM Daily • Demo Cage Alpha',
    specSheetFile: 'Unitree-H1-Industrial-SpecSheet-v2.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-primary)',
  },
  {
    id: 'ex-02',
    name: 'Figure AI Corporation',
    category: 'Autonomous AI Workers',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-sv',
    pavilionName: 'Silicon Valley AI Vanguard',
    booth: 'Hall A • Booth A-07 (Centerpiece Rig)',
    floorPlanId: 'A-07',
    city: 'Sunnyvale, CA',
    country: 'United States',
    description:
      'Autonomous humanoid workforce designed for initial commercial deployment in commercial manufacturing, logistics assembly, and end-of-line fulfillment facilities.',
    products: ['Figure 02 Production Model', 'Helix Neural Manipulation Engine', 'Fleet Telemetry Enterprise OS'],
    certifications: ['ANSI/RIA R15.08 Type 2', 'SOC 2 Type II Certified', 'UL 1740 Compliance Pending'],
    demoSlot: '10:00 AM Daily • Demo Cage Alpha',
    specSheetFile: 'Figure-02-Commercial-Deployment-Guide.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-sage)',
  },
  {
    id: 'ex-03',
    name: 'NVIDIA Robotics & Omniverse Labs',
    category: 'Silicon & Spatial Computing',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-sv',
    pavilionName: 'Silicon Valley AI Vanguard',
    booth: 'Hall A • Booth A-14 (Island Pavilion)',
    floorPlanId: 'A-14',
    city: 'Santa Clara, CA',
    country: 'United States',
    description:
      'Full-stack hardware acceleration platforms for physical AI, Isaac Sim synthetic data pipelines, Jetson Thor 2,000 TFLOPS edge compute modules, and Project GR00T foundation models.',
    products: ['Jetson Thor Embedded Edge Rig', 'Isaac Lab Reinforcement Pipeline', 'Project GR00T Foundation Weights'],
    certifications: ['AEC-Q100 Automotive Grade', 'ISO 26262 ASIL-D Ready', 'FCC Class B Commercial'],
    demoSlot: '01:00 PM Daily • Omniverse Stage',
    specSheetFile: 'NVIDIA-Jetson-Thor-Architecture-Brief.pdf',
    leadStatus: 'VIP Meeting Suite Active',
    accent: 'var(--status-available)',
  },
  {
    id: 'ex-04',
    name: 'Boston Dynamics',
    category: 'Mobile Manipulation Systems',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-sv',
    pavilionName: 'Silicon Valley AI Vanguard',
    booth: 'Hall A • Booth A-22 (Island Pavilion)',
    floorPlanId: 'A-22',
    city: 'Waltham, MA',
    country: 'United States',
    description:
      'All-electric Atlas humanoid and Spot fleet automation delivering real-world industrial autonomy in automotive manufacturing plants, petrochemical facilities, and nuclear decommissioning.',
    products: ['Electric Atlas Industrial Prototype', 'Spot Enterprise Robot v4.2', 'Orbit Fleet Management Cloud'],
    certifications: ['ISO 3691-4 Industrial Autonomous Vehicles', 'ATEX Zone 2 Certified', 'CE Machinery Directive'],
    demoSlot: '11:30 AM Daily • Main Arena Ring',
    specSheetFile: 'Electric-Atlas-Field-Evaluation-Report.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-camel)',
  },
  {
    id: 'ex-05',
    name: 'Agility Robotics',
    category: 'Warehouse Bipedal Systems',
    tier: 'Gold Pavilion',
    pavilionId: 'pav-sv',
    pavilionName: 'Silicon Valley AI Vanguard',
    booth: 'Hall A • Booth A-05 (Corner Pavilion)',
    floorPlanId: 'A-05',
    city: 'Corvallis, OR',
    country: 'United States',
    description:
      'Digit humanoid logistics robots operating in active commercial distribution centers, moving totes from vertical shelf to autonomous mobile robots (AMRs) with zero infrastructure retooling.',
    products: ['Digit v4 Commercial Unit', 'Agility Arc Cloud Fleet Director', 'Dock-to-Rack Autonomous Pipeline'],
    certifications: ['OSHA Compliant Collaborative Operation', 'UL 3100 Certified', 'CE Compliant'],
    demoSlot: '02:00 PM Daily • Concourse Logistics Deck',
    specSheetFile: 'Agility-Digit-v4-Logistics-TCO-Analysis.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-primary)',
  },
  {
    id: 'ex-06',
    name: 'Sanctuary Cognitive Systems',
    category: 'General Purpose Tele-Humanoids',
    tier: 'Gold Pavilion',
    pavilionId: 'pav-sv',
    pavilionName: 'Silicon Valley AI Vanguard',
    booth: 'Hall B • Booth B-22 (Standard Inline)',
    floorPlanId: 'B-22',
    city: 'Vancouver, Canada',
    country: 'Canada',
    description:
      'Phoenix humanoid robot equipped with carbon-fiber dexterous hands with 20 degrees of freedom, piloted via telepresence and imitation learning with sub-15ms haptic force feedback.',
    products: ['Phoenix Gen 7 Humanoid', 'Carbon Robotic Hands (20 DoF)', 'Imitation AI Synthetic Tele-Pipeline'],
    certifications: ['ISO 13482 Personal Care Robot Safety', 'CSA Certified', 'IEEE Haptics Standard Compliant'],
    demoSlot: '03:45 PM Daily • Sanctuary Tele-Booth',
    specSheetFile: 'Sanctuary-Phoenix-Dexterous-Hands-Spec.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-sage)',
  },
  {
    id: 'ex-07',
    name: 'KUKA Robotics AG',
    category: 'Heavy Industrial & Automotive',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-de',
    pavilionName: 'German Automation Consortium',
    booth: 'Hall B • Booth B-04 (Heavy Machinery Island)',
    floorPlanId: 'B-04',
    city: 'Augsburg, Germany',
    country: 'Germany',
    description:
      'World leader in industrial automation, flexible production cells, high-payload robotic articulated arms, and automated guided vehicles for tier-1 automotive manufacturing plants.',
    products: ['KR QUANTEC 300kg Articulated Arm', 'KMP 1500P Autonomous Heavy Carrier', 'iiQKA.OS Ecosystem'],
    certifications: ['DIN EN ISO 9001 / 14001', 'TÜV Rheinland Safety Integrity SIL 3', 'CE Machinery Directive'],
    demoSlot: '03:15 PM Daily • Heavy Cage Beta',
    specSheetFile: 'KUKA-KR-QUANTEC-Heavy-Series-Technical.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-primary)',
  },
  {
    id: 'ex-08',
    name: 'Fanuc Corporation',
    category: 'Collaborative & Articulated Robotics',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-jp',
    pavilionName: 'Japan Advanced Robotics',
    booth: 'Hall A • Booth A-18 (Grand Pavilion)',
    floorPlanId: 'A-18',
    city: 'Yamanashi, Japan',
    country: 'Japan',
    description:
      'Pioneering ultra-reliable CNC machines, yellow articulated industrial robot arms, and collaborative CRX series capable of 8 years zero maintenance in harsh fabrication environments.',
    products: ['CRX-25iA Collaborative Robot', 'M-2000iA/2300 Super Heavy Lifter', 'FANUC ZDT (Zero Down Time) Cloud'],
    certifications: ['JIS B 8433-1 Safety Standards', 'ISO 13849-1 Category 4 PLe', 'CE Certified'],
    demoSlot: '10:45 AM Daily • Fanuc Precision Arena',
    specSheetFile: 'Fanuc-CRX-25iA-Collaborative-Brochure.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-camel)',
  },
  {
    id: 'ex-09',
    name: '1X Technologies',
    category: 'Humanoid & Quadruped Robotics',
    tier: 'Gold Pavilion',
    pavilionId: 'pav-uk',
    pavilionName: 'UK & Nordic DeepTech',
    booth: 'Hall B • Booth B-12 (Corner Pavilion)',
    floorPlanId: 'B-12',
    city: 'Moss, Norway & Sunnyvale, CA',
    country: 'Norway / USA',
    description:
      'Developer of NEO, the lightweight bio-inspired bipedal humanoid engineered with soft organic actuators, designed to operate safely directly alongside human workers.',
    products: ['NEO Commercial Bipedal Humanoid', 'EVE Wheeled Manipulation Rig', 'Tendon Direct-Drive Motors'],
    certifications: ['ISO 13482 Human Interactive Robot Safety', 'CE Compliant', 'RoHS Green Material'],
    demoSlot: '02:30 PM Daily • Nordic Tech Pavilion',
    specSheetFile: '1X-NEO-Bio-Inspired-Biped-Overview.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-sage)',
  },
  {
    id: 'ex-10',
    name: 'Siemens Industrial Edge',
    category: 'Silicon & Spatial Computing',
    tier: 'Platinum Anchor',
    pavilionId: 'pav-de',
    pavilionName: 'German Automation Consortium',
    booth: 'Hall B • Booth B-08 (Centerpiece Island)',
    floorPlanId: 'B-08',
    city: 'Munich, Germany',
    country: 'Germany',
    description:
      'Industrial IoT architecture, SINUMERIK ONE digital twin controllers, and edge AI runtime layers integrating real-time telemetry from shop-floor robots to enterprise ERPs.',
    products: ['Industrial Edge Runtime v3.4', 'SINUMERIK ONE Digital Twin', 'SIMATIC IPC520A AI Edge Gateway'],
    certifications: ['IEC 62443 Industrial Cybersecurity', 'ISO 27001 Certified', 'UL 61010 Industrial Safety'],
    demoSlot: '01:30 PM Daily • Siemens Automation Lab',
    specSheetFile: 'Siemens-Edge-AI-Controller-Datasheet.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--status-available)',
  },
  {
    id: 'ex-11',
    name: 'Apptronik Inc.',
    category: 'Autonomous AI Workers',
    tier: 'Gold Pavilion',
    pavilionId: 'pav-sv',
    pavilionName: 'Silicon Valley AI Vanguard',
    booth: 'Hall A • Booth A-28 (Standard Inline)',
    floorPlanId: 'A-28',
    city: 'Austin, TX',
    country: 'United States',
    description:
      'Creators of Apollo, a general-purpose humanoid designed to work in human-designed spaces with modular payloads, hot-swappable batteries, and force-controlled actuators.',
    products: ['Apollo Humanoid Commercial Rig', 'Modular Swappable Battery Cart', 'Perception Stack SDK'],
    certifications: ['ANSI/RIA R15.08 Industrial Standard', 'FCC Class A Certified', 'CE Mark Applied'],
    demoSlot: '04:00 PM Daily • Demo Cage Alpha',
    specSheetFile: 'Apptronik-Apollo-Humanoid-Datasheet.pdf',
    leadStatus: 'Instant 1-Tap NFC Lead Retrieval Active',
    accent: 'var(--color-primary)',
  },
  {
    id: 'ex-12',
    name: 'Oxford Quantum Circuits & BioRobotics',
    category: 'Silicon & Spatial Computing',
    tier: 'Innovation Vanguard',
    pavilionId: 'pav-uk',
    pavilionName: 'UK & Nordic DeepTech',
    booth: 'Hall B • Booth B-21 (Vanguard Hub)',
    floorPlanId: 'B-21',
    city: 'Oxford, United Kingdom',
    country: 'United Kingdom',
    description:
      'Coaxial quantum computing architectures and micro-fluidic robotic sample manipulators for molecular crystallography and real-time drug candidate optimization.',
    products: ['Toshiko 32-Qubit Cryogenic Rig', 'Quantum-Classical Hybrid Co-Processor', 'Ultra-Cold Micromanipulator'],
    certifications: ['ISO 9001 Quality Management', 'UKAS Calibration Accredited', 'CE Certified'],
    demoSlot: '12:00 PM Daily • DeepTech Arena',
    specSheetFile: 'OQC-Quantum-Robotics-Whitepaper-2026.pdf',
    leadStatus: 'VIP Meeting Suite Active',
    accent: 'var(--color-sage)',
  },
];

const CATEGORIES = [
  'All Categories',
  'Humanoid & Quadruped Robotics',
  'Autonomous AI Workers',
  'Silicon & Spatial Computing',
  'Heavy Industrial & Automotive',
  'Warehouse Bipedal Systems',
];

export default function ExhibitorsPage() {
  const navigate = useNavigate();
  const { authenticated, user } = useAuthSession();
  const [exhibitors, setExhibitors] = useState(EXHIBITORS_DATA);
  const [selectedPavilion, setSelectedPavilion] = useState('pav-all');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const meetingModal = useRequestModalMachine();
  const rfpModal = useRequestModalMachine();
  const modalTimerRef = useRef(null);
  const [meetingForm, setMeetingForm] = useState({
    attendeeName: user?.name || 'Delegate Inquiry',
    company: user?.company || 'Partner Organization',
    time: 'Day 1 (Oct 14): 02:00 PM - 02:30 PM (Hospitality Suite)',
    topic: 'Fleet procurement inquiry for bipedal manipulation units.',
  });

  // RFP state
  const [rfpBudget, setRfpBudget] = useState('$500,000 - $2,000,000');
  const [rfpTimeline, setRfpTimeline] = useState('Q1 2027 Commercial Pilot');
  const [rfpOfficer, setRfpOfficer] = useState(user?.name ? `${user.name} (${user.email})` : 'Procurement Representative');
  const [rfpScope, setRfpScope] = useState('Looking for technical demo and partner evaluation.');

  const activeMeetingExhibitor = meetingModal.state.target;
  const meetingBooked = meetingModal.state.status === 'succeeded';
  const meetingSubmitting = meetingModal.state.status === 'submitting';

  const activeRfpExhibitor = rfpModal.state.target;
  const rfpSubmitted = rfpModal.state.status === 'succeeded';
  const rfpSubmitting = rfpModal.state.status === 'submitting';

  useEffect(() => {
    return () => {
      if (modalTimerRef.current) clearTimeout(modalTimerRef.current);
    };
  }, []);

  // Details & Spec Sheet download status
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState('');

  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  useEffect(() => {
    let isMounted = true;

    const fetchExhibitors = async () => {
      try {
        const res = await api.exhibitors.getAll();
        if (isMounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
          const normalized = res.data
            .filter((ex) => ex.status !== 'rejected')
            .map((ex) => ({
              ...ex,
              id: ex._id || ex.id,
              name: ex.company || ex.name,
              products: ex.products || [],
              certifications: ex.certifications || ['ISO 10218 Verified'],
              pavilionName: ex.pavilionName || 'Silicon Valley AI Vanguard',
              pavilionId: ex.pavilionId || 'pav-sv',
            }));
          if (normalized.length > 0) setExhibitors(normalized);
        }
      } catch {
      } finally {
        if (isMounted) setDataLoaded(true);
      }
    };

    void fetchExhibitors();
    const unsubscribe = onExhibitorChanged(() => {
      void fetchExhibitors();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const categoryOptions = [
    'All Categories',
    ...new Set([
      ...CATEGORIES.slice(1),
      ...exhibitors.map((ex) => ex.category).filter(Boolean),
    ]),
  ];

  const resolveExhibitorHallUrl = (ex) => {
    const hallSrc = `${ex?.hall || ''} ${ex?.booth || ''} ${ex?.floorPlanId || ''}`;
    if (/hall\s*b|B-\d+/i.test(hallSrc)) {
      return `/floor-plan?hall=${encodeURIComponent('Hall B (Autonomous Mobility)')}`;
    }
    if (/hall\s*c|C-\d+/i.test(hallSrc)) {
      return `/floor-plan?hall=${encodeURIComponent('Hall C (Edge AI)')}`;
    }
    return `/floor-plan?hall=${encodeURIComponent('Hall A (Robotics)')}`;
  };

  const filteredExhibitors = exhibitors.filter((ex) => {
    const matchesPavilion = selectedPavilion === 'pav-all' || ex.pavilionId === selectedPavilion;
    const matchesCat = selectedCategory === 'All Categories' || ex.category === selectedCategory;
    const matchesSearch =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.booth.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.products.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesPavilion && matchesCat && matchesSearch;
  });

  const handleBookMeeting = async () => {
    if (!authenticated) {
      meetingModal.close();
      navigate('/login', { state: { from: '/exhibitors' } });
      return;
    }
    if (meetingSubmitting || meetingBooked || !activeMeetingExhibitor) return;
    meetingModal.submit();

    try {
      const res = await api.meetings.create({
        exhibitorName: activeMeetingExhibitor.name,
        booth: activeMeetingExhibitor.booth,
        attendeeName: meetingForm.attendeeName || user?.name,
        company: meetingForm.company || user?.company,
        email: user?.email,
        time: meetingForm.time,
        topic: meetingForm.topic,
        type: 'meeting',
      });
      if (res?.success === false) {
        meetingModal.fail(res.message || 'Unable to book meeting.');
        return;
      }
    } catch {
      meetingModal.fail('Server unreachable. Unable to book meeting.');
      return;
    }

    const ref = `B2B-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    meetingModal.succeed({ ref });
    modalTimerRef.current = setTimeout(() => {
      meetingModal.close();
    }, 2000);
  };

  const handleSubmitRfp = async (e) => {
    e.preventDefault();
    if (!authenticated) {
      rfpModal.close();
      navigate('/login', { state: { from: '/exhibitors' } });
      return;
    }
    if (rfpSubmitting || rfpSubmitted || !activeRfpExhibitor) return;
    rfpModal.submit();

    try {
      const res = await api.meetings.create({
        exhibitorName: activeRfpExhibitor.name,
        booth: activeRfpExhibitor.booth,
        attendeeName: rfpOfficer || user?.name,
        company: user?.company || 'Enterprise Procurement Delegation',
        email: user?.email,
        time: rfpTimeline,
        topic: rfpScope,
        budget: rfpBudget,
        timeline: rfpTimeline,
        type: 'rfp',
      });
      if (res?.success === false) {
        rfpModal.fail(res.message || 'Unable to submit RFP.');
        return;
      }
    } catch {
      rfpModal.fail('Server unreachable. Unable to submit RFP.');
      return;
    }

    const ref = `RFP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    rfpModal.succeed({ ref });
    modalTimerRef.current = setTimeout(() => {
      rfpModal.close();
    }, 2200);
  };

  const handleDownloadSpecSheet = (exhibitor) => {
    downloadPdfDocument({
      filename: exhibitor.specSheetFile || `${exhibitor.name.replace(/\s+/g, '_')}_SpecSheet.pdf`,
      title: `EventSphere Exhibitor Technical Spec - ${exhibitor.name}`,
      subtitle: `${exhibitor.booth || 'Booth TBD'} | ${exhibitor.pavilionName || 'Expo Delegation'} | ${exhibitor.tier || 'Exhibitor'}`,
      lines: [
        exhibitor.description || '',
        '',
        'PRODUCTS & HARDWARE SYSTEMS:',
        ...(exhibitor.products || []).map((p, i) => `  ${i + 1}. ${p}`),
        '',
        'CERTIFICATIONS & COMPLIANCE:',
        ...(exhibitor.certifications || []).map((c) => `  - ${c}`),
        '',
        `LIVE DEMO SCHEDULE: ${exhibitor.demoSlot || 'Daily Pavilion Demo'}`,
        'LEAD RETRIEVAL: NFC ISO/IEC 14443 Type A | Revolving TOTP QR | Sub-180ms Handshake',
      ],
    });

    setDownloadSuccessMessage(`Downloaded official PDF spec sheet for ${exhibitor.name}`);
    setTimeout(() => setDownloadSuccessMessage(''), 3500);
  };

  if (showSkeleton) {
    return <DirectoryPageSkeleton statCount={4} filterRows={2} cardCount={6} hasBottomBanner />;
  }

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Toast notification for downloads */}
      {downloadSuccessMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-sidebar border border-status-available text-ink-primary shadow-2xl backdrop-blur-md animate-fade-in">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span className="text-xs font-mono">{downloadSuccessMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faStore} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
              Exhibitor Directory
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Exhibitor Marketplace &{' '}
            <span className="text-brand-deep">
              Hardware Roster
            </span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans leading-relaxed">
            Connect with 340+ robotics and AI companies. View specs, request proposals, or book meetings.
          </p>
        </div>

        {/* Global Macro Telemetry Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Exhibitors</span>
              <FontAwesomeIcon icon={faBuilding} className="text-brand-deep" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">340+</div>
            <div className="text-xs font-sans text-brand-deep mt-1">100% Allocated</div>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Pavilions</span>
              <FontAwesomeIcon icon={faGlobe} className="text-bronze-ink" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">4 Zones</div>
            <div className="text-xs font-sans text-ink-secondary mt-1">US, JP, DE & UK</div>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>B2B Pipeline</span>
              <FontAwesomeIcon icon={faChartLine} className="text-brand-deep" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">$1.42B</div>
            <div className="text-xs font-sans text-brand-deep mt-1">Estimated Deals</div>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Lead Scan</span>
              <FontAwesomeIcon icon={faBolt} className="text-coral-ink" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">&lt; 1.0s</div>
            <div className="text-xs font-sans text-bronze-ink mt-1">1-Tap NFC Sync</div>
          </div>
        </div>

        {/* Live Hardware Demo Schedule Ribbon */}
        <div className="mb-6 p-4 rounded-2xl bg-sidebar/90 border border-subtle/80 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 mb-3 border-b border-subtle/50 pb-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              <span className="text-xs font-sans uppercase tracking-wider text-ink-primary font-bold">
                Today's Live Demos
              </span>
            </div>
            <span className="text-xs font-sans text-brand-deep font-medium">4 Scheduled</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LIVE_DEMOS.map((demo, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-app border border-subtle/60 hover:border-brand/50 transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] text-ink-secondary mb-1">
                  <span className="font-mono text-brand-deep font-bold">{demo.time}</span>
                  <span className="text-[10px] font-sans bg-surface px-1.5 py-0.5 rounded text-bronze-ink">
                    {demo.location.split('(')[0].trim()}
                  </span>
                </div>
                <div className="text-sm font-bold text-ink-primary font-display">{demo.company}</div>
                <div className="text-xs font-sans text-ink-secondary truncate">{demo.rig}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Compact Pavilion Filter Chips */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {PAVILIONS_DATA.map((pav) => {
              const pavCount =
                pav.id === 'pav-all'
                  ? exhibitors.length
                  : exhibitors.filter((ex) => ex.pavilionId === pav.id).length;
              return (
                <button
                  key={pav.id}
                  onClick={() => setSelectedPavilion(pav.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-sans font-medium transition-all border cursor-pointer flex items-center gap-2 ${
                    selectedPavilion === pav.id
                      ? 'bg-brand text-on-brand border-brand font-semibold shadow-sm'
                      : 'bg-sidebar border-subtle/70 text-ink-secondary hover:text-ink-primary hover:border-brand/40'
                  }`}
                >
                  <span>{pav.name}</span>
                  <span className="text-[10px] font-mono opacity-80">{pavCount}</span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-sans text-ink-secondary">
            Showing <strong className="font-mono text-ink-primary">{filteredExhibitors.length}</strong> exhibitors
          </span>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-sidebar/90 border border-subtle/70 p-4 rounded-2xl mb-8 shadow-xl backdrop-blur-md">
          <div className="relative w-full md:w-96">
            <FontAwesomeIcon icon={faSearch} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search company, product, or booth..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-app border border-subtle text-sm text-ink-primary placeholder-ink-secondary/70 focus:outline-none focus:border-brand font-sans"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-1 md:pb-0">
            {categoryOptions.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-brand text-on-brand font-semibold shadow-sm'
                    : 'bg-surface text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Exhibitors Grid (Minimal Name Card -> Click Opens Animated Modal) */}
        <div className="perf-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {filteredExhibitors.map((ex) => (
            <EntityModalCard
              key={ex.id}
              title={ex.name}
              leading={
                <div className="w-9 h-9 rounded-xl bg-surface border border-subtle/75 flex items-center justify-center font-bold font-display text-sm text-ink-primary shrink-0">
                  {ex.name.charAt(0)}
                </div>
              }
              cardClassName="bg-sidebar/95 hover:border-brand/60 p-4 shadow-lg"
              modalClassName="md:max-w-xl"
              renderContent={() => (
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-app border border-subtle flex items-center justify-center font-bold font-display text-xl text-ink-primary shrink-0">
                        {ex.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold font-display text-ink-primary">{ex.name}</h3>
                        <p className="text-xs font-sans text-ink-secondary">
                          {ex.booth} • {ex.city}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-sans font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                        ex.tier === 'Platinum Anchor'
                          ? 'bg-brand/15 border-brand text-brand-deep'
                          : ex.tier === 'Gold Pavilion'
                          ? 'bg-camel/15 border-camel text-coral-ink'
                          : 'bg-sage/15 border-sage text-bronze-ink'
                      }`}
                    >
                      {ex.tier.split(' ')[0]}
                    </span>
                  </div>

                  <p className="text-sm font-sans text-ink-secondary leading-relaxed mb-5">
                    {ex.description}
                  </p>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-sans font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                        Hardware & Systems
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {ex.products.map((prod, idx) => (
                          <span key={idx} className="text-xs font-sans px-2.5 py-1 rounded-lg bg-app text-ink-primary border border-subtle/75">
                            {prod}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-sans font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                        Certifications
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {ex.certifications.map((cert, idx) => (
                          <span key={idx} className="text-xs font-sans px-2.5 py-1 rounded-lg bg-app text-brand-deep border border-status-available/30 flex items-center gap-1.5">
                            <FontAwesomeIcon icon={faCertificate} className="text-[10px]" />
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-3 rounded-xl bg-app border border-subtle/75 text-xs font-sans text-ink-secondary">
                      <FontAwesomeIcon icon={faVideo} className="text-brand-deep" />
                      <span>Live Demo: <strong className="text-ink-primary">{ex.demoSlot}</strong></span>
                    </div>
                  </div>
                </div>
              )}
              renderFooter={(close) => (
                <>
                  <button
                    type="button"
                    onClick={() => handleDownloadSpecSheet(ex)}
                    className="py-2 px-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-ink-primary flex items-center gap-1.5 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faFilePdf} className="text-brand-deep" />
                    <span>Specs PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      close();
                      if (user?.name) {
                        setRfpOfficer((prev) =>
                          prev === 'Procurement Representative' ? `${user.name} (${user.email})` : prev
                        );
                      }
                      rfpModal.open(ex);
                    }}
                    className="py-2 px-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-bronze-ink flex items-center gap-1.5 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faDollarSign} />
                    <span>RFP</span>
                  </button>

                  <Link
                    to={resolveExhibitorHallUrl(ex)}
                    onClick={close}
                    className="py-2 px-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary text-xs font-sans font-medium flex items-center gap-1.5"
                  >
                    <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep" />
                    <span>Floor Plan</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      close();
                      if (user) {
                        setMeetingForm((prev) => ({
                          ...prev,
                          attendeeName:
                            prev.attendeeName === 'Delegate Inquiry'
                              ? user.name || prev.attendeeName
                              : prev.attendeeName,
                          company:
                            prev.company === 'Partner Organization'
                              ? user.company || prev.company
                              : prev.company,
                        }));
                      }
                      meetingModal.open(ex);
                    }}
                    className="py-2 px-3.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faHandshake} />
                    <span>Book B2B</span>
                  </button>
                </>
              )}
            />
          ))}
        </div>

        {/* Empty Search Result */}
        {filteredExhibitors.length === 0 && (
          <div className="p-12 text-center rounded-2xl bg-sidebar border border-subtle max-w-md mx-auto my-8">
            <FontAwesomeIcon icon={faStore} className="text-3xl text-ink-secondary mb-3" />
            <h3 className="text-lg font-bold font-display text-ink-primary">No Exhibitors Found</h3>
            <p className="text-sm text-ink-secondary mt-1 font-sans">
              Try adjusting your pavilion filter or search query.
            </p>
            <button
              onClick={() => {
                setSelectedPavilion('pav-all');
                setSelectedCategory('All Categories');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-brand text-on-brand font-semibold text-xs font-sans cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* B2B Executive Meeting Request Modal */}
      {activeMeetingExhibitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              onClick={meetingModal.close}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {meetingBooked ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-status-available/20 border border-status-available flex items-center justify-center text-brand-deep mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary">Meeting Requested!</h3>
                <p className="text-sm text-ink-secondary mt-2 font-sans max-w-sm">
                  Your B2B briefing with {activeMeetingExhibitor.name} is saved to your schedule.
                </p>
                <div className="mt-4 px-3 py-1.5 rounded bg-app text-xs font-mono text-bronze-ink border border-subtle/75">
                  Ref: {meetingModal.state.meta?.ref || 'B2B-2026-CONFIRMED'}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-sans uppercase tracking-wider text-brand-deep font-bold">
                    B2B Meeting Request
                  </span>
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary mb-1">
                  Meet {activeMeetingExhibitor.name}
                </h3>
                <p className="text-xs text-ink-secondary mb-6 font-sans">
                  {activeMeetingExhibitor.booth}
                </p>

                {meetingModal.state.error && (
                  <div className="mb-4 p-2.5 rounded-lg bg-status-danger/15 border border-status-danger/30 text-coral-ink text-xs font-sans">
                    {meetingModal.state.error}
                  </div>
                )}

                <div className="space-y-4 mb-6 font-sans">
                  <div>
                    <label className="block text-xs text-ink-secondary mb-1">Name & Title</label>
                    <input
                      type="text"
                      value={meetingForm.attendeeName}
                      onChange={(e) => setMeetingForm({ ...meetingForm, attendeeName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink-secondary mb-1">Company</label>
                    <input
                      type="text"
                      value={meetingForm.company}
                      onChange={(e) => setMeetingForm({ ...meetingForm, company: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink-secondary mb-1">Preferred Time Slot</label>
                    <select
                      value={meetingForm.time}
                      onChange={(e) => setMeetingForm({ ...meetingForm, time: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    >
                      <option>Day 1 (Oct 14): 02:00 PM - 02:30 PM (Hospitality Suite)</option>
                      <option>Day 1 (Oct 14): 04:30 PM - 05:00 PM (Booth Area)</option>
                      <option>Day 2 (Oct 15): 10:30 AM - 11:00 AM (Executive Lounge)</option>
                      <option>Day 2 (Oct 15): 03:00 PM - 03:30 PM (Hospitality Suite)</option>
                      <option>Day 3 (Oct 16): 11:00 AM - 11:30 AM (B2B Concourse)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-ink-secondary mb-1">Topic / Agenda</label>
                    <textarea
                      rows="3"
                      value={meetingForm.topic}
                      onChange={(e) => setMeetingForm({ ...meetingForm, topic: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/50">
                  <button
                    onClick={meetingModal.close}
                    className="px-4 py-2 rounded-lg text-xs font-sans text-ink-secondary hover:text-ink-primary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBookMeeting}
                    disabled={meetingSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <FontAwesomeIcon icon={faHandshake} />
                    <span>{meetingSubmitting ? 'Submitting...' : 'Confirm Request'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct RFP (Request for Proposal) Modal */}
      {activeRfpExhibitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              onClick={rfpModal.close}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {rfpSubmitted ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-sage/20 border border-sage flex items-center justify-center text-bronze-ink mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary">RFP Submitted!</h3>
                <p className="text-sm text-ink-secondary mt-2 font-sans max-w-sm">
                  Your proposal request has been sent to {activeRfpExhibitor.name}.
                </p>
                <div className="mt-4 px-3 py-1.5 rounded bg-app text-xs font-mono text-brand-deep border border-subtle/75">
                  Ref: {rfpModal.state.meta?.ref || 'RFP-2026-CONFIRMED'}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitRfp}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-sans uppercase tracking-wider text-bronze-ink font-bold">
                    Request for Proposal
                  </span>
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary mb-1">
                  RFP for {activeRfpExhibitor.name}
                </h3>
                <p className="text-xs text-ink-secondary mb-5 font-sans">
                  Systems: {activeRfpExhibitor.products.join(', ')}
                </p>

                {rfpModal.state.error && (
                  <div className="mb-4 p-2.5 rounded-lg bg-status-danger/15 border border-status-danger/30 text-coral-ink text-xs font-sans">
                    {rfpModal.state.error}
                  </div>
                )}

                <div className="space-y-4 mb-6 font-sans">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Budget</label>
                      <select
                        value={rfpBudget}
                        onChange={(e) => setRfpBudget(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-sage"
                      >
                        <option>$100,000 - $500,000</option>
                        <option>$500,000 - $2,000,000</option>
                        <option>$2,000,000 - $10,000,000</option>
                        <option>Enterprise ($10,000,000+)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Timeline</label>
                      <select
                        value={rfpTimeline}
                        onChange={(e) => setRfpTimeline(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-sage"
                      >
                        <option>Immediate (Q4 2026)</option>
                        <option>Q1 2027 Commercial Pilot</option>
                        <option>Q2-Q3 2027 Scale-Up</option>
                        <option>Long-term R&D Framework</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-ink-secondary mb-1">Contact Name & Email</label>
                    <input
                      type="text"
                      value={rfpOfficer}
                      onChange={(e) => setRfpOfficer(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-sage"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-ink-secondary mb-1">Scope & Requirements</label>
                    <textarea
                      rows="3"
                      value={rfpScope}
                      onChange={(e) => setRfpScope(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-sm text-ink-primary focus:outline-none focus:border-sage"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/50">
                  <button
                    type="button"
                    onClick={rfpModal.close}
                    className="px-4 py-2 rounded-lg text-xs font-sans text-ink-secondary hover:text-ink-primary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rfpSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-sage hover:bg-sage-hover text-on-sage font-semibold text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <FontAwesomeIcon icon={faDollarSign} />
                    <span>{rfpSubmitting ? 'Sending...' : 'Submit RFP'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
