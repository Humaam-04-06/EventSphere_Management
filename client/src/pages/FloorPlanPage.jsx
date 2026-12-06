import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuthSession } from '../lib/auth';
import { useRequestModalMachine } from '../lib/stateMachines';
import {
  faLayerGroup,
  faCircleCheck,
  faClock,
  faShieldHalved,
  faXmark,
  faRestroom,
  faTruck,
  faMugHot,
  faUtensils,
  faMicrophone,
  faHeartPulse,
  faElevator,
  faSliders,
  faBolt,
  faMicrochip,
  faRoute,
  faPlus,
  faPenToSquare,
  faTrashCan,
  faStore,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import {
  getSocket,
  joinExpoFloor,
  onBoothLocked,
  onBoothReleased,
  onBoothBooked,
  onBoothsChanged,
} from '../lib/socket';
import { usePageSkeleton } from '../lib/skeleton';
import { FloorPlanPageSkeleton } from '../components/skeletons/PageSkeletons';

const HALL_KEYS = [
  'Hall A (Robotics)',
  'Hall B (Autonomous Mobility)',
  'Hall C (Edge AI)',
  'Hall D (Other)',
];

const HALL_CONFIG = {
  'Hall A (Robotics)': {
    prefix: 'A',
    concourse: 'Moscone Center North • Level 2 Concourse',
    northHeader: 'Main Stage & Keynote Arena (North)',
    stageBanner: '▲ Main Stage & Keynote Auditorium ▲',
    southDock: '▼ Freight Dock 02 & Main Turnstiles ▼',
    floorLoad: '350 lbs/sq ft',
    marshallingGate: 'Gate 04',
    islands: [14, 15, 34, 35],
    corners: [1, 8, 41, 48],
    prices: { island: 12500, corner: 6800, standard: 4200 },
    power: {
      island: '100A 3-Phase + Dedicated Fiber',
      corner: '50A 208V Dual Drop + Fiber',
      standard: '30A 120V + Dual GigE Drops',
    },
    booked: {
      3: 'Unitree Robotics Inc.',
      7: 'Figure AI Corporation',
      18: 'Tesla Optimus Rig',
      22: 'Boston Dynamics',
      29: 'Fanuc Automation',
      40: 'ABB Robotics',
    },
    held: {
      5: 'Agility Robotics',
      14: 'NVIDIA Robotics Labs',
      27: 'Apptronik Systems',
    },
    amenities: [
      { icon: faMicrophone, name: 'Keynote Stage A', desc: 'Main Theater & AV Truss', color: 'var(--color-primary)' },
      { icon: faTruck, name: 'Freight Docks 01-08', desc: 'Direct Marshalling Ramp', color: 'var(--color-sage)' },
      { icon: faMugHot, name: 'VIP Lounge', desc: 'Hosted Barista & Meeting Pods', color: 'var(--color-camel)' },
      { icon: faRestroom, name: 'Restroom Concourse', desc: 'North & South Clusters', color: 'var(--text-secondary)' },
      { icon: faUtensils, name: 'Food Court Pavilion', desc: 'Executive Catering Bar', color: 'var(--status-available)' },
      { icon: faHeartPulse, name: 'Paramedic Station', desc: '24/7 First Aid Post', color: 'var(--status-danger)' },
      { icon: faElevator, name: 'Heavy Freight Lifts', desc: '5,000kg Capacity', color: 'var(--text-secondary)' },
      { icon: faShieldHalved, name: 'Enclave Turnstiles', desc: 'DESFire EV3 Gates', color: 'var(--status-available)' },
    ],
    moveInSchedule: [
      { phase: 'Heavy Machinery & Rigs', time: 'Day -3 (06:00 - 20:00)', rules: 'Crane & forklift marshalling via Gate 04' },
      { phase: 'Island Stand Builders', time: 'Day -2 (08:00 - 22:00)', rules: 'Contractor badge & truss load check' },
      { phase: 'In-Line Booth Setup', time: 'Day -1 (08:00 - 18:00)', rules: 'Final actuator cage safety check' },
      { phase: 'Safety Sign-off', time: 'Day -1 (19:00)', rules: 'Required before public doors open' },
    ],
  },
  'Hall B (Autonomous Mobility)': {
    prefix: 'B',
    concourse: 'Moscone Center West • Heavy Bay & Track Deck',
    northHeader: 'Autonomous Track & Fleet Telemetry Deck (West)',
    stageBanner: '▲ Live Autonomous Vehicle & Drone Arena ▲',
    southDock: '▼ Heavy Marshalling Apron B1-B6 & EV Charging ▼',
    floorLoad: '650 lbs/sq ft',
    marshallingGate: 'Freight Gate 11',
    islands: [11, 12, 27, 28, 43, 44],
    corners: [1, 8, 9, 16, 41, 48],
    prices: { island: 14000, corner: 7200, standard: 4600 },
    power: {
      island: '150A 480V Industrial + Fiber',
      corner: '60A 208V + Fleet Telemetry Drop',
      standard: '50A 208V Dual Drop + Telemetry',
    },
    booked: {
      4: 'KUKA Robotics AG',
      8: 'Waymo Via Freight',
      12: '1X Technologies',
      19: 'Aurora Innovation',
      22: 'Sanctuary Cognitive Systems',
      31: 'Kodiak Robotics',
      38: 'Gatik Autonomy',
      46: 'Waabi Freight Labs',
    },
    held: {
      11: 'Zoox Mobility',
      33: 'Torc Robotics',
    },
    amenities: [
      { icon: faRoute, name: 'Autonomous Track B', desc: 'Live Lidar & Fleet Proving Loop', color: 'var(--color-primary)' },
      { icon: faBolt, name: '480V EV Charging Bay', desc: 'High-Voltage Breaker Spine', color: 'var(--color-camel)' },
      { icon: faTruck, name: 'Cargo Apron B1-B6', desc: '18-Wheeler Drive-In Access', color: 'var(--color-sage)' },
      { icon: faMicrophone, name: 'Telemetry Control', desc: 'V2X Fleet Dispatch Desk', color: 'var(--status-available)' },
      { icon: faElevator, name: 'Dual Gantry Cranes', desc: '12-Ton Overhead Hoists', color: 'var(--text-secondary)' },
      { icon: faHeartPulse, name: 'Hazmat & Safety Post', desc: 'Battery Thermal Response Team', color: 'var(--status-danger)' },
      { icon: faRestroom, name: 'West Concourse Facilities', desc: 'Driver & Exhibitor Restrooms', color: 'var(--text-secondary)' },
      { icon: faShieldHalved, name: 'Dock Security Gate', desc: 'Plate Recognition Ingress', color: 'var(--status-available)' },
    ],
    moveInSchedule: [
      { phase: 'Autonomous Fleet Roll-In', time: 'Day -3 (05:00 - 18:00)', rules: 'Escorted flatbeds via Freight Gate 11' },
      { phase: '480V Breaker Energizing', time: 'Day -2 (07:00 - 19:00)', rules: 'Master electrician lockout sign-off' },
      { phase: 'Track Boundary Calibration', time: 'Day -1 (09:00 - 17:00)', rules: 'RF spectrum & RTK GPS lock test' },
      { phase: 'Dynamic Perimeter Audit', time: 'Day -1 (20:00)', rules: 'Required before live track runs' },
    ],
  },
  'Hall C (Edge AI)': {
    prefix: 'C',
    concourse: 'Moscone Center South • Silicon & Compute Enclave',
    northHeader: 'Neural Silicon Theater & Clean Compute Spine (South)',
    stageBanner: '▲ Neural Inference Theater & Photonics Lab ▲',
    southDock: '▼ South Express Loading Dock & Fiber Vault ▼',
    floorLoad: '250 lbs/sq ft',
    marshallingGate: 'South Dock 02',
    islands: [13, 21, 22, 30],
    corners: [1, 8, 17, 24, 41, 48],
    prices: { island: 11800, corner: 6400, standard: 3900 },
    power: {
      island: 'Liquid-Cooled 100A + 10Gbps Optical',
      corner: '50A Clean UPS + Dual 10GbE',
      standard: '30A Clean UPS + Dual 10GbE',
    },
    booked: {
      2: 'Tenstorrent Silicon',
      6: 'Cerebras Systems',
      13: 'Groq Inference Labs',
      21: 'Qualcomm AI Stack',
      28: 'Hailo Edge Vision',
      36: 'Axelera AI',
      42: 'Etched Transformer ASIC',
    },
    held: {
      10: 'SiFive Compute',
      22: 'SambaNova Edge',
      39: 'd-Matrix Photonics',
    },
    amenities: [
      { icon: faMicrochip, name: 'Silicon Theater C', desc: 'Architecture & Benchmark Stage', color: 'var(--color-primary)' },
      { icon: faBolt, name: 'Liquid Cooling Spine', desc: 'CDU Loops & Clean UPS Feeds', color: 'var(--color-sage)' },
      { icon: faMugHot, name: 'Founders Briefing Lounge', desc: 'VC & OEM Deal Rooms', color: 'var(--color-camel)' },
      { icon: faShieldHalved, name: '10Gbps Fiber Vault', desc: 'Redundant Dark Fiber Uplinks', color: 'var(--status-available)' },
      { icon: faUtensils, name: 'South Mezzanine Bistro', desc: 'All-Day Espresso & Dining', color: 'var(--status-available)' },
      { icon: faHeartPulse, name: 'First Aid Desk', desc: 'South Atrium Medical Post', color: 'var(--status-danger)' },
      { icon: faElevator, name: 'ESD-Safe Freight Lifts', desc: 'Clean Rack Delivery Only', color: 'var(--text-secondary)' },
      { icon: faRestroom, name: 'South Atrium Restrooms', desc: 'Accessible Express Concourse', color: 'var(--text-secondary)' },
    ],
    moveInSchedule: [
      { phase: 'Server Rack & CDU Drop', time: 'Day -3 (08:00 - 20:00)', rules: 'ESD-protected elevator via South Dock 02' },
      { phase: 'Optical Fiber Patching', time: 'Day -2 (08:00 - 20:00)', rules: '10GbE patch & clean UPS load test' },
      { phase: 'Acoustic Pod Staging', time: 'Day -1 (09:00 - 18:00)', rules: 'Live cluster thermal check' },
      { phase: 'Network Failover Sign-off', time: 'Day -1 (18:30)', rules: 'NOC verification before keynote' },
    ],
  },
  'Hall D (Other)': {
    prefix: 'D',
    concourse: 'Moscone Pavilion East • Multi-Sector & Custom Categories',
    northHeader: 'Multi-Sector Innovation Stage & Custom Showcase Arena (East)',
    stageBanner: '▲ Gaming, CleanTech, XR & Open Partner Arena ▲',
    southDock: '▼ East Freight Entrance & Modular Crate Bays D1-D4 ▼',
    floorLoad: '300 lbs/sq ft',
    marshallingGate: 'East Gate 07',
    islands: [12, 13, 36, 37],
    corners: [1, 8, 25, 32, 41, 48],
    prices: { island: 10500, corner: 5800, standard: 3500 },
    power: {
      island: '100A Dual-Voltage + 10Gbps Fiber',
      corner: '50A Clean Drop + Fiber',
      standard: '30A Standard + Dual GigE',
    },
    booked: {
      3: 'Unity Spatial Studio',
      9: 'Solaris CleanTech Grid',
      12: 'QuantumBio Analytics',
      20: 'Aether AR Displays',
      28: 'NovaGrid Storage',
      37: 'Nexus Cyber Enclave',
    },
    held: {
      13: 'Horizon XR Media',
      31: 'Orbital SaaS',
    },
    amenities: [
      { icon: faLayerGroup, name: 'Innovation Stage D', desc: 'Gaming, XR & Partner Keynotes', color: 'var(--color-primary)' },
      { icon: faMicrochip, name: 'XR & Interactive Lab', desc: 'Low-Latency Display & VR Bays', color: 'var(--color-sage)' },
      { icon: faMugHot, name: 'Partner Creator Lounge', desc: 'Custom Category Networking Bar', color: 'var(--color-camel)' },
      { icon: faBolt, name: 'CleanTech Power Spine', desc: 'Modular 50A & 100A Feeds', color: 'var(--status-available)' },
      { icon: faUtensils, name: 'East Garden Cafe', desc: 'All-Day Street Market Seating', color: 'var(--status-available)' },
      { icon: faHeartPulse, name: 'Medical & Safety Desk', desc: 'East Atrium First Aid Post', color: 'var(--status-danger)' },
      { icon: faElevator, name: 'East Freight Lifts', desc: 'Pallet & Demo Crate Lift', color: 'var(--text-secondary)' },
      { icon: faRestroom, name: 'East Pavilion Restrooms', desc: 'Accessible Atrium Facilities', color: 'var(--text-secondary)' },
    ],
    moveInSchedule: [
      { phase: 'Modular Booth Freight Drop', time: 'Day -3 (08:00 - 19:00)', rules: 'Pallet & crate drop via East Gate 07' },
      { phase: 'AV & Rigging Setup', time: 'Day -2 (08:00 - 21:00)', rules: 'Lighting & multi-screen LED check' },
      { phase: 'Demo Station Testing', time: 'Day -1 (09:00 - 18:00)', rules: 'Bandwidth & interactive demo verification' },
      { phase: 'Floor Walkthrough', time: 'Day -1 (18:30)', rules: 'Final fire lane clearance check' },
    ],
  },
};

function formatBoothTypeLabel(rawType) {
  if (rawType === 'island') return 'Grand Island (20x20)';
  if (rawType === 'corner') return 'Corner Pavilion (15x15)';
  return 'Standard Inline (10x10)';
}

function getDefaultBoothDimensions(rawType) {
  if (rawType === 'island') return '20ft × 20ft (400 sq ft)';
  if (rawType === 'corner') return '15ft × 15ft (225 sq ft)';
  return '10ft × 10ft (100 sq ft)';
}

function mapApiBooth(b, fallbackHall) {
  const rawType = b.type === 'island' || b.type === 'corner' ? b.type : 'standard';
  return {
    id: b.boothNumber,
    backendId: b._id,
    hall: b.hall || fallbackHall,
    number: b.boothNumber,
    rawType,
    type: formatBoothTypeLabel(rawType),
    dimensions: b.dimensions || getDefaultBoothDimensions(rawType),
    power: b.power,
    price: b.price,
    status: b.status,
    heldBy: b.heldCompanyName || b.heldBy || null,
    holdRemainingSeconds:
      b.status === 'held' && b.holdExpiresAt
        ? Math.max(0, Math.floor((new Date(b.holdExpiresAt) - new Date()) / 1000))
        : b.status === 'held'
        ? 480
        : 0,
    bookedCompany: b.bookedCompany || null,
  };
}

function buildFallbackBooths(hallKey) {
  const cfg = HALL_CONFIG[hallKey] || HALL_CONFIG['Hall A (Robotics)'];
  const islandSet = new Set(cfg.islands);
  const cornerSet = new Set(cfg.corners);

  return Array.from({ length: 48 }, (_, i) => {
    const num = i + 1;
    const isIsland = islandSet.has(num);
    const isCorner = !isIsland && cornerSet.has(num);
    const kind = isIsland ? 'island' : isCorner ? 'corner' : 'standard';
    const bookedCompany = cfg.booked[num] || null;
    const heldBy = bookedCompany ? null : cfg.held[num] || null;
    const padded = num < 10 ? `0${num}` : `${num}`;
    const boothCode = `${cfg.prefix}-${padded}`;

    return {
      id: boothCode,
      number: boothCode,
      hall: hallKey,
      rawType: kind,
      type: formatBoothTypeLabel(kind),
      dimensions: getDefaultBoothDimensions(kind),
      power: cfg.power[kind],
      price: cfg.prices[kind],
      status: bookedCompany ? 'booked' : heldBy ? 'held' : 'available',
      heldBy,
      holdRemainingSeconds: heldBy ? 480 : 0,
      bookedCompany,
    };
  });
}

const UTILITY_ADDONS = [
  { id: 'power-100a', name: '100A 3-Phase Power Drop', price: 1850, default: false },
  { id: 'fiber-1g', name: '1Gbps Dedicated Fiber + IP', price: 950, default: true },
  { id: 'truss-rig', name: 'Overhead Truss Rigging', price: 2400, default: false },
  { id: 'lead-scanner', name: 'NFC Lead Scanners (2x)', price: 450, default: true },
  { id: 'furniture-pack', name: 'Executive Furniture Pack', price: 1200, default: false },
];

function formatCompactCompany(name) {
  const clean = String(name || '')
    .replace(/\b(Inc\.|Corporation|Corp\.|LLC|Labs|Robotics|Systems|AG|AI)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const base = clean || String(name || 'Booked');
  return base.length > 9 ? `${base.slice(0, 8)}..` : base;
}

const normalizeHallKey = (rawHall) => {
  if (!rawHall) return '';
  if (HALL_KEYS.includes(rawHall)) return rawHall;
  if (/hall\s*d/i.test(rawHall)) return 'Hall D (Other)';
  return '';
};

export default function FloorPlanPage() {
  const navigate = useNavigate();
  const { authenticated, user } = useAuthSession();
  const isAdmin = user?.role === 'admin';
  const canBookBooths = user?.role === 'exhibitor' || user?.role === 'admin';
  const activeCompanyName = user?.company || user?.name || 'Your Company';

  const [searchParams] = useSearchParams();
  const initialHallParam = normalizeHallKey(searchParams.get('hall'));
  const startingHall = initialHallParam || HALL_KEYS[0];

  const [activeHall, setActiveHall] = useState(startingHall);
  const currentHallConfig = useMemo(
    () => HALL_CONFIG[activeHall] || HALL_CONFIG[HALL_KEYS[0]],
    [activeHall]
  );
  const [booths, setBooths] = useState(() => buildFallbackBooths(startingHall));
  const [selectedBooth, setSelectedBooth] = useState(() => {
    const initial = buildFallbackBooths(startingHall);
    return canBookBooths ? initial[0] : initial.find((b) => b.status === 'booked') || initial[0];
  });
  const [exhibitorsList, setExhibitorsList] = useState([]);
  const [exhibitorAssignment, setExhibitorAssignment] = useState(null);
  const autoSwitchedHallRef = useRef(Boolean(initialHallParam));
  const [filterType, setFilterType] = useState('all');

  const assignedHall =
    user?.role === 'exhibitor' ? normalizeHallKey(exhibitorAssignment?.hall) : '';
  const isOtherHallLocked = Boolean(assignedHall && activeHall !== assignedHall);
  const allocatedBoothCode =
    user?.role === 'exhibitor' &&
    exhibitorAssignment?.floorPlanId &&
    exhibitorAssignment.floorPlanId !== 'TBD'
      ? exhibitorAssignment.floorPlanId
      : '';
  const isSecondBoothLocked = Boolean(
    allocatedBoothCode && allocatedBoothCode !== selectedBooth?.number
  );
  const bookingModal = useRequestModalMachine();
  const bookingTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [showMoveIn, setShowMoveIn] = useState(false);

  const handleSelectHall = (hall) => {
    if (hall === activeHall) return;
    const nextFallback = buildFallbackBooths(hall);
    setActiveHall(hall);
    setFilterType('all');
    setBooths(nextFallback);
    setSelectedBooth(
      canBookBooths ? nextFallback[0] : nextFallback.find((b) => b.status === 'booked') || nextFallback[0]
    );
  };

  const bookingModalOpen = bookingModal.state.status !== 'closed';
  const bookedSuccess = bookingModal.state.status === 'succeeded';
  const bookingSubmitting = bookingModal.state.status === 'submitting';

  useEffect(() => {
    return () => {
      if (bookingTimerRef.current) clearTimeout(bookingTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Utility Addons State
  const [selectedAddons, setSelectedAddons] = useState(['fiber-1g', 'lead-scanner']);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleAddon = (addonId) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const calculatedTotal =
    (selectedBooth?.price || 0) +
    selectedAddons.reduce((acc, id) => {
      const item = UTILITY_ADDONS.find((a) => a.id === id);
      return acc + (item ? item.price : 0);
    }, 0);

  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  // Load current exhibitor's assigned hall/booth when signed in as Exhibitor
  useEffect(() => {
    if (!authenticated || user?.role !== 'exhibitor') return;
    let mounted = true;
    api.exhibitors
      .getMine()
      .then((res) => {
        if (!mounted || !res?.success || !res?.data) return;
        const mine = res.data;
        setExhibitorAssignment(mine);
        const normalizedMineHall = normalizeHallKey(mine.hall);
        if (!autoSwitchedHallRef.current && normalizedMineHall) {
          autoSwitchedHallRef.current = true;
          const nextFallback = buildFallbackBooths(normalizedMineHall);
          setActiveHall(normalizedMineHall);
          setFilterType('all');
          setBooths(nextFallback);
          setSelectedBooth(nextFallback[0]);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [authenticated, user?.role]);

  // Initial load from backend API (MongoDB / Shared Runtime Store)
  useEffect(() => {
    let isMounted = true;
    const fetchBooths = async () => {
      try {
        const [boothRes, exhRes] = await Promise.all([
          api.booths.getAll({ hall: activeHall }),
          api.exhibitors.getAll().catch(() => null),
        ]);
        if (exhRes?.success && Array.isArray(exhRes.data) && isMounted) {
          setExhibitorsList(exhRes.data);
        }
        if (boothRes && boothRes.success && Array.isArray(boothRes.data) && boothRes.data.length > 0 && isMounted) {
          const mapped = boothRes.data.map((b) => mapApiBooth(b, activeHall));
          setBooths(mapped);
          setSelectedBooth((prev) => {
            const existing = prev ? mapped.find((m) => m.id === prev.id) : null;
            if (existing) return existing;
            return canBookBooths
              ? mapped[0]
              : mapped.find((m) => m.status === 'booked') || mapped[0];
          });
        }
      } catch {
        // Keeps current hall fallback booths if backend unreachable
      } finally {
        if (isMounted) setDataLoaded(true);
      }
    };
    fetchBooths();
    return () => {
      isMounted = false;
    };
  }, [activeHall, canBookBooths]);

  // Connect to live WebSocket room for current hall
  useEffect(() => {
    joinExpoFloor('default', activeHall);

    const matchesCurrentHall = (data) => !data?.hall || data.hall === activeHall;

    const unsubLock = onBoothLocked((data) => {
      if (!matchesCurrentHall(data)) return;
      const applyLock = (b) =>
        b.number === data.boothNumber || b.id === data.boothNumber
          ? { ...b, status: 'held', heldBy: data.heldBy, holdRemainingSeconds: 600 }
          : b;
      setBooths((prev) => prev.map(applyLock));
      setSelectedBooth((prev) => (prev ? applyLock(prev) : prev));
    });

    const unsubRelease = onBoothReleased((data) => {
      if (!matchesCurrentHall(data)) return;
      const applyRelease = (b) =>
        b.number === data.boothNumber || b.id === data.boothNumber
          ? { ...b, status: 'available', heldBy: null, holdRemainingSeconds: 0, bookedCompany: null }
          : b;
      setBooths((prev) => prev.map(applyRelease));
      setSelectedBooth((prev) => (prev ? applyRelease(prev) : prev));
    });

    const unsubBook = onBoothBooked((data) => {
      if (!matchesCurrentHall(data)) return;
      const applyBook = (b) =>
        b.number === data.boothNumber || b.id === data.boothNumber
          ? { ...b, status: 'booked', bookedCompany: data.bookedCompany, heldBy: null, holdRemainingSeconds: 0 }
          : b;
      setBooths((prev) => prev.map(applyBook));
      setSelectedBooth((prev) => (prev ? applyBook(prev) : prev));
    });

    const unsubChanged = onBoothsChanged(async (data) => {
      if (!matchesCurrentHall(data)) return;
      try {
        const res = await api.booths.getAll({ hall: activeHall });
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((b) => mapApiBooth(b, activeHall));
          setBooths(mapped);
          setSelectedBooth((prev) => mapped.find((m) => m.id === prev?.id) || mapped[0]);
        }
      } catch {
        // Ignore transient refetch failure on socket notification
      }
    });

    return () => {
      unsubLock();
      unsubRelease();
      unsubBook();
      unsubChanged();
      getSocket().emit('leave_expo_floor', { expoId: 'default', hall: activeHall });
    };
  }, [activeHall]);

  // Live Mutex Hold Countdown (no-op return prev when no booth is currently held)
  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setBooths((prev) => {
        if (!prev.some((b) => b.status === 'held')) return prev;
        return prev.map((b) => {
          if (b.status === 'held' && b.holdRemainingSeconds > 0) {
            return { ...b, holdRemainingSeconds: b.holdRemainingSeconds - 1 };
          }
          if (b.status === 'held' && b.holdRemainingSeconds <= 0) {
            return { ...b, status: 'available', heldBy: null, holdRemainingSeconds: 0 };
          }
          return b;
        });
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Admin booth CRUD modal state
  const [showBoothEditor, setShowBoothEditor] = useState(false);
  const [editingBoothTarget, setEditingBoothTarget] = useState(null);
  const [boothFormError, setBoothFormError] = useState('');
  const [boothFormSaving, setBoothFormSaving] = useState(false);
  const [boothForm, setBoothForm] = useState({
    boothNumber: 'A-49',
    hall: startingHall,
    type: 'standard',
    dimensions: getDefaultBoothDimensions('standard'),
    power: HALL_CONFIG[startingHall].power.standard,
    price: HALL_CONFIG[startingHall].prices.standard,
  });

  const openCreateBoothModal = () => {
    const prefix = currentHallConfig.prefix || 'A';
    const maxNum = booths.reduce((acc, b) => {
      const m = String(b.number || '').match(/-(\d+)$/);
      return m ? Math.max(acc, Number(m[1])) : acc;
    }, 48);
    const nextNum = maxNum + 1;
    const suggested = `${prefix}-${nextNum < 10 ? `0${nextNum}` : nextNum}`;

    setEditingBoothTarget(null);
    setBoothFormError('');
    setBoothForm({
      boothNumber: suggested,
      hall: activeHall,
      type: 'standard',
      dimensions: getDefaultBoothDimensions('standard'),
      power: currentHallConfig.power.standard,
      price: currentHallConfig.prices.standard,
    });
    setShowBoothEditor(true);
  };

  const openEditBoothModal = (booth) => {
    if (!booth) return;
    setEditingBoothTarget(booth);
    setBoothFormError('');
    setBoothForm({
      boothNumber: booth.number,
      hall: booth.hall || activeHall,
      type: booth.rawType || 'standard',
      dimensions: booth.dimensions || getDefaultBoothDimensions(booth.rawType || 'standard'),
      power: booth.power || currentHallConfig.power[booth.rawType || 'standard'],
      price: booth.price ?? currentHallConfig.prices[booth.rawType || 'standard'],
    });
    setShowBoothEditor(true);
  };

  const handleBoothTypeChange = (nextType) => {
    if (!editingBoothTarget) {
      setBoothForm((prev) => ({
        ...prev,
        type: nextType,
        dimensions: getDefaultBoothDimensions(nextType),
        power: currentHallConfig.power[nextType] || prev.power,
        price: currentHallConfig.prices[nextType] ?? prev.price,
      }));
      return;
    }
    setBoothForm((prev) => ({ ...prev, type: nextType }));
  };

  const handleSaveBoothForm = async (e) => {
    e.preventDefault();
    if (!isAdmin || boothFormSaving) return;
    setBoothFormError('');
    setBoothFormSaving(true);

    const payload = {
      boothNumber: boothForm.boothNumber.trim().toUpperCase(),
      hall: boothForm.hall,
      type: boothForm.type,
      dimensions: boothForm.dimensions.trim(),
      power: boothForm.power.trim(),
      price: Number(boothForm.price),
    };

    try {
      const res = editingBoothTarget
        ? await api.booths.update(editingBoothTarget.backendId || editingBoothTarget.id, payload)
        : await api.booths.create(payload);

      if (!res?.success) {
        setBoothFormError(res?.message || 'Unable to save booth changes.');
        return;
      }

      const savedUiBooth = mapApiBooth(res.data, payload.hall);
      if (editingBoothTarget) {
        if (savedUiBooth.hall === activeHall) {
          setBooths((prev) =>
            prev.map((b) => (b.id === editingBoothTarget.id || b.backendId === editingBoothTarget.backendId ? savedUiBooth : b))
          );
          setSelectedBooth(savedUiBooth);
        } else {
          setBooths((prev) => {
            const next = prev.filter((b) => b.id !== editingBoothTarget.id);
            setSelectedBooth(next[0] || null);
            return next;
          });
        }
        showToast(`Updated ${savedUiBooth.number} specs & pricing.`);
      } else {
        if (savedUiBooth.hall === activeHall) {
          setBooths((prev) => [...prev, savedUiBooth]);
          setSelectedBooth(savedUiBooth);
        }
        showToast(`Added ${savedUiBooth.number} to ${savedUiBooth.hall}.`);
      }

      setShowBoothEditor(false);
      setEditingBoothTarget(null);
    } catch {
      setBoothFormError('Server unreachable. Unable to save booth.');
    } finally {
      setBoothFormSaving(false);
    }
  };

  const handleAdminReleaseBooth = async (booth) => {
    if (!isAdmin || !booth || booth.status === 'available') return;
    try {
      const res = await api.booths.release(booth.backendId || booth.id, { hall: activeHall });
      if (!res?.success) {
        showToast(res?.message || 'Unable to release booth.');
        return;
      }
      const releasedUi = mapApiBooth(res.data, activeHall);
      setBooths((prev) => prev.map((b) => (b.id === booth.id ? releasedUi : b)));
      setSelectedBooth(releasedUi);
      showToast(`Booth ${booth.number} released back to Available inventory.`);
    } catch {
      showToast('Server unreachable. Unable to release booth.');
    }
  };

  const handleAdminDeleteBooth = async (booth) => {
    if (!isAdmin || !booth) return;
    try {
      const res = await api.booths.remove(booth.backendId || booth.id, { hall: activeHall });
      if (!res?.success) {
        showToast(res?.message || 'Unable to delete booth.');
        return;
      }
      setBooths((prev) => {
        const next = prev.filter((b) => b.id !== booth.id);
        setSelectedBooth(next[0] || null);
        return next;
      });
      showToast(`Deleted Booth ${booth.number} from ${activeHall}.`);
    } catch {
      showToast('Server unreachable. Unable to delete booth.');
    }
  };
  const [bookingContact, setBookingContact] = useState({
    company: user?.company || user?.name || '',
    email: user?.email || '',
  });

  const openBookingModal = (booth) => {
    if (!canBookBooths) {
      showToast('Booth reservations require a verified Exhibitor or Organizer account.');
      return;
    }
    setBookingContact({
      company: user?.company || user?.name || '',
      email: user?.email || '',
    });
    bookingModal.open(booth);
  };

  const handleHoldBooth = async (booth) => {
    if (booth.status !== 'available') return;
    if (!authenticated || !canBookBooths) {
      showToast('Booth holds are restricted to verified Exhibitor accounts.');
      if (!authenticated) navigate('/login', { state: { from: '/floor-plan' } });
      return;
    }

    try {
      const res = await api.booths.hold(booth.backendId || booth.id, {
        company: activeCompanyName,
        hall: activeHall,
      });
      if (!res?.success) {
        showToast(res?.message || 'Unable to engage booth hold.');
        return;
      }
    } catch {
      showToast('Unable to reach booking lock server.');
      return;
    }

    setBooths((prev) =>
      prev.map((b) =>
        b.id === booth.id
          ? { ...b, status: 'held', heldBy: activeCompanyName, holdRemainingSeconds: 600 }
          : b
      )
    );
    setSelectedBooth((prev) => ({
      ...prev,
      status: 'held',
      heldBy: activeCompanyName,
      holdRemainingSeconds: 600,
    }));
    showToast(`10-Minute Hold engaged on Booth ${booth.number}!`);
  };

  const handleConfirmReservation = async () => {
    if (!authenticated) {
      bookingModal.close();
      showToast('Sign in as an Exhibitor or Organizer to confirm booth reservations.');
      navigate('/login', { state: { from: '/floor-plan' } });
      return;
    }
    if (bookingSubmitting || bookedSuccess) return;
    const submittedCompany = bookingContact.company.trim() || activeCompanyName;
    bookingModal.submit();

    let allocatedCompany = submittedCompany;
    try {
      const res = await api.booths.reserve(selectedBooth.backendId || selectedBooth.id, {
        company: submittedCompany,
        email: bookingContact.email.trim() || user?.email,
        hall: activeHall,
      });
      if (!res?.success) {
        bookingModal.fail(res?.message || 'Unable to confirm booth reservation.');
        showToast(res?.message || 'Unable to confirm booth reservation.');
        return;
      }
      allocatedCompany = res.data?.bookedCompany || submittedCompany;
    } catch {
      bookingModal.fail('Reservation failed. Please verify connection.');
      showToast('Reservation failed. Please verify connection.');
      return;
    }

    bookingModal.succeed();

    setBooths((prev) =>
      prev.map((b) =>
        b.id === selectedBooth.id
          ? { ...b, status: 'booked', bookedCompany: allocatedCompany, holdRemainingSeconds: 0 }
          : b
      )
    );

    const confirmedNumber = selectedBooth.number;
    bookingTimerRef.current = setTimeout(() => {
      bookingModal.close();
      setSelectedBooth((prev) => ({
        ...prev,
        status: 'booked',
        bookedCompany: allocatedCompany,
        holdRemainingSeconds: 0,
      }));
      showToast(`Booth ${confirmedNumber} successfully confirmed and allocated!`);
    }, 1500);
  };

  // Filter booths
  const filteredBooths = booths.filter((b) => {
    if (filterType === 'booked') return b.status === 'booked';
    if (filterType === 'available') return b.status === 'available';
    if (filterType === 'island') return b.type.includes('Island');
    if (filterType === 'corner') return b.type.includes('Corner');
    if (filterType === 'inline') return b.type.includes('Inline');
    return true;
  });

  const bookedBoothsInHall = useMemo(
    () => booths.filter((b) => b.status === 'booked' && b.bookedCompany),
    [booths]
  );

  const matchedExhibitor = useMemo(() => {
    if (!selectedBooth?.bookedCompany) return null;
    const target = selectedBooth.bookedCompany.toLowerCase();
    return (
      exhibitorsList.find(
        (ex) =>
          String(ex.company || ex.name || '').toLowerCase() === target ||
          String(ex.booth || '').toLowerCase().includes(String(selectedBooth.number || '').toLowerCase())
      ) || null
    );
  }, [selectedBooth, exhibitorsList]);

  if (showSkeleton) {
    return <FloorPlanPageSkeleton />;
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
        {/* Header Title & Hall Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-subtle text-xs font-sans font-medium text-ink-secondary mb-3">
              <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep" />
              <span>
                {canBookBooths
                  ? 'Live Floor Plan • 10-Min Hold'
                  : 'Interactive Venue Map • Exhibitor Locator'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-ink-primary">
              {activeHall}
            </h1>
            <p className="text-sm text-ink-secondary mt-1 font-sans">
              {currentHallConfig.concourse}
            </p>
          </div>

          {/* Hall Switcher Tabs & Admin Add Booth */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap items-center gap-2 bg-sidebar p-1.5 rounded-xl border border-subtle">
              {HALL_KEYS.map((hall) => (
                <button
                  key={hall}
                  type="button"
                  onClick={() => handleSelectHall(hall)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
                    activeHall === hall
                      ? 'bg-brand text-on-brand shadow-sm font-semibold'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {hall}
                </button>
              ))}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={openCreateBoothModal}
                className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                <span>Add Booth</span>
              </button>
            )}
          </div>
        </div>

        {/* 1. Compact Venue Landmarks Strip */}
        <div className="mb-5 p-3 rounded-2xl bg-sidebar/90 border border-subtle/70 shadow-lg backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-sans font-semibold text-ink-primary px-1">
            Hall Landmarks:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {currentHallConfig.amenities.map((amenity, idx) => (
              <span
                key={idx}
                title={amenity.desc}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-app border border-subtle/75 text-xs font-sans text-ink-secondary"
              >
                <FontAwesomeIcon icon={amenity.icon} style={{ color: amenity.color }} className="w-3 h-3" />
                <span className="text-ink-primary font-medium">{amenity.name}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 2. Legend & Booth Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-sidebar/90 border border-subtle/70 p-3.5 rounded-xl mb-6 text-xs font-sans backdrop-blur-md">
          {/* Status Indicators */}
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-status-available border border-status-available" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-status-pending border border-status-pending animate-pulse" />
              <span>Held (10m)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-surface-hover border border-subtle" />
              <span>Booked</span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-app p-1 rounded-xl border border-subtle">
            {[
              { id: 'all', label: `All ${booths.length}` },
              { id: 'booked', label: 'Exhibitors' },
              { id: 'available', label: 'Available' },
              { id: 'island', label: 'Island' },
              { id: 'corner', label: 'Corner' },
              { id: 'inline', label: 'Inline' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
                  filterType === f.id
                    ? 'bg-surface text-ink-primary border border-brand font-semibold'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Main Floor Plan & Inspector Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Main 2D Interactive Grid (2 Cols) */}
          <div className="lg:col-span-2 rounded-2xl bg-surface-deep border border-subtle/80 p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-subtle/50 text-xs font-sans text-ink-secondary">
                <span className="flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-status-available" />
                  {currentHallConfig.northHeader}
                </span>
                <span className="font-mono">{filteredBooths.length} Booths</span>
              </div>

              {/* Stage Rig Bar */}
              <div className="w-full h-8 rounded-lg bg-gradient-to-r from-surface via-surface-hover to-surface border border-subtle/75 flex items-center justify-center text-[11px] font-sans font-semibold tracking-wider uppercase text-ink-secondary mb-6 select-none">
                {currentHallConfig.stageBanner}
              </div>

              {/* Booths Matrix (6 rows x 8 cols) */}
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-3 select-none">
                {filteredBooths.map((booth) => {
                  const isSelected = selectedBooth?.id === booth.id;
                  let bgClass =
                    'bg-status-available/15 border-status-available/40 text-brand-deep hover:border-status-available';
                  if (booth.status === 'held') {
                    bgClass =
                      'bg-status-pending/20 border-status-pending/60 text-coral-ink hover:border-status-pending animate-pulse';
                  } else if (booth.status === 'booked') {
                    bgClass =
                      'bg-surface border-subtle hover:border-brand/60 text-ink-primary';
                  }

                  if (isSelected) {
                    bgClass += ' ring-2 ring-brand ring-offset-2 ring-offset-surface-deep';
                  }

                  const tileSublabel =
                    booth.status === 'booked'
                      ? formatCompactCompany(booth.bookedCompany)
                      : booth.status === 'held'
                      ? 'Held'
                      : canBookBooths
                      ? `$${booth.price / 1000}k`
                      : booth.rawType === 'island'
                      ? 'Island'
                      : booth.rawType === 'corner'
                      ? 'Corner'
                      : 'Open';

                  const tileTitle =
                    booth.status === 'booked' && booth.bookedCompany
                      ? `${booth.number} — Reserved by ${booth.bookedCompany}`
                      : booth.status === 'held' && booth.heldBy
                      ? `${booth.number} — Held by ${booth.heldBy}`
                      : `${booth.number} — ${booth.type}`;

                  return (
                    <button
                      key={booth.id}
                      type="button"
                      title={tileTitle}
                      onClick={() => setSelectedBooth(booth)}
                      className={`h-16 sm:h-20 rounded-xl border flex flex-col items-center justify-center p-1 transition-all cursor-pointer relative ${bgClass}`}
                    >
                      <span className="text-xs sm:text-sm font-bold font-mono">{booth.number}</span>
                      <span
                        className={`text-[9px] font-mono truncate max-w-full px-0.5 ${
                          booth.status === 'booked' ? 'text-brand-deep font-semibold opacity-95' : 'opacity-80'
                        }`}
                      >
                        {tileSublabel}
                      </span>
                      {booth.status === 'held' && (
                        <span className="absolute bottom-1 text-[8px] font-mono text-coral-ink">
                          {Math.floor(booth.holdRemainingSeconds / 60)}:
                          {(booth.holdRemainingSeconds % 60).toString().padStart(2, '0')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* South Entrance Freight Dock Bar */}
            <div className="w-full h-8 rounded-lg bg-sidebar border border-dashed border-subtle flex items-center justify-center text-[11px] font-sans uppercase tracking-wide text-ink-secondary/75 mt-6 select-none">
              {currentHallConfig.southDock}
            </div>
          </div>

          {/* Booth Inspector & Addon Configurator Sidebar (1 Col) */}
          <div className="rounded-2xl bg-sidebar border border-subtle/80 p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-subtle/50 mb-4">
                <div>
                  <span className="text-[11px] font-sans font-medium uppercase tracking-wider text-ink-secondary">
                    Selected Booth
                  </span>
                  <h3 className="text-2xl font-bold font-display text-ink-primary mt-0.5">
                    Booth {selectedBooth.number}
                  </h3>
                </div>

                {canBookBooths ? (
                  <div className="text-right">
                    <span className="text-xl font-bold font-mono text-brand-deep">
                      ${selectedBooth.price.toLocaleString()}
                    </span>
                    <span className="block text-[11px] font-sans text-ink-secondary">Base fee</span>
                  </div>
                ) : (
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-sans font-semibold border ${
                      selectedBooth.status === 'booked'
                        ? 'bg-brand/15 border-brand/40 text-brand-deep'
                        : selectedBooth.status === 'held'
                        ? 'bg-status-pending/15 border-status-pending/40 text-coral-ink'
                        : 'bg-surface border-subtle text-ink-secondary'
                    }`}
                  >
                    {selectedBooth.status === 'booked'
                      ? 'Exhibitor Pavilion'
                      : selectedBooth.status === 'held'
                      ? 'Pending Hold'
                      : 'Open Floor Slot'}
                  </span>
                )}
              </div>

              {/* Status / Reserved Company Box */}
              <div className="mb-4">
                {selectedBooth.status === 'available' && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-status-available/15 text-brand-deep text-xs font-sans font-semibold border border-status-available/30">
                    <FontAwesomeIcon icon={faCircleCheck} />
                    <span>{canBookBooths ? 'Available for Booking' : 'Unassigned Open Space'}</span>
                  </div>
                )}
                {selectedBooth.status === 'held' && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-status-pending/15 text-coral-ink text-xs font-sans font-semibold border border-status-pending/30">
                    <FontAwesomeIcon icon={faClock} />
                    <span>
                      Held{selectedBooth.heldBy ? ` by ${selectedBooth.heldBy}` : ''} (
                      <span className="font-mono">
                        {Math.floor(selectedBooth.holdRemainingSeconds / 60)}:
                        {(selectedBooth.holdRemainingSeconds % 60).toString().padStart(2, '0')}
                      </span>{' '}
                      left)
                    </span>
                  </div>
                )}
                {selectedBooth.status === 'booked' && (
                  <div className="p-3.5 rounded-xl bg-app border border-brand/35">
                    <div className="flex items-center gap-2 text-[11px] font-sans uppercase tracking-wider text-brand-deep font-semibold mb-1">
                      <FontAwesomeIcon icon={faStore} />
                      <span>Reserved Company</span>
                    </div>
                    <p className="text-base font-bold font-display text-ink-primary">
                      {selectedBooth.bookedCompany || 'Verified Exhibitor'}
                    </p>
                    {matchedExhibitor && (
                      <div className="mt-2 pt-2 border-t border-subtle/50 space-y-1.5 text-xs font-sans">
                        {matchedExhibitor.category && (
                          <p className="text-ink-secondary">
                            Sector: <span className="text-ink-primary font-medium">{matchedExhibitor.category}</span>
                          </p>
                        )}
                        {matchedExhibitor.demoSlot && (
                          <p className="text-ink-secondary">
                            Live Demo: <span className="text-brand-deep font-mono">{matchedExhibitor.demoSlot}</span>
                          </p>
                        )}
                        {Array.isArray(matchedExhibitor.products) && matchedExhibitor.products.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {matchedExhibitor.products.slice(0, 3).map((prod, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-surface border border-subtle text-[11px] text-ink-secondary"
                              >
                                {prod}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Base Specifications */}
              <div className="space-y-2 text-xs font-sans pb-4 border-b border-subtle/50 mb-4">
                <div className="flex justify-between gap-2">
                  <span className="text-ink-secondary">Category</span>
                  <span className="text-ink-primary font-medium text-right">{selectedBooth.type}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-ink-secondary">Size</span>
                  <span className="text-ink-primary font-mono font-medium text-right">{selectedBooth.dimensions}</span>
                </div>
                {canBookBooths ? (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="text-ink-secondary">Power Feed</span>
                      <span className="text-ink-primary font-mono font-medium text-right">{selectedBooth.power}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-ink-secondary">Floor Load</span>
                      <span className="text-brand-deep font-mono font-medium text-right">{currentHallConfig.floorLoad}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-secondary">Hall Zone</span>
                    <span className="text-ink-primary font-medium text-right">{activeHall}</span>
                  </div>
                )}
              </div>

              {canBookBooths ? (
                <>
                  {/* 4. Technical Utility Add-On Configurator (Exhibitor / Admin Only) */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-sans font-bold text-ink-primary flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faSliders} className="text-brand-deep" />
                        <span>Utilities & Add-ons</span>
                      </span>
                      <span className="text-[11px] font-sans text-ink-secondary">Optional</span>
                    </div>

                    <div className="space-y-2">
                      {UTILITY_ADDONS.map((addon) => {
                        const isChecked = selectedAddons.includes(addon.id);
                        return (
                          <label
                            key={addon.id}
                            onClick={() => toggleAddon(addon.id)}
                            className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-sans cursor-pointer transition-all ${
                              isChecked
                                ? 'bg-surface border-brand text-ink-primary'
                                : 'bg-app border-subtle text-ink-secondary hover:text-ink-primary'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}}
                                className="accent-brand"
                              />
                              <span className="text-xs font-medium">{addon.name}</span>
                            </div>
                            <span className="text-xs font-mono font-bold text-brand-deep">
                              +${addon.price}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dynamic Investment Total */}
                  <div className="mt-4 p-3 rounded-xl bg-app border border-subtle flex items-center justify-between text-xs font-sans">
                    <span className="text-ink-secondary font-medium">Total</span>
                    <span className="text-base font-bold font-mono text-ink-primary">${calculatedTotal.toLocaleString()}</span>
                  </div>
                </>
              ) : (
                <div className="p-3.5 rounded-xl bg-app border border-subtle/80 text-xs font-sans text-ink-secondary leading-relaxed">
                  {selectedBooth.status === 'booked' ? (
                    <span>
                      Visit <strong className="text-ink-primary">{selectedBooth.bookedCompany}</strong> on the concourse floor or open the Exhibitor Directory to request a 1:1 meeting.
                    </span>
                  ) : (
                    <span>
                      This booth space is currently unassigned. Commercial pricing and booth reservations are shown to verified Exhibitor accounts.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              {canBookBooths ? (
                <>
                  {isOtherHallLocked ? (
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-status-danger/10 border border-status-danger/35 text-xs font-sans text-coral-ink leading-relaxed">
                        Your organization is assigned to <strong>{assignedHall}</strong>. You cannot reserve booths in {activeHall}.
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectHall(assignedHall)}
                        className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all cursor-pointer"
                      >
                        Go to Assigned Hall ({assignedHall.split(' (')[0]}) →
                      </button>
                    </div>
                  ) : isSecondBoothLocked ? (
                    <div className="p-3 rounded-xl bg-app border border-brand/40 text-xs font-sans text-ink-secondary leading-relaxed">
                      Your organization is already allocated <strong className="text-brand-deep font-mono">Booth {allocatedBoothCode}</strong>. Contact an organizer to relocate your assigned booth.
                    </div>
                  ) : (
                    <>
                      {selectedBooth.status === 'available' && (
                        <>
                          <button
                            onClick={() => handleHoldBooth(selectedBooth)}
                            className="w-full py-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans text-ink-primary font-semibold transition-all cursor-pointer"
                          >
                            Hold for 10 Min
                          </button>
                          <button
                            onClick={() => openBookingModal(selectedBooth)}
                            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
                          >
                            Reserve {selectedBooth.number} (${calculatedTotal.toLocaleString()}) →
                          </button>
                        </>
                      )}

                      {selectedBooth.status === 'held' && (
                        <button
                          onClick={() => openBookingModal(selectedBooth)}
                          className="w-full py-3.5 rounded-xl bg-camel hover:bg-camel text-on-camel font-sans font-semibold text-xs transition-all shadow-xl shadow-camel/25 active:scale-95 cursor-pointer"
                        >
                          Checkout Booth ({selectedBooth.number}) →
                        </button>
                      )}

                      {selectedBooth.status === 'booked' && (
                        <button
                          disabled
                          className="w-full py-3 rounded-xl bg-surface border border-subtle text-xs font-sans text-ink-muted cursor-not-allowed"
                        >
                          Booked by {selectedBooth.bookedCompany}
                        </button>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  {selectedBooth.status === 'booked' ? (
                    <button
                      type="button"
                      onClick={() => navigate('/exhibitors')}
                      className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>View Exhibitor Directory</span>
                      <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                    </button>
                  ) : !authenticated ? (
                    <button
                      type="button"
                      onClick={() => navigate('/login', { state: { from: '/floor-plan' } })}
                      className="w-full py-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary font-sans font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Exhibitor? Sign In to Reserve Booths</span>
                      <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 text-brand-deep" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setFilterType('booked')}
                        className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Show Booked Exhibitors on Map</span>
                        <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/become-exhibitor')}
                        className="w-full py-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary font-sans font-medium text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Want to exhibit? Apply Here →</span>
                      </button>
                    </>
                  )}
                </>
              )}

              {isAdmin && (
                <div className="pt-3 mt-3 border-t border-subtle/60 space-y-2">
                  <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-bronze-ink">
                    Admin Controls
                  </div>
                  {(selectedBooth.status === 'booked' || selectedBooth.status === 'held') && (
                    <button
                      type="button"
                      onClick={() => handleAdminReleaseBooth(selectedBooth)}
                      className="w-full py-2.5 rounded-xl bg-surface hover:bg-status-danger/15 border border-status-danger/40 text-coral-ink text-xs font-sans font-semibold transition-colors cursor-pointer"
                    >
                      Release {selectedBooth.number} Back to Available
                    </button>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditBoothModal(selectedBooth)}
                      className="flex-1 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary text-xs font-sans font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <FontAwesomeIcon icon={faPenToSquare} className="w-3 h-3 text-bronze-ink" />
                      <span>Edit Specs / Price</span>
                    </button>
                    {selectedBooth.status === 'available' && (
                      <button
                        type="button"
                        onClick={() => handleAdminDeleteBooth(selectedBooth)}
                        className="px-3 py-2 rounded-xl bg-surface hover:bg-status-danger/15 border border-subtle hover:border-status-danger/40 text-ink-secondary hover:text-coral-ink text-xs font-sans transition-colors cursor-pointer flex items-center gap-1"
                        title="Delete Available Booth Slot"
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5. Role-Specific Hall Footer: Move-in Schedule (Exhibitor/Admin) OR Quick Exhibitor Locator (Attendee/Visitor) */}
        {canBookBooths ? (
          <div className="rounded-2xl bg-sidebar border border-subtle p-5 sm:p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Freight & Move-in Schedule
                </h2>
                <p className="text-xs text-ink-secondary font-sans mt-0.5">
                  Max floor load: <span className="font-mono text-ink-primary font-medium">{currentHallConfig.floorLoad}</span> • Marshalling via <span className="text-bronze-ink font-medium">{currentHallConfig.marshallingGate}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoveIn((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-xl bg-app hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-ink-primary cursor-pointer w-fit"
              >
                {showMoveIn ? 'Hide Schedule' : 'View Move-in Schedule'}
              </button>
            </div>

            {showMoveIn && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 pt-5 border-t border-subtle/50">
                {currentHallConfig.moveInSchedule.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-app border border-subtle">
                    <div className="flex items-center gap-2 text-xs font-mono text-brand-deep mb-1.5 font-bold">
                      <FontAwesomeIcon icon={faClock} />
                      <span>{item.time}</span>
                    </div>
                    <h3 className="text-sm font-bold font-display text-ink-primary mb-1">{item.phase}</h3>
                    <p className="text-xs font-sans text-ink-secondary">{item.rules}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-sidebar border border-subtle p-5 sm:p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Exhibitors in {activeHall}
                </h2>
                <p className="text-xs text-ink-secondary font-sans mt-0.5">
                  Select a company below to highlight its booth location on the floor map
                </p>
              </div>
              <span className="text-xs font-mono text-brand-deep">
                {bookedBoothsInHall.length} Reserved Booths
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {bookedBoothsInHall.map((b) => {
                const isActive = selectedBooth?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBooth(b)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-sans transition-all cursor-pointer flex items-center gap-2 ${
                      isActive
                        ? 'bg-brand text-on-brand border-brand font-semibold shadow-sm'
                        : 'bg-app hover:bg-surface border-subtle text-ink-primary'
                    }`}
                  >
                    <span className={`font-mono font-bold ${isActive ? 'text-on-brand' : 'text-brand-deep'}`}>
                      {b.number}
                    </span>
                    <span>{b.bookedCompany}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Booking Checkout Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              onClick={bookingModal.close}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {bookedSuccess ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-status-available/20 border border-status-available flex items-center justify-center text-brand-deep mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary">Booth {selectedBooth.number} Confirmed!</h3>
                <p className="text-sm text-ink-secondary mt-2 font-sans">
                  This booth space is now locked for your company.
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold font-display text-ink-primary mb-2">
                  Confirm Booth {selectedBooth.number}
                </h3>
                <p className="text-xs text-ink-secondary mb-4 font-sans">
                  {selectedBooth.type} • Total: <span className="font-mono font-semibold text-ink-primary">${calculatedTotal.toLocaleString()}</span>
                </p>

                {bookingModal.state.error && (
                  <div className="mb-3 p-2.5 rounded-lg bg-status-danger/15 border border-status-danger/30 text-coral-ink text-xs font-sans">
                    {bookingModal.state.error}
                  </div>
                )}

                <div className="space-y-3.5 mb-6 text-xs font-sans">
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Company Name</label>
                    <input
                      type="text"
                      value={bookingContact.company}
                      onChange={(e) => setBookingContact((prev) => ({ ...prev, company: e.target.value }))}
                      readOnly={user?.role && user.role !== 'admin'}
                      placeholder="Enter organization name"
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={bookingContact.email}
                      onChange={(e) => setBookingContact((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="you@company.com"
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Selected Add-ons</label>
                    <div className="p-2.5 rounded-lg bg-app border border-subtle text-xs text-ink-primary space-y-1">
                      {selectedAddons.map((id) => {
                        const addon = UTILITY_ADDONS.find((a) => a.id === id);
                        return addon ? (
                          <div key={id} className="flex justify-between">
                            <span>• {addon.name}</span>
                            <span className="font-mono text-brand-deep">+${addon.price}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/50 font-sans">
                  <button
                    onClick={bookingModal.close}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink-primary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmReservation}
                    disabled={bookingSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {bookingSubmitting ? (
                      'Reserving...'
                    ) : (
                      <>
                        Reserve (<span className="font-mono">${calculatedTotal.toLocaleString()}</span>)
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Add / Edit Booth Modal */}
      {showBoothEditor && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171a15]/75 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowBoothEditor(false)}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            <span className="text-xs font-sans uppercase tracking-wider text-brand-deep font-bold block mb-1">
              Floor Inventory Manager
            </span>
            <h3 className="text-xl font-bold font-display text-ink-primary mb-5">
              {editingBoothTarget ? `Edit Booth ${editingBoothTarget.number}` : 'Add New Floor Booth'}
            </h3>

            {boothFormError && (
              <div className="mb-4 p-2.5 rounded-lg bg-status-danger/15 border border-status-danger/30 text-coral-ink text-xs font-sans">
                {boothFormError}
              </div>
            )}

            <form onSubmit={handleSaveBoothForm} className="space-y-3.5 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Booth Number</label>
                  <input
                    type="text"
                    required
                    value={boothForm.boothNumber}
                    onChange={(e) => setBoothForm((prev) => ({ ...prev, boothNumber: e.target.value }))}
                    placeholder="e.g. A-49"
                    className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary font-mono uppercase focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Category Tier</label>
                  <select
                    value={boothForm.type}
                    onChange={(e) => handleBoothTypeChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  >
                    <option value="standard">Standard Inline</option>
                    <option value="corner">Corner Pavilion</option>
                    <option value="island">Grand Island</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Concourse Hall</label>
                <select
                  value={boothForm.hall}
                  onChange={(e) => setBoothForm((prev) => ({ ...prev, hall: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                >
                  {HALL_KEYS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Dimensions</label>
                  <input
                    type="text"
                    required
                    value={boothForm.dimensions}
                    onChange={(e) => setBoothForm((prev) => ({ ...prev, dimensions: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Base Price ($ USD)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={boothForm.price}
                    onChange={(e) => setBoothForm((prev) => ({ ...prev, price: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary font-mono focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Power & Connectivity Drop</label>
                <input
                  type="text"
                  required
                  value={boothForm.power}
                  onChange={(e) => setBoothForm((prev) => ({ ...prev, power: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary font-mono focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/50">
                <button
                  type="button"
                  onClick={() => setShowBoothEditor(false)}
                  className="px-4 py-2 rounded-lg text-ink-secondary hover:text-ink-primary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={boothFormSaving}
                  className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {boothFormSaving ? 'Saving...' : editingBoothTarget ? 'Save Booth Changes' : 'Create Booth'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
