import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faPlus,
  faCheck,
  faXmark,
  faUsers,
  faLock,
  faServer,
  faLayerGroup,
  faBullhorn,
  faCircleCheck,
  faDownload,
  faPenToSquare,
  faTrashCan,
  faCalendarDays,
  faClock,
  faLocationDot,
  faChartBar,
  faFileCsv,
  faFilePdf,
  faComments,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import EntityModalCard from '../../components/common/EntityModalCard';
import PortalModal from '../../components/common/PortalModal';

const InteractivePieChart = lazy(() => import('../../components/charts/InteractivePieChart'));
import { usePageSkeleton } from '../../lib/skeleton';
import { canExhibitorTransitionTo } from '../../lib/stateMachines';
import { DashboardPageSkeleton } from '../../components/skeletons/PageSkeletons';
import api from '../../lib/api';
import { downloadPdfDocument } from '../../lib/downloads';
import { useAuthSession } from '../../lib/auth';
import {
  onBoothBooked,
  onBoothLocked,
  onBoothReleased,
  onBoothsChanged,
  onExhibitorChanged,
  onExpoChanged,
  onScheduleChanged,
  onTicketChanged,
  onTurnstileIngress,
  onUsersChanged,
} from '../../lib/socket';

const PAVILION_OPTIONS = [
  { id: 'pav-sv', name: 'Silicon Valley AI Vanguard' },
  { id: 'pav-global', name: 'Tokyo & Zurich Robotics' },
  { id: 'pav-eu', name: 'European BioTech & Cloud' },
  { id: 'pav-hw', name: 'Enterprise Hardware Foundry' },
];

const EXHIBITOR_CATEGORIES = [
  'Humanoid & Quadruped Robotics',
  'AI Silicon & Compute',
  'Autonomous Mobility',
  'Defense & Surgical',
  'Cloud Infrastructure',
  'Gaming & Interactive Media',
  'CleanTech & Energy',
  'FinTech & Enterprise Software',
];

const CUSTOM_EXHIBITOR_CATEGORY = '__custom__';

const EXHIBITOR_HALLS = [
  'Hall A (Robotics)',
  'Hall B (Autonomous Mobility)',
  'Hall C (Edge AI)',
  'Hall D (Other)',
];

const normalizeExhibitorRow = (ex) => ({
  ...ex,
  id: ex._id || ex.id,
  booth: ex.floorPlanId || (ex.booth || 'TBD').replace(/.*Booth\s+/i, '').split(' ')[0] || 'TBD',
  tier: ex.tier || 'Standard Pavilion',
});

const INITIAL_EXPOS = [
  {
    id: 'expo-01',
    title: 'World Robotics & Autonomous Systems 2026',
    theme: 'Physical AI & Industrial Humanoids',
    industry: 'Robotics & AI',
    venue: 'Moscone North & South Halls',
    city: 'San Francisco, CA',
    startDate: '2026-10-14',
    endDate: '2026-10-16',
    totalBooths: 340,
    allocatedBooths: 318,
    status: 'active',
  },
  {
    id: 'expo-02',
    title: 'Global Edge AI & Silicon Foundry Summit',
    theme: 'Custom ASICs, Photonics & Co-Processors',
    industry: 'Silicon & Spatial Computing',
    venue: 'McCormick Place West',
    city: 'Chicago, IL',
    startDate: '2027-02-09',
    endDate: '2027-02-11',
    totalBooths: 220,
    allocatedBooths: 164,
    status: 'upcoming',
  },
  {
    id: 'expo-03',
    title: 'EuroMed BioRobotics & Quantum Health Expo',
    theme: 'Surgical Micro-Robotics & Diagnostics',
    industry: 'BioTech & Health',
    venue: 'ExCeL Royal Victoria Dock',
    city: 'London, United Kingdom',
    startDate: '2027-05-18',
    endDate: '2027-05-20',
    totalBooths: 180,
    allocatedBooths: 92,
    status: 'planning',
  },
];

const INITIAL_APPLICATIONS = [
  {
    id: 'app-01',
    company: 'Boston Dynamics',
    contact: 'Marc Raibert (VP Partnerships)',
    hall: 'Hall A (Robotics)',
    booth: 'A-14',
    tier: 'Island Pavilion - 20x20',
    power: '100A 3-Phase + Dedicated Fiber',
    depositPaid: true,
    amount: '$12,500',
    status: 'approved',
    submittedAt: 'Today, 09:24 AM',
  },
  {
    id: 'app-02',
    company: 'Agility Robotics (Digit)',
    contact: 'Damion Shelton (CEO)',
    hall: 'Hall A (Robotics)',
    booth: 'A-05',
    tier: 'Corner Pavilion - 15x15',
    power: '50A 208V Dual Drop',
    depositPaid: true,
    amount: '$6,800',
    status: 'pending',
    submittedAt: 'Today, 10:12 AM',
  },
  {
    id: 'app-03',
    company: 'Sanctuary AI',
    contact: 'Suzanne Gildert (CTO)',
    hall: 'Hall B (Autonomous Mobility)',
    booth: 'B-22',
    tier: 'Standard Inline - 10x10',
    power: '30A 120V Standard Drop',
    depositPaid: true,
    amount: '$4,200',
    status: 'pending',
    submittedAt: 'Today, 11:45 AM',
  },
  {
    id: 'app-04',
    company: 'Tesla Optimus Rig',
    contact: 'Milan Kovac (Director of Engineering)',
    hall: 'Hall A (Robotics)',
    booth: 'A-34',
    tier: 'Grand Island - 20x20',
    power: '150A High-Draw Industrial Rig',
    depositPaid: true,
    amount: '$14,000',
    status: 'approved',
    submittedAt: 'Yesterday',
  },
  {
    id: 'app-05',
    company: 'Figure AI Humanoids',
    contact: 'Brett Adcock (Founder & CEO)',
    hall: 'Hall C (Edge AI)',
    booth: 'C-08',
    tier: 'Corner Pavilion - 15x15',
    power: '50A Clean Power Drop',
    depositPaid: false,
    amount: '$6,800',
    status: 'flagged',
    submittedAt: 'Yesterday',
  },
];

const INITIAL_SESSIONS = [
  {
    id: 'sch-01',
    day: 'Day 1 (Oct 14)',
    time: '09:00 AM - 10:30 AM',
    title: 'Physical Embodiment of Foundation Models in Heavy Industry',
    speaker: 'Dr. Elena Vance (DeepTech Ventures)',
    location: 'Grand Arena Stage (Hall A)',
    track: 'Robotics & AI',
    registered: 2280,
    capacity: 2400,
  },
  {
    id: 'sch-02',
    day: 'Day 1 (Oct 14)',
    time: '11:00 AM - 12:15 PM',
    title: 'Cluster Interconnects: Overcoming Memory Walls in Multi-Tier AI Scaling',
    speaker: 'Marcus Sterling (NVIDIA Labs)',
    location: 'Neural Compute Hub (Hall B)',
    track: 'AI Infrastructure',
    registered: 790,
    capacity: 850,
  },
  {
    id: 'sch-03',
    day: 'Day 2 (Oct 15)',
    time: '02:00 PM - 03:15 PM',
    title: 'Bipedal Locomotion on Unstructured Terrain: Sim-to-Real Deployment',
    speaker: 'Aria Chen (DeepMind Robotics)',
    location: 'Autonomous Enclave (Hall C)',
    track: 'Robotics & AI',
    registered: 585,
    capacity: 600,
  },
];

const GATES_DATA = [
  { name: 'Gate 01 • Main Concourse', scansPerHour: 3420, capacityPct: 82, status: 'NOMINAL', latencyMs: 12 },
  { name: 'Gate 02 • VIP FastTrack', scansPerHour: 1120, capacityPct: 45, status: 'NOMINAL', latencyMs: 9 },
  { name: 'Gate 03 • Exhibitor Dock & Rig', scansPerHour: 680, capacityPct: 30, status: 'NOMINAL', latencyMs: 14 },
  { name: 'Gate 04 • North Plaza Ingress', scansPerHour: 2890, capacityPct: 78, status: 'NOMINAL', latencyMs: 11 },
];

const BOOTH_TRAFFIC_METRICS = [
  { hall: 'Hall A • Humanoid Robotics', visitorsToday: 18420, avgDwell: '14m 20s', occupancyPct: 92, color: 'bg-brand' },
  { hall: 'Hall B • Autonomous & Silicon', visitorsToday: 12850, avgDwell: '11m 05s', occupancyPct: 76, color: 'bg-sage' },
  { hall: 'Hall C • Industrial Automation', visitorsToday: 9640, avgDwell: '09m 45s', occupancyPct: 68, color: 'bg-status-available' },
  { hall: 'Mezzanine • VIP & B2B Suites', visitorsToday: 2410, avgDwell: '28m 10s', occupancyPct: 84, color: 'bg-camel' },
];

const INITIAL_TICKETS = [
  {
    id: 'tkt-01',
    sender: 'Unitree Robotics (Booth A-03)',
    subject: 'Request forklift priority dock window for H1 crate offload',
    priority: 'high',
    time: '12 mins ago',
    status: 'open',
  },
  {
    id: 'tkt-02',
    sender: 'KUKA Robotics AG (Booth B-04)',
    subject: 'Confirm 480V three-phase breaker activation in Hall B',
    priority: 'medium',
    time: '34 mins ago',
    status: 'open',
  },
  {
    id: 'tkt-03',
    sender: 'Attendee Desk (North Entrance)',
    subject: 'Printer #04 thermal ribbon replaced & back online',
    priority: 'low',
    time: '1 hr ago',
    status: 'resolved',
  },
];

const WORKSPACE_TABS = [
  { id: 'overview', label: 'All Overview' },
  { id: 'expos', label: 'Expo Events' },
  { id: 'contracts', label: 'Contracts & Exhibitors' },
  { id: 'accounts', label: 'Admins & Accounts' },
  { id: 'inventory', label: 'Booth Inventory' },
  { id: 'schedule', label: 'Schedule Builder' },
  { id: 'analytics', label: 'Analytics & Turnstiles' },
];

const BOOTH_INVENTORY_DEFAULTS = {
  standard: {
    dimensions: '10ft × 10ft (100 sq ft)',
    power: '30A 120V + Dual GigE Drops',
    price: 4200,
  },
  corner: {
    dimensions: '15ft × 15ft (225 sq ft)',
    power: '50A 208V Dual Drop + Fiber',
    price: 6800,
  },
  island: {
    dimensions: '20ft × 20ft (400 sq ft)',
    power: '100A 3-Phase + Dedicated Fiber',
    price: 12500,
  },
};

const AVAILABLE_BOOTH_SLOTS = [
  'A-01 (Grand Island)',
  'A-05 (Corner Pavilion)',
  'A-12 (Island Pavilion)',
  'A-14 (Island Pavilion)',
  'A-34 (Grand Island)',
  'B-04 (Heavy Industrial)',
  'B-18 (Standard Inline)',
  'B-22 (Standard Inline)',
  'C-08 (Corner Pavilion)',
  'C-19 (Standard Inline)',
];

const STATUS_BADGE_STYLES = {
  approved: 'bg-status-available/15 text-brand-deep border border-status-available/30',
  active: 'bg-status-available/15 text-brand-deep border border-status-available/30',
  pending: 'bg-camel/15 text-coral-ink border border-camel/30',
  upcoming: 'bg-sage/15 text-bronze-ink border border-sage/30',
  planning: 'bg-ink-secondary/15 text-ink-secondary border border-subtle',
  flagged: 'bg-status-danger/15 text-coral-ink border border-status-danger/30',
  rejected: 'bg-status-danger/15 text-coral-ink border border-status-danger/30',
};

export default function OrganizerDashboard() {
  const { user: currentAdminUser } = useAuthSession();
  const [activeTab, setActiveTab] = useState('overview');
  const [expos, setExpos] = useState(INITIAL_EXPOS);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [boothsCatalog, setBoothsCatalog] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [gateMetrics, setGateMetrics] = useState(GATES_DATA);
  const [telemetryFeed, setTelemetryFeed] = useState([]);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [analytics, setAnalytics] = useState(null);

  const [filterStatus, setFilterStatus] = useState('all');
  const [chartViewMode, setChartViewMode] = useState('contracts');
  const [selectedBoothSlice, setSelectedBoothSlice] = useState(null);
  const [selectedTrackSlice, setSelectedTrackSlice] = useState(null);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastStatus, setBroadcastStatus] = useState('idle'); // 'idle' | 'sent'
  const broadcastSent = broadcastStatus === 'sent';
  const [toastMessage, setToastMessage] = useState(null);

  // Unified Mutually Exclusive Modal FSM:
  // { type: 'none' } | { type: 'expo', mode: 'create'|'edit', expoId } | { type: 'schedule', mode: 'create'|'edit', sessionId } | { type: 'exhibitor', mode: 'create'|'edit', exhibitorId } | { type: 'assign_booth', app }
  const [activeModal, setActiveModal] = useState({ type: 'none' });

  const [expoForm, setExpoForm] = useState({
    title: '',
    theme: '',
    industry: 'Robotics & AI',
    venue: '',
    city: '',
    startDate: '2026-11-12',
    endDate: '2026-11-14',
    totalBooths: 250,
    status: 'upcoming',
  });

  const [sessionForm, setSessionForm] = useState({
    day: 'Day 1 (Oct 14)',
    time: '04:00 PM - 05:00 PM',
    title: '',
    speaker: '',
    location: 'Grand Arena Stage (Hall A)',
    track: 'Robotics & AI',
    capacity: 600,
  });

  const [exhibitorForm, setExhibitorForm] = useState({
    company: '',
    contact: '',
    email: '',
    loginPassword: '',
    createLoginAccount: true,
    category: EXHIBITOR_CATEGORIES[0],
    customCategory: '',
    tier: 'Standard Inline - 10x10',
    hall: EXHIBITOR_HALLS[0],
    pavilionId: PAVILION_OPTIONS[0].id,
    power: '30A 120V + Dual GigE Drops',
    productsText: '',
    demoSlot: 'Main Stage Demo (TBD)',
    tagline: '',
    status: 'approved',
  });
  const [exhibitorFormError, setExhibitorFormError] = useState('');

  const [selectedNewBooth, setSelectedNewBooth] = useState(AVAILABLE_BOOTH_SLOTS[0]);
  const [inventoryHall, setInventoryHall] = useState(EXHIBITOR_HALLS[0]);
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState('all');
  const [boothForm, setBoothForm] = useState({
    boothNumber: 'A-49',
    hall: EXHIBITOR_HALLS[0],
    type: 'standard',
    dimensions: BOOTH_INVENTORY_DEFAULTS.standard.dimensions,
    power: BOOTH_INVENTORY_DEFAULTS.standard.power,
    price: BOOTH_INVENTORY_DEFAULTS.standard.price,
  });
  const [accountRoleFilter, setAccountRoleFilter] = useState('all');
  const [accountFormError, setAccountFormError] = useState('');
  const [accountForm, setAccountForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin',
    company: '',
  });

  const showExpoModal = activeModal.type === 'expo';
  const editingExpoId = activeModal.type === 'expo' && activeModal.mode === 'edit' ? activeModal.expoId : null;
  const showScheduleModal = activeModal.type === 'schedule';
  const editingSessionId =
    activeModal.type === 'schedule' && activeModal.mode === 'edit' ? activeModal.sessionId : null;
  const showExhibitorModal = activeModal.type === 'exhibitor';
  const editingExhibitorId =
    activeModal.type === 'exhibitor' && activeModal.mode === 'edit' ? activeModal.exhibitorId : null;
  const showBoothModal = activeModal.type === 'booth';
  const editingBoothId = activeModal.type === 'booth' && activeModal.mode === 'edit' ? activeModal.boothId : null;
  const showAccountModal = activeModal.type === 'account';
  const assignBoothApp = activeModal.type === 'assign_booth' ? activeModal.app : null;
  const rejectTarget = activeModal.type === 'reject_exhibitor' ? activeModal.app : null;
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const closeActiveModal = () => setActiveModal({ type: 'none' });

  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);
  const toastTimerRef = useRef(null);
  const broadcastTimerRef = useRef(null);
  const submittingActionsRef = useRef(new Set());

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadAllDashboardData = async () => {
      try {
        const [expoRes, exhRes, schedRes, tktRes, boothRes, analyticsRes, usersRes, telRes] = await Promise.all([
          api.expos.getAll(),
          api.exhibitors.getAll(),
          api.schedules.getAll(),
          api.tickets.getAll(),
          api.booths.getAll(),
          api.expos.getAnalytics().catch(() => null),
          api.auth.getUsers().catch(() => null),
          api.registrations.getTelemetry().catch(() => null),
        ]);

        if (!mounted) return;

        if (telRes?.success && Array.isArray(telRes.data)) {
          setTelemetryFeed(telRes.data);
        }

        if (usersRes?.success && Array.isArray(usersRes.data)) {
          setUsersList(usersRes.data);
        }

        if (analyticsRes?.success && analyticsRes.data) {
          setAnalytics(analyticsRes.data);
        }

        if (boothRes?.success && Array.isArray(boothRes.data)) {
          setBoothsCatalog(boothRes.data);
        }

        if (expoRes?.success && Array.isArray(expoRes.data)) {
          setExpos(
            expoRes.data.map((e) => ({
              ...e,
              id: e._id || e.id,
              startDate: e.startDate ? String(e.startDate).slice(0, 10) : '2026-10-14',
              endDate: e.endDate ? String(e.endDate).slice(0, 10) : '2026-10-17',
              allocatedBooths: e.allocatedBooths ?? Math.max(0, (e.totalBooths || 0) - (e.availableBooths || 0)),
            }))
          );
        }

        if (exhRes?.success && Array.isArray(exhRes.data)) {
          setApplications(exhRes.data.map(normalizeExhibitorRow));
        }

        if (schedRes?.success && Array.isArray(schedRes.data)) {
          setSessions(
            schedRes.data.map((s) => ({
              id: s._id || s.id,
              day: s.day,
              time: s.time || `${s.startTime || '09:00 AM'} - ${s.endTime || '10:00 AM'}`,
              title: s.title,
              speaker: typeof s.speaker === 'object' ? `${s.speaker.name}${s.speaker.company ? ` (${s.speaker.company})` : ''}` : s.speaker,
              speakerMeta: typeof s.speaker === 'object' ? s.speaker : null,
              location: s.stage || s.location,
              track: s.track,
              registered: s.registeredCount ?? s.registered ?? 0,
              capacity: s.capacity || 500,
            }))
          );
        }

        if (tktRes?.success && Array.isArray(tktRes.data)) {
          setTickets(
            tktRes.data.map((t) => ({
              ...t,
              id: t._id || t.id,
            }))
          );
        }
      } catch {
      } finally {
        if (mounted) setDataLoaded(true);
      }
    };

    loadAllDashboardData();

    const unsubs = [
      onExpoChanged(() => loadAllDashboardData()),
      onExhibitorChanged(() => loadAllDashboardData()),
      onScheduleChanged(() => loadAllDashboardData()),
      onTicketChanged(() => loadAllDashboardData()),
      onBoothBooked((data) => {
        if (data?.boothNumber) {
          setTelemetryFeed((prev) => [
            {
              time: new Date().toLocaleTimeString(),
              event: 'BOOTH_RESERVED',
              gate: `Booth ${data.boothNumber} (${data.bookedCompany || 'Confirmed'})`,
              ms: 8,
              status: 'AUTHORIZED',
            },
            ...prev.slice(0, 29),
          ]);
        }
        loadAllDashboardData();
      }),
      onBoothLocked((data) => {
        if (data?.boothNumber) {
          setTelemetryFeed((prev) => [
            {
              time: new Date().toLocaleTimeString(),
              event: 'BOOTH_MUTEX_HOLD',
              gate: `Booth ${data.boothNumber} (${data.heldBy || 'Held 10m'})`,
              ms: 6,
              status: 'LOCKED_10MIN',
            },
            ...prev.slice(0, 29),
          ]);
        }
        loadAllDashboardData();
      }),
      onBoothReleased((data) => {
        if (data?.boothNumber) {
          setTelemetryFeed((prev) => [
            {
              time: new Date().toLocaleTimeString(),
              event: 'BOOTH_RELEASED',
              gate: `Booth ${data.boothNumber} released to available`,
              ms: 5,
              status: 'AUTHORIZED',
            },
            ...prev.slice(0, 29),
          ]);
        }
        loadAllDashboardData();
      }),
      onBoothsChanged(() => loadAllDashboardData()),
      onUsersChanged(() => loadAllDashboardData()),
      onTurnstileIngress((data) => {
        if (!data) return;
        setTelemetryFeed((prev) => [
          {
            time: data.time || new Date().toLocaleTimeString(),
            event: data.gate === 'EMERGENCY_BROADCAST' ? 'EMERGENCY_BROADCAST' : 'PASS_CHECKIN_VERIFIED',
            gate: `${data.gate || 'Main Gate'}${data.message ? ` — ${data.message}` : ''}`,
            passId: data.passId,
            ms: Number(data.latencyMs) || 10,
            status: 'AUTHORIZED',
          },
          ...prev.slice(0, 29),
        ]);
        if (data.gate === 'EMERGENCY_BROADCAST') return;
        const gateText = String(data.gate || '').toLowerCase();
        const ms = Number(data.latencyMs);
        setGateMetrics((prev) =>
          prev.map((g, idx) => {
            const matches =
              (idx === 0 && gateText.includes('01')) ||
              (idx === 1 && gateText.includes('02')) ||
              (idx === 2 && gateText.includes('03')) ||
              (idx === 3 && gateText.includes('04'));
            if (!matches && !(idx === 0 && !/0[1-4]/.test(gateText))) return g;
            return {
              ...g,
              scansPerHour: g.scansPerHour + 1,
              latencyMs: Number.isFinite(ms) && ms > 0 ? Math.round(ms) : g.latencyMs,
            };
          })
        );
      }),
    ];

    return () => {
      mounted = false;
      unsubs.forEach((u) => u());
    };
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  };

  // Expo Management handlers
  const openCreateExpoModal = () => {
    setExpoForm({
      title: '',
      theme: '',
      industry: 'Robotics & AI',
      venue: '',
      city: '',
      startDate: '2026-11-12',
      endDate: '2026-11-14',
      totalBooths: 250,
      status: 'upcoming',
    });
    setActiveModal({ type: 'expo', mode: 'create', expoId: null });
  };

  const openEditExpoModal = (expo) => {
    setExpoForm({
      title: expo.title,
      theme: expo.theme || '',
      industry: expo.industry,
      venue: expo.venue,
      city: expo.city,
      startDate: expo.startDate,
      endDate: expo.endDate,
      totalBooths: expo.totalBooths,
      status: expo.status,
    });
    setActiveModal({ type: 'expo', mode: 'edit', expoId: expo.id });
  };

  const handleExpoFormSubmit = async (e) => {
    e.preventDefault();
    if (!expoForm.title.trim() || !expoForm.venue.trim()) return;
    if (expoForm.startDate && expoForm.endDate && expoForm.endDate < expoForm.startDate) {
      showToast('End date cannot be earlier than start date.');
      return;
    }
    if (submittingActionsRef.current.has('expo_submit')) return;
    submittingActionsRef.current.add('expo_submit');

    try {
      if (editingExpoId) {
        const res = await api.expos.update(editingExpoId, expoForm);
        if (!res || res.success === false) {
          showToast(res?.message || 'Unable to update expo status.');
          return;
        }
        setExpos((prev) =>
          prev.map((ex) => (ex.id === editingExpoId ? { ...ex, ...expoForm } : ex))
        );
        showToast(`Updated expo "${expoForm.title}" across database & portals.`);
      } else {
        const res = await api.expos.create(expoForm);
        if (!res || res.success === false || !res.data) {
          showToast(res?.message || 'Unable to publish expo.');
          return;
        }
        const createdRecord = {
          ...res.data,
          id: res.data._id || res.data.id,
          startDate: expoForm.startDate,
          endDate: expoForm.endDate,
          allocatedBooths: res.data.allocatedBooths || 0,
        };
        setExpos((prev) => [createdRecord, ...prev]);
        showToast(`Expo "${expoForm.title}" provisioned and published.`);
      }
      closeActiveModal();
    } catch {
      showToast('Unable to reach server to save expo.');
    } finally {
      submittingActionsRef.current.delete('expo_submit');
    }
  };

  const handleDeleteExpo = async (id, title) => {
    const lockKey = `del_expo_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.expos.remove(id);
      if (res && res.success === false) {
        showToast(res.message || `Unable to remove "${title}".`);
        return;
      }
      setExpos((prev) => prev.filter((ex) => ex.id !== id));
      showToast(`Archived and removed "${title}" from database.`);
    } catch {
      showToast('Unable to reach server to delete expo.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  // Exhibitor Contract & Booth Allocation handlers (FSM-validated transitions)
  const handleTransitionExhibitor = async (id, nextStatus, successMessage) => {
    const target = applications.find((a) => a.id === id);
    if (target && !canExhibitorTransitionTo(target.status, nextStatus)) {
      showToast(
        `Invalid transition: "${target.status}" cannot move directly to "${nextStatus}".`
      );
      return;
    }
    const lockKey = `exh_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.exhibitors.update(id, { status: nextStatus });
      if (!res || res.success === false) {
        showToast(res?.message || `Cannot transition application to ${nextStatus}.`);
        return;
      }
      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? {
                ...app,
                status: nextStatus,
                ...(nextStatus === 'rejected' ? { booth: 'TBD', floorPlanId: 'TBD' } : {}),
              }
            : app
        )
      );
      showToast(successMessage);
    } catch {
      showToast('Unable to reach server to update exhibitor application.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleApprove = (id) =>
    handleTransitionExhibitor(id, 'approved', 'Contract approved! Status synced to database.');

  const openRejectModal = (app) => {
    setRejectReason('');
    setRejectError('');
    setActiveModal({ type: 'reject_exhibitor', app });
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    const cleanReason = rejectReason.trim();
    if (cleanReason.length < 5) {
      setRejectError('Please provide a clear rejection reason (at least 5 characters).');
      return;
    }

    const lockKey = `exh_${rejectTarget.id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);
    setRejectError('');

    try {
      const res = await api.exhibitors.update(rejectTarget.id, {
        status: 'rejected',
        rejectionReason: cleanReason,
      });
      if (!res || res.success === false) {
        setRejectError(res?.message || 'Unable to reject exhibitor application.');
        return;
      }
      setApplications((prev) =>
        prev.map((app) =>
          app.id === rejectTarget.id
            ? {
                ...app,
                status: 'rejected',
                rejectionReason: cleanReason,
                booth: 'TBD',
                floorPlanId: 'TBD',
              }
            : app
        )
      );
      closeActiveModal();
      showToast(`Application for ${rejectTarget.company} rejected with documented reason.`);
    } catch {
      setRejectError('Unable to reach server to submit rejection.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleReopen = (id) =>
    handleTransitionExhibitor(
      id,
      'pending',
      'Application reopened to Pending Review. Ready for approval decision.'
    );

  const openCreateExhibitorModal = () => {
    setExhibitorFormError('');
    setExhibitorForm({
      company: '',
      contact: '',
      email: '',
      loginPassword: '',
      createLoginAccount: true,
      category: EXHIBITOR_CATEGORIES[0],
      customCategory: '',
      tier: 'Standard Inline - 10x10',
      hall: EXHIBITOR_HALLS[0],
      pavilionId: PAVILION_OPTIONS[0].id,
      power: '30A 120V + Dual GigE Drops',
      productsText: '',
      demoSlot: 'Main Stage Demo (TBD)',
      tagline: '',
      status: 'approved',
    });
    setActiveModal({ type: 'exhibitor', mode: 'create', exhibitorId: null });
  };

  const openEditExhibitorModal = (app) => {
    setExhibitorFormError('');
    const matchedPav =
      PAVILION_OPTIONS.find((p) => p.id === app.pavilionId || p.name === app.pavilionName) || PAVILION_OPTIONS[0];
    const existingCat = app.category || EXHIBITOR_CATEGORIES[0];
    const isCustomCat = existingCat && !EXHIBITOR_CATEGORIES.includes(existingCat);
    setExhibitorForm({
      company: app.company || '',
      contact: app.contact || '',
      email: app.email || '',
      loginPassword: '',
      createLoginAccount: false,
      category: isCustomCat ? CUSTOM_EXHIBITOR_CATEGORY : existingCat,
      customCategory: isCustomCat ? existingCat : '',
      tier: app.tier || 'Standard Inline - 10x10',
      hall: EXHIBITOR_HALLS.includes(app.hall) ? app.hall : EXHIBITOR_HALLS[0],
      pavilionId: matchedPav.id,
      power: app.power || '30A 120V + Dual GigE Drops',
      productsText: Array.isArray(app.products) ? app.products.join(', ') : '',
      demoSlot: app.demoSlot || 'Main Stage Demo (TBD)',
      tagline: app.tagline || '',
      status: app.status || 'approved',
    });
    setActiveModal({ type: 'exhibitor', mode: 'edit', exhibitorId: app.id });
  };

  const handleExhibitorFormSubmit = async (e) => {
    e.preventDefault();
    setExhibitorFormError('');
    const lockKey = editingExhibitorId ? `exh_edit_${editingExhibitorId}` : 'exh_create';
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    const pavObj = PAVILION_OPTIONS.find((p) => p.id === exhibitorForm.pavilionId) || PAVILION_OPTIONS[0];
    const products = exhibitorForm.productsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const resolvedCategory =
      exhibitorForm.category === CUSTOM_EXHIBITOR_CATEGORY
        ? exhibitorForm.customCategory.trim()
        : exhibitorForm.category;
    if (!resolvedCategory) {
      setExhibitorFormError('Please specify an industry category.');
      submittingActionsRef.current.delete(lockKey);
      return;
    }

    const payload = {
      company: exhibitorForm.company.trim(),
      contact: exhibitorForm.contact.trim(),
      email: exhibitorForm.email.trim(),
      category: resolvedCategory,
      tier: exhibitorForm.tier,
      hall: exhibitorForm.hall,
      pavilionId: pavObj.id,
      pavilionName: pavObj.name,
      power: exhibitorForm.power.trim(),
      products,
      demoSlot: exhibitorForm.demoSlot.trim(),
      tagline: exhibitorForm.tagline.trim(),
    };

    try {
      if (editingExhibitorId) {
        const res = await api.exhibitors.update(editingExhibitorId, payload);
        if (!res?.success) {
          setExhibitorFormError(res?.message || 'Unable to save exhibitor updates.');
          return;
        }
        const normalized = normalizeExhibitorRow(res.data || { ...payload, _id: editingExhibitorId });
        setApplications((prev) => prev.map((a) => (a.id === editingExhibitorId ? { ...a, ...normalized } : a)));
        closeActiveModal();
        showToast(`Exhibitor "${payload.company}" updated in database.`);
      } else {
        if (exhibitorForm.createLoginAccount) {
          if (!payload.email) {
            setExhibitorFormError('Login email is required when creating an Exhibitor login account.');
            return;
          }
          const userRes = await api.auth.createUser({
            name: payload.contact || payload.company,
            email: payload.email,
            password: exhibitorForm.loginPassword,
            role: 'exhibitor',
            company: payload.company,
          });
          if (!userRes?.success) {
            setExhibitorFormError(userRes?.message || 'Unable to create Exhibitor login account.');
            return;
          }
        }

        const res = await api.exhibitors.create({ ...payload, status: exhibitorForm.status });
        if (!res?.success) {
          setExhibitorFormError(res?.message || 'Unable to create exhibitor listing.');
          return;
        }
        const normalized = normalizeExhibitorRow(
          res.data || { ...payload, status: exhibitorForm.status, _id: `exh_${payload.company}` }
        );
        setApplications((prev) => [normalized, ...prev]);
        closeActiveModal();
        showToast(
          exhibitorForm.createLoginAccount
            ? `Created login & exhibitor listing for "${payload.company}".`
            : `Exhibitor "${payload.company}" added and synced.`
        );
      }
    } catch {
      setExhibitorFormError('Server unreachable while saving exhibitor.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const openCreateAccountModal = (defaultRole = 'admin') => {
    setAccountFormError('');
    setAccountForm({
      name: '',
      email: '',
      password: '',
      role: defaultRole,
      company: '',
    });
    setActiveModal({ type: 'account' });
  };

  const handleCreateAccountSubmit = async (e) => {
    e.preventDefault();
    setAccountFormError('');
    if (submittingActionsRef.current.has('acc_create')) return;
    submittingActionsRef.current.add('acc_create');

    const payload = {
      name: accountForm.name.trim(),
      email: accountForm.email.trim(),
      password: accountForm.password,
      role: accountForm.role,
      company: accountForm.company.trim(),
    };

    try {
      const res = await api.auth.createUser(payload);
      if (!res?.success || !res.user) {
        setAccountFormError(res?.message || 'Unable to create user account.');
        return;
      }
      setUsersList((prev) => [res.user, ...prev]);
      closeActiveModal();
      showToast(`Created ${res.user.role} account for ${res.user.name}.`);
    } catch {
      setAccountFormError('Server unreachable while creating account.');
    } finally {
      submittingActionsRef.current.delete('acc_create');
    }
  };

  const handleChangeUserRole = async (targetUser, nextRole) => {
    if (!targetUser || targetUser.role === nextRole) return;
    const lockKey = `acc_role_${targetUser.id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.auth.updateUserRole(targetUser.id, nextRole);
      if (!res?.success || !res.user) {
        showToast(res?.message || 'Unable to update account role.');
        return;
      }
      setUsersList((prev) => prev.map((u) => (u.id === targetUser.id ? res.user : u)));
      showToast(`Updated ${targetUser.name} role to ${nextRole}.`);
    } catch {
      showToast('Server unreachable while updating role.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleDeleteUserAccount = async (targetUser) => {
    if (!targetUser) return;
    const lockKey = `acc_del_${targetUser.id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.auth.deleteUser(targetUser.id);
      if (!res?.success) {
        showToast(res?.message || 'Unable to delete account.');
        return;
      }
      setUsersList((prev) => prev.filter((u) => u.id !== targetUser.id));
      setApplications((prev) =>
        prev.filter((app) => String(app.email || '').toLowerCase() !== String(targetUser.email || '').toLowerCase())
      );
      showToast(`Deleted account for ${targetUser.email}.`);
    } catch {
      showToast('Unable to reach server to delete account.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleDeleteExhibitor = async (app) => {
    const lockKey = `exh_del_${app.id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.exhibitors.remove(app.id);
      if (!res?.success) {
        showToast(res?.message || 'Unable to delete exhibitor.');
        return;
      }
      setApplications((prev) => prev.filter((item) => item.id !== app.id));
      setBoothsCatalog((prev) =>
        prev.map((b) =>
          (app.booth && app.booth !== 'TBD' && b.boothNumber === app.booth) ||
          (b.bookedCompany && b.bookedCompany.toLowerCase() === app.company?.toLowerCase())
            ? { ...b, status: 'available', bookedBy: null, bookedCompany: null, heldBy: null, heldCompanyName: null }
            : b
        )
      );
      showToast(`Exhibitor "${app.company}" deleted and assigned booth released.`);
    } catch {
      showToast('Unable to reach server to delete exhibitor.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const openCreateInventoryBoothModal = () => {
    const hallBooths = boothsCatalog.filter((b) => (b.hall || EXHIBITOR_HALLS[0]) === inventoryHall);
    const prefix = inventoryHall.includes('Hall B')
      ? 'B'
      : inventoryHall.includes('Hall C')
      ? 'C'
      : inventoryHall.includes('Hall D')
      ? 'D'
      : 'A';
    const maxNum = hallBooths.reduce((acc, b) => {
      const m = String(b.boothNumber || '').match(/-(\d+)$/);
      return m ? Math.max(acc, Number(m[1])) : acc;
    }, 48);
    const nextNum = maxNum + 1;
    setBoothForm({
      boothNumber: `${prefix}-${nextNum < 10 ? `0${nextNum}` : nextNum}`,
      hall: inventoryHall,
      type: 'standard',
      dimensions: BOOTH_INVENTORY_DEFAULTS.standard.dimensions,
      power: BOOTH_INVENTORY_DEFAULTS.standard.power,
      price: BOOTH_INVENTORY_DEFAULTS.standard.price,
    });
    setActiveModal({ type: 'booth', mode: 'create', boothId: null });
  };

  const openEditInventoryBoothModal = (booth) => {
    const rawType = booth.type === 'island' || booth.type === 'corner' ? booth.type : 'standard';
    setBoothForm({
      boothNumber: booth.boothNumber || '',
      hall: booth.hall || inventoryHall,
      type: rawType,
      dimensions: booth.dimensions || BOOTH_INVENTORY_DEFAULTS[rawType].dimensions,
      power: booth.power || BOOTH_INVENTORY_DEFAULTS[rawType].power,
      price: booth.price ?? BOOTH_INVENTORY_DEFAULTS[rawType].price,
    });
    setActiveModal({ type: 'booth', mode: 'edit', boothId: booth._id || booth.boothNumber });
  };

  const handleInventoryBoothTypeChange = (nextType) => {
    const defaults = BOOTH_INVENTORY_DEFAULTS[nextType] || BOOTH_INVENTORY_DEFAULTS.standard;
    if (!editingBoothId) {
      setBoothForm((prev) => ({
        ...prev,
        type: nextType,
        dimensions: defaults.dimensions,
        power: defaults.power,
        price: defaults.price,
      }));
      return;
    }
    setBoothForm((prev) => ({ ...prev, type: nextType }));
  };

  const handleBoothInventorySubmit = async (e) => {
    e.preventDefault();
    const lockKey = editingBoothId ? `inv_edit_${editingBoothId}` : 'inv_create';
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    const payload = {
      boothNumber: boothForm.boothNumber.trim().toUpperCase(),
      hall: boothForm.hall,
      type: boothForm.type,
      dimensions: boothForm.dimensions.trim(),
      power: boothForm.power.trim(),
      price: Number(boothForm.price),
    };

    try {
      if (editingBoothId) {
        const res = await api.booths.update(editingBoothId, payload);
        if (!res?.success) {
          showToast(res?.message || 'Unable to update floor booth.');
          return;
        }
        setBoothsCatalog((prev) =>
          prev.map((b) => (b._id === editingBoothId || b.boothNumber === editingBoothId ? res.data : b))
        );
        closeActiveModal();
        showToast(`Booth ${res.data?.boothNumber || payload.boothNumber} updated.`);
      } else {
        const res = await api.booths.create(payload);
        if (!res?.success) {
          showToast(res?.message || 'Unable to create floor booth.');
          return;
        }
        setBoothsCatalog((prev) => [...prev, res.data]);
        setInventoryHall(payload.hall);
        closeActiveModal();
        showToast(`Booth ${res.data?.boothNumber || payload.boothNumber} added to ${payload.hall}.`);
      }
    } catch {
      showToast('Server unreachable while saving booth.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleReleaseInventoryBooth = async (booth) => {
    const targetId = booth._id || booth.boothNumber;
    const lockKey = `inv_rel_${targetId}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.booths.release(targetId, { hall: booth.hall });
      if (!res?.success) {
        showToast(res?.message || 'Unable to release booth.');
        return;
      }
      setBoothsCatalog((prev) =>
        prev.map((b) => (b._id === booth._id || b.boothNumber === booth.boothNumber ? res.data : b))
      );
      setApplications((prev) =>
        prev.map((app) =>
          app.booth === booth.boothNumber || app.floorPlanId === booth.boothNumber
            ? { ...app, booth: 'TBD', floorPlanId: 'TBD' }
            : app
        )
      );
      showToast(`Booth ${booth.boothNumber} released back to Available inventory.`);
    } catch {
      showToast('Unable to reach server to release booth.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleDeleteInventoryBooth = async (booth) => {
    const targetId = booth._id || booth.boothNumber;
    const lockKey = `inv_del_${targetId}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.booths.remove(targetId, { hall: booth.hall });
      if (!res?.success) {
        showToast(res?.message || 'Unable to delete booth.');
        return;
      }
      setBoothsCatalog((prev) =>
        prev.filter((b) => !(b._id === booth._id && b.boothNumber === booth.boothNumber))
      );
      showToast(`Deleted Booth ${booth.boothNumber} from ${booth.hall}.`);
    } catch {
      showToast('Unable to reach server to delete booth.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const getBoothTierLabel = (b) => {
    if (!b) return 'Standard Inline - 10x10';
    if (b.tier) return b.tier;
    if (b.type === 'island') return 'Grand Island - 20x20';
    if (b.type === 'corner') return 'Corner Pavilion - 15x15';
    return 'Standard Inline - 10x10';
  };

  const liveAssignableBooths =
    boothsCatalog.length > 0
      ? boothsCatalog
          .filter(
            (b) =>
              b.status === 'available' ||
              (assignBoothApp &&
                b.bookedCompany &&
                b.bookedCompany.toLowerCase() === assignBoothApp.company?.toLowerCase())
          )
          .slice()
          .sort((a, b) => {
            const targetHall = assignBoothApp?.hall || '';
            const aInHall = targetHall && a.hall === targetHall ? 0 : 1;
            const bInHall = targetHall && b.hall === targetHall ? 0 : 1;
            if (aInHall !== bInHall) return aInHall - bInHall;
            return String(a.boothNumber).localeCompare(String(b.boothNumber));
          })
      : [];

  const openBoothAssignment = (app) => {
    const assignable =
      boothsCatalog.length > 0
        ? boothsCatalog
            .filter(
              (b) =>
                b.status === 'available' ||
                (b.bookedCompany && b.bookedCompany.toLowerCase() === app.company?.toLowerCase())
            )
            .slice()
            .sort((a, b) => {
              const targetHall = app?.hall || '';
              const aInHall = targetHall && a.hall === targetHall ? 0 : 1;
              const bInHall = targetHall && b.hall === targetHall ? 0 : 1;
              if (aInHall !== bInHall) return aInHall - bInHall;
              return String(a.boothNumber).localeCompare(String(b.boothNumber));
            })
        : [];
    if (assignable.length > 0) {
      const first = assignable[0];
      setSelectedNewBooth(`${first.boothNumber} (${getBoothTierLabel(first)} - ${first.hall})`);
    } else {
      setSelectedNewBooth(AVAILABLE_BOOTH_SLOTS[0]);
    }
    setActiveModal({ type: 'assign_booth', app });
  };

  const handleConfirmBoothAssignment = async (e) => {
    e.preventDefault();
    if (!assignBoothApp) return;
    if (submittingActionsRef.current.has('assign_booth')) return;
    submittingActionsRef.current.add('assign_booth');

    const firstParenIdx = selectedNewBooth.indexOf(' (');
    const boothCode =
      firstParenIdx === -1 ? selectedNewBooth.trim() : selectedNewBooth.slice(0, firstParenIdx);
    const tierLabel =
      firstParenIdx === -1 ? '' : selectedNewBooth.slice(firstParenIdx + 2, -1);
    const matchedBooth = boothsCatalog.find((b) => b.boothNumber === boothCode);
    const cleanedTier =
      (tierLabel ? tierLabel.split(' - Hall ')[0].trim() : '') ||
      getBoothTierLabel(matchedBooth) ||
      assignBoothApp.tier;
    const nextStatus = canExhibitorTransitionTo(assignBoothApp.status, 'approved')
      ? 'approved'
      : assignBoothApp.status;
    const prevBoothCode =
      assignBoothApp.booth && assignBoothApp.booth !== 'TBD' && assignBoothApp.booth !== boothCode
        ? assignBoothApp.booth
        : undefined;

    try {
      // 1. Lock/assign the floor booth sequentially first so Exhibitor state never diverges on 404/409
      const boothRes = await api.booths.assign(matchedBooth?._id || boothCode, {
        companyName: assignBoothApp.company,
        ...(prevBoothCode ? { releasePreviousBoothNumber: prevBoothCode } : {}),
        ...(matchedBooth?.hall ? { hall: matchedBooth.hall } : {}),
      });
      if (!boothRes || boothRes.success === false) {
        showToast(boothRes?.message || 'Unable to assign booth on floor plan.');
        return;
      }

      // 2. Sync the Exhibitor contract & floor reference only after booth lock commits
      const exRes = await api.exhibitors.update(assignBoothApp.id, {
        booth: `${matchedBooth?.hall || assignBoothApp.hall || 'Hall A'} • Booth ${boothCode} (${cleanedTier})`,
        floorPlanId: boothCode,
        hall: matchedBooth?.hall || assignBoothApp.hall,
        tier: cleanedTier,
        ...(nextStatus !== assignBoothApp.status ? { status: nextStatus } : {}),
      });
      if (!exRes || exRes.success === false) {
        showToast(exRes?.message || 'Booth locked, but unable to update exhibitor record.');
        return;
      }

      setBoothsCatalog((prev) =>
        prev.map((b) => {
          if (b.boothNumber === boothCode) {
            return { ...b, status: 'booked', bookedCompany: assignBoothApp.company };
          }
          if (prevBoothCode && b.boothNumber === prevBoothCode) {
            return { ...b, status: 'available', bookedCompany: null };
          }
          return b;
        })
      );
      setApplications((prev) =>
        prev.map((a) =>
          a.id === assignBoothApp.id
            ? {
                ...a,
                booth: boothCode,
                hall: matchedBooth?.hall || a.hall,
                tier: cleanedTier,
                status: nextStatus,
              }
            : a
        )
      );
      showToast(`Assigned ${boothCode} (${cleanedTier}) to ${assignBoothApp.company}.`);
      closeActiveModal();
    } catch {
      showToast('Unable to reach server to assign booth.');
    } finally {
      submittingActionsRef.current.delete('assign_booth');
    }
  };

  // Schedule CRUD handlers
  const openCreateSessionModal = () => {
    setSessionForm({
      day: 'Day 1 (Oct 14)',
      time: '04:00 PM - 05:00 PM',
      title: '',
      speaker: '',
      location: 'Grand Arena Stage (Hall A)',
      track: 'Robotics & AI',
      capacity: 600,
    });
    setActiveModal({ type: 'schedule', mode: 'create', sessionId: null });
  };

  const openEditSessionModal = (session) => {
    setSessionForm({
      day: session.day,
      time: session.time,
      title: session.title,
      speaker: session.speakerMeta?.name || session.speaker,
      speakerMeta: session.speakerMeta || null,
      location: session.location,
      track: session.track,
      capacity: session.capacity,
    });
    setActiveModal({ type: 'schedule', mode: 'edit', sessionId: session.id });
  };

  const handleSessionFormSubmit = async (e) => {
    e.preventDefault();
    if (!sessionForm.title.trim() || !sessionForm.speaker.trim()) return;
    if (submittingActionsRef.current.has('session_submit')) return;
    submittingActionsRef.current.add('session_submit');

    const speakerPayload = sessionForm.speakerMeta
      ? {
          ...sessionForm.speakerMeta,
          name: sessionForm.speaker.trim(),
        }
      : sessionForm.speaker.trim();
    const requestPayload = {
      day: sessionForm.day,
      time: sessionForm.time,
      title: sessionForm.title,
      speaker: speakerPayload,
      location: sessionForm.location,
      track: sessionForm.track,
      capacity: sessionForm.capacity,
    };

    try {
      if (editingSessionId) {
        const res = await api.schedules.update(editingSessionId, requestPayload);
        if (!res || res.success === false) {
          showToast(res?.message || 'Unable to update session.');
          return;
        }
        const displaySpeaker = sessionForm.speakerMeta?.company
          ? `${sessionForm.speaker.trim()} (${sessionForm.speakerMeta.company})`
          : sessionForm.speaker.trim();
        setSessions((prev) =>
          prev.map((s) =>
            s.id === editingSessionId
              ? {
                  ...s,
                  ...sessionForm,
                  speaker: displaySpeaker,
                  speakerMeta: typeof speakerPayload === 'object' ? speakerPayload : null,
                }
              : s
          )
        );
        showToast(`Updated schedule slot for "${sessionForm.title}".`);
      } else {
        const res = await api.schedules.create(requestPayload);
        if (!res || res.success === false || !res.data) {
          showToast(res?.message || 'Unable to publish session.');
          return;
        }
        const created = {
          id: res.data._id || res.data.id,
          ...sessionForm,
          registered: res.data.registeredCount || 0,
        };
        setSessions((prev) => [created, ...prev]);
        showToast(`Published new session "${sessionForm.title}" to schedule.`);
      }
      closeActiveModal();
    } catch {
      showToast('Unable to reach server to save schedule session.');
    } finally {
      submittingActionsRef.current.delete('session_submit');
    }
  };

  const handleDeleteSession = async (id, title) => {
    const lockKey = `del_sess_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.schedules.remove(id);
      if (res && res.success === false) {
        showToast(res.message || `Unable to remove session "${title}".`);
        return;
      }
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast(`Removed session "${title}" from summit schedule.`);
    } catch {
      showToast('Unable to reach server to remove session.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  // Broadcast & Support Tickets
  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim() || broadcastStatus === 'sent') return;
    if (submittingActionsRef.current.has('broadcast')) return;
    submittingActionsRef.current.add('broadcast');

    try {
      const res = await api.registrations.broadcastAlert(broadcastMessage.trim());
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to dispatch organizer broadcast.');
        return;
      }
      setBroadcastStatus('sent');
      showToast('Alert broadcasted across venue telemetry, turnstiles, and portals.');
      if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
      broadcastTimerRef.current = setTimeout(() => {
        setBroadcastStatus('idle');
        setBroadcastMessage('');
      }, 2000);
    } catch {
      showToast('Unable to reach server to dispatch broadcast.');
    } finally {
      submittingActionsRef.current.delete('broadcast');
    }
  };

  const handleReplyTicket = async (id) => {
    const draft = (replyDrafts[id] || '').trim();
    if (!draft) {
      showToast('Enter a reply message before sending.');
      return;
    }
    const lockKey = `reply_tkt_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.tickets.update(id, { reply: draft, status: 'answered' });
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to post ticket reply.');
        return;
      }
      setTickets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, reply: draft, status: 'answered' } : t))
      );
      setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
      showToast('Reply sent and saved to ticket thread.');
    } catch {
      showToast('Unable to reach server to post reply.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleResolveTicket = async (id) => {
    const lockKey = `resolve_tkt_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    const draft = (replyDrafts[id] || '').trim();
    try {
      const res = await api.tickets.update(id, {
        status: 'resolved',
        ...(draft ? { reply: draft } : {}),
      });
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to resolve ticket.');
        return;
      }
      setTickets((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status: 'resolved', ...(draft ? { reply: draft } : {}) } : t
        )
      );
      if (draft) setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
      showToast('Support ticket marked resolved and persisted.');
    } catch {
      showToast('Unable to reach server to resolve ticket.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const liveTotalCapacity = analytics?.scheduleStats?.totalCapacity ?? sessions.reduce((a, s) => a + (Number(s.capacity) || 0), 0);
  const liveTotalRegistered = analytics?.scheduleStats?.totalRegistered ?? sessions.reduce((a, s) => a + (Number(s.registered) || 0), 0);
  const liveEngagementPct = liveTotalCapacity > 0 ? Math.min(100, Math.round((liveTotalRegistered / liveTotalCapacity) * 100)) : 0;

  const liveTotalBooths = analytics?.boothStats?.total ?? expos.reduce((a, e) => a + (Number(e.totalBooths) || 0), 0);
  const liveBookedBooths = analytics?.boothStats?.booked ?? expos.reduce((a, e) => a + (Number(e.allocatedBooths) || 0), 0);
  const liveHeldBooths = analytics?.boothStats?.held ?? 0;
  const liveAvailableBooths = Math.max(0, liveTotalBooths - liveBookedBooths - liveHeldBooths);

  const liveApprovedApps = analytics?.exhibitorStats?.approved ?? applications.filter((a) => a.status === 'approved').length;
  const livePendingApps = analytics?.exhibitorStats?.pending ?? applications.filter((a) => a.status === 'pending').length;

  const liveHallMetrics =
    analytics?.hallMetrics && analytics.hallMetrics.length > 0
      ? analytics.hallMetrics.map((h, i) => ({
          hall: h.hall,
          visitorsToday: h.booked,
          totalBooths: h.totalBooths,
          availableBooths: h.available,
          heldBooths: h.held,
          avgDwell: `${h.available} open`,
          occupancyPct: h.occupancyPct,
          color: ['bg-brand', 'bg-sage', 'bg-status-available', 'bg-camel'][i % 4],
        }))
      : BOOTH_TRAFFIC_METRICS.map((h) => ({
          ...h,
          totalBooths: 12,
          availableBooths: 4,
          heldBooths: 1,
        }));

  const liveRegistrationCount = analytics?.registrationCount ?? 0;
  const liveOpenTickets = tickets.filter((t) => t.status === 'open').length;
  const liveResolvedTickets = tickets.filter((t) => t.status === 'resolved').length;

  const boothPieData = [
    { key: 'booked', name: 'Booked', value: liveBookedBooths, color: '#d2ff00' },
    { key: 'held', name: 'Held (Mutex)', value: liveHeldBooths, color: '#ff6b00' },
    { key: 'available', name: 'Available', value: liveAvailableBooths, color: '#b2c73a' },
  ];
  const boothOccupiedPct =
    liveTotalBooths > 0 ? `${Math.round((liveBookedBooths / liveTotalBooths) * 100)}%` : '0%';

  const exhibitorStatusPieData = [
    { key: 'approved', name: 'Approved', value: liveApprovedApps, color: '#d2ff00' },
    { key: 'pending', name: 'Pending', value: livePendingApps, color: '#ff8a33' },
    {
      key: 'flagged',
      name: 'Flagged',
      value: applications.filter((a) => a.status === 'flagged').length,
      color: '#ff6b00',
    },
    {
      key: 'rejected',
      name: 'Rejected',
      value: applications.filter((a) => a.status === 'rejected').length,
      color: '#ff6b4a',
    },
  ];

  const TRACK_COLORS = ['#d2ff00', '#b2c73a', '#ff8a33', '#ff6b00', '#dde1d2'];
  const trackCounts = sessions.reduce((acc, s) => {
    const key = s.track || 'General';
    acc[key] = (acc[key] || 0) + Math.max(1, Number(s.registered) || 0);
    return acc;
  }, {});
  const sessionTrackPieData = Object.entries(trackCounts).map(([trackName, value], idx) => ({
    key: trackName,
    name: trackName,
    value,
    color: TRACK_COLORS[idx % TRACK_COLORS.length],
  }));

  // Analytics CSV Export
  const handleExportAnalyticsReport = () => {
    const csvRows = [
      ['Section', 'Item', 'Metric A', 'Metric B', 'Status'],
      ...liveHallMetrics.map((h) => [
        'Hall Allocation',
        h.hall,
        `${h.visitorsToday} booked / ${h.totalBooths} total`,
        h.avgDwell,
        `${h.occupancyPct}% Occupied`,
      ]),
      ...sessions.map((s) => [
        'Session Popularity',
        s.title,
        `${s.registered}/${s.capacity} registered`,
        s.location,
        s.day,
      ]),
      ...applications.map((a) => [
        'Exhibitor Application',
        a.company,
        `Booth ${a.booth}`,
        a.category || a.tier || 'Standard',
        a.status.toUpperCase(),
      ]),
    ];

    const csvString = csvRows.map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eventsphere-executive-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Generated & downloaded full EventSphere Analytics CSV report.');
  };

  // Executive Themed Analytics PDF Export
  const handleExportAnalyticsPdf = () => {
    downloadPdfDocument({
      filename: `eventsphere-executive-report-${new Date().toISOString().split('T')[0]}.pdf`,
      title: `${primaryExpo?.title || 'EventSphere'} - Executive Analytics Report`,
      subtitle: `${primaryExpo?.venue || 'Convention Venue'} | ${expos.length} Active Summits | Floor & Gate Telemetry`,
      category: 'ORGANIZER EXECUTIVE REPORT',
      stats: [
        {
          label: 'Session Engagement',
          value: `${liveTotalRegistered.toLocaleString()} / ${liveTotalCapacity.toLocaleString()}`,
          sub: 'Seats Filled Across Stages',
          accent: 'lime',
        },
        {
          label: 'Booth Inventory',
          value: `${liveBookedBooths} / ${liveTotalBooths}`,
          sub: `${boothOccupiedPct} Occupied`,
          accent: 'sage',
        },
        {
          label: 'Exhibitor Pipeline',
          value: `${liveApprovedApps} Approved`,
          sub: `${livePendingApps} Pending Review`,
          accent: 'amber',
        },
        {
          label: 'Passes & Support',
          value: `${liveRegistrationCount} Passes`,
          sub: `${liveOpenTickets} Open | ${liveResolvedTickets} Resolved`,
          accent: 'lime',
        },
      ],
      charts: [
        {
          title: 'Floor Booth Inventory Composition',
          subtitle: 'Live allocation between booked pavilions, active mutex holds, and open inventory',
          type: 'stacked',
          items: boothPieData.map((b) => ({
            label: b.name,
            value: b.value,
            displayValue: `${b.value} booths`,
            color: b.color,
          })),
        },
        {
          title: 'Exhibitor Approval Pipeline Breakdown',
          subtitle: 'Application distribution by operational vetting state',
          type: 'stacked',
          items: exhibitorStatusPieData.map((s) => ({
            label: s.name,
            value: s.value,
            displayValue: `${s.value} apps`,
            color: s.color,
          })),
        },
        {
          title: 'Hall Occupancy & Capacity Utilization',
          subtitle: 'Booked booths versus total floor capacity per hall',
          type: 'bar',
          items: liveHallMetrics.map((h, idx) => ({
            label: h.hall,
            value: Number(h.visitorsToday) || 0,
            max: Math.max(1, Number(h.totalBooths) || 12),
            displayValue: `${h.visitorsToday}/${h.totalBooths} (${h.occupancyPct}%)`,
            color: ['#d2ff00', '#b2c73a', '#ff6b00', '#ff8a33'][idx % 4],
          })),
        },
        ...(sessionTrackPieData.length > 0
          ? [
              {
                title: 'Session Attendance by Technical Track',
                subtitle: 'Registered delegates aggregated across active agenda tracks',
                type: 'bar',
                items: sessionTrackPieData.map((t) => ({
                  label: t.name,
                  value: t.value,
                  displayValue: `${t.value} registered`,
                  color: t.color,
                })),
              },
            ]
          : []),
      ],
      tables: [
        {
          title: 'Hall Allocation & Floor Capacity Matrix',
          headers: ['Hall / Concourse', 'Booked / Total', 'Held', 'Open Slots', 'Occupancy'],
          colFractions: [0.36, 0.18, 0.12, 0.18, 0.16],
          rows: liveHallMetrics.map((h) => [
            h.hall,
            `${h.visitorsToday} / ${h.totalBooths}`,
            String(h.heldBooths ?? 0),
            String(h.availableBooths ?? 0),
            `${h.occupancyPct}%`,
          ]),
        },
        {
          title: 'Top Summit Sessions & Stage Capacity',
          headers: ['Session Title', 'Track', 'Stage', 'Registered', 'Day'],
          colFractions: [0.36, 0.18, 0.2, 0.15, 0.11],
          rows: sessions.slice(0, 10).map((s) => [
            s.title,
            s.track || 'General',
            s.location || 'Main Stage',
            `${s.registered}/${s.capacity}`,
            s.day || 'Day 1',
          ]),
        },
        {
          title: 'Exhibitor Applications Ledger',
          headers: ['Company', 'Booth', 'Category / Tier', 'Status'],
          colFractions: [0.34, 0.16, 0.32, 0.18],
          rows: applications.slice(0, 12).map((a) => [
            a.company,
            a.booth || 'TBD',
            a.category || a.tier || 'Standard',
            String(a.status || 'pending').toUpperCase(),
          ]),
        },
      ],
    });
    showToast('Downloaded themed EventSphere Executive Analytics PDF report.');
  };

  const filteredApps =
    filterStatus === 'all'
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  const primaryExpo = expos.find((e) => e.status === 'active') || expos[0] || null;
  const showSection = (sectionId) => activeTab === 'overview' || activeTab === sectionId;

  if (showSkeleton) {
    return <DashboardPageSkeleton activeRole="organizer" cardRows={6} />;
  }

  return (
    <DashboardLayout activeRole="organizer">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner / Hero Title */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-subtle text-xs font-sans font-medium text-ink-secondary mb-2">
            <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep" />
            <span>Organizer Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary">
            {primaryExpo?.title || 'EventSphere Command Center'}
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary font-sans mt-1">
            {primaryExpo?.venue || 'Convention Venue'} • <span className="font-mono">{expos.length}</span> Active Summits
          </p>
        </div>

        {/* Top Header Export Action */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportAnalyticsPdf}
            className="px-3.5 py-2.5 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status font-semibold text-xs font-sans transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <FontAwesomeIcon icon={faFilePdf} className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportAnalyticsReport}
            className="px-3.5 py-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary font-medium text-xs font-sans transition-colors flex items-center gap-2 cursor-pointer"
          >
            <FontAwesomeIcon icon={faFileCsv} className="w-3.5 h-3.5 text-brand-deep" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 1. Executive Telemetry Overview Grid (Live DB Aggregation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Session Engagement</span>
            <FontAwesomeIcon icon={faUsers} className="text-bronze-ink" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {liveTotalRegistered.toLocaleString()}
            </span>
            <span className="text-xs font-mono text-ink-secondary">
              / {liveTotalCapacity.toLocaleString()} seats
            </span>
          </div>
          <div className="w-full bg-surface h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-sage h-full rounded-full transition-all duration-500" style={{ width: `${liveEngagementPct}%` }} />
          </div>
          <span className="block text-[11px] font-sans text-brand-deep mt-2">
            <span className="font-mono font-semibold">{liveEngagementPct}%</span> Seat Utilization ({sessions.length} Sessions)
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Booth Allocations</span>
            <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{liveBookedBooths}</span>
            <span className="text-xs font-mono text-ink-secondary">/ {liveTotalBooths} booked</span>
          </div>
          <span className="block text-[11px] font-sans text-brand-deep mt-2">
            <span className="font-mono font-semibold">{liveAvailableBooths}</span> Open •{' '}
            <span className="font-mono font-semibold">{liveHeldBooths}</span> Active Holds
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Exhibitor Pipeline</span>
            <FontAwesomeIcon icon={faLock} className="text-brand-deep" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{applications.length}</span>
            <span className="text-xs font-sans text-ink-secondary">Registered Orgs</span>
          </div>
          <span className="block text-[11px] font-sans text-brand-deep mt-2">
            <span className="font-mono font-semibold">{liveApprovedApps}</span> Approved •{' '}
            <span className="font-mono font-semibold">{livePendingApps}</span> Pending Review
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Passes & Support Queue</span>
            <FontAwesomeIcon icon={faServer} className="text-brand-deep" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{liveRegistrationCount}</span>
            <span className="text-xs font-sans text-ink-secondary">Issued Passes</span>
          </div>
          <span className="block text-[11px] font-sans text-brand-deep mt-2">
            <span className="font-mono font-semibold">{liveOpenTickets}</span> Open •{' '}
            <span className="font-mono font-semibold">{liveResolvedTickets}</span> Resolved
          </span>
        </div>
      </div>

      {/* Workspace Sub-Navigation Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-sans whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-brand border-brand text-on-brand font-semibold shadow-sm'
                : 'bg-sidebar border-subtle text-ink-secondary hover:text-ink-primary font-medium'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 2. Expo Events Directory (Full Create / Edit / Delete CRUD) */}
      {showSection('expos') && (
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Expo Events
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Configure dates, themes, and floor capacity
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateExpoModal}
              className="px-3.5 py-2 rounded-xl bg-surface hover:bg-brand border border-subtle hover:border-brand text-ink-primary hover:text-on-brand text-xs font-sans font-medium transition-colors cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              <span>Add Expo</span>
            </button>
          </div>

          {expos.length === 0 ? (
            <div className="p-8 rounded-2xl bg-app border border-subtle text-center text-xs font-sans text-ink-secondary">
              No expos configured yet. Click &ldquo;Add Expo&rdquo; above to launch your first summit.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {expos.map((expo) => {
              const fillPct = expo.totalBooths
                ? Math.min(100, Math.round((expo.allocatedBooths / expo.totalBooths) * 100))
                : 0;
              return (
                <EntityModalCard
                  key={expo.id}
                  title={expo.title}
                  indicatorClassName={
                    expo.status === 'active'
                      ? 'bg-status-available animate-pulse'
                      : expo.status === 'upcoming'
                      ? 'bg-brand'
                      : 'bg-bronze-ink'
                  }
                  renderContent={() => (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-sans font-semibold text-brand-deep uppercase tracking-wide">
                          {expo.industry}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-sans font-semibold uppercase ${
                            STATUS_BADGE_STYLES[expo.status] || STATUS_BADGE_STYLES.planning
                          }`}
                        >
                          {expo.status}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold font-display text-ink-primary leading-snug mb-1.5">
                        {expo.title}
                      </h3>
                      {expo.theme && (
                        <p className="text-sm font-sans text-ink-secondary mb-5">{expo.theme}</p>
                      )}

                      <div className="space-y-2.5 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary mb-5">
                        <div className="flex items-center gap-2">
                          <FontAwesomeIcon icon={faLocationDot} className="text-brand-deep w-3.5" />
                          <span className="text-ink-primary font-medium">
                            {expo.venue} • {expo.city}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FontAwesomeIcon icon={faCalendarDays} className="text-bronze-ink w-3.5" />
                          <span className="font-mono text-ink-primary">
                            {expo.startDate} → {expo.endDate}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs font-sans text-ink-secondary mb-1.5">
                          <span>Floor Allocation</span>
                          <span className="text-ink-primary font-mono font-semibold">
                            {expo.allocatedBooths} / {expo.totalBooths} ({fillPct}%)
                          </span>
                        </div>
                        <div className="w-full bg-surface-deep h-2 rounded-full overflow-hidden">
                          <div className="bg-brand h-full rounded-full" style={{ width: `${fillPct}%` }} />
                        </div>
                      </div>
                    </div>
                  )}
                  renderFooter={(close) => (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          openEditExpoModal(expo);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} className="w-3 h-3 text-bronze-ink" />
                        <span>Edit Expo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          handleDeleteExpo(expo.id, expo.title);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border border-subtle text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                      <button
                        type="button"
                        onClick={close}
                        className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors cursor-pointer"
                      >
                        Done
                      </button>
                    </>
                  )}
                />
              );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Exhibitor Contract Applications & Booth Assignment Table */}
      {showSection('contracts') && (
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Exhibitor Applications & Booth Allocation
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Approve exhibitors and assign floor booth spaces
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 bg-app p-1 rounded-xl border border-subtle overflow-x-auto">
                {['all', 'pending', 'approved', 'flagged', 'rejected'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={`px-3 py-1 rounded-lg text-xs font-sans capitalize transition-all cursor-pointer ${
                      filterStatus === status
                        ? 'bg-surface text-ink-primary border border-brand font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary font-medium'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={openCreateExhibitorModal}
                className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                <span>Add Exhibitor</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-subtle text-ink-secondary text-[11px] font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Booth</th>
                  <th className="py-3 px-4">Power & Fiber</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle/50">
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-xs text-ink-secondary">
                      No exhibitor applications match the &ldquo;{filterStatus}&rdquo; filter.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-surface/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-ink-primary block">{app.company}</span>
                      <span className="text-[11px] text-ink-secondary block">{app.contact}</span>
                    </td>
                    <td className="py-3.5 px-4 text-ink-primary">
                      <span className="font-semibold font-mono">
                        {app.booth} <span className="font-sans font-normal text-ink-secondary">({app.tier})</span>
                      </span>
                      <span className="block text-[11px] text-brand-deep">{app.hall}</span>
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary font-mono text-[11px]">{app.power}</td>
                    <td className="py-3.5 px-4 text-ink-primary text-xs font-medium">{app.category || app.tier}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          STATUS_BADGE_STYLES[app.status] || STATUS_BADGE_STYLES.pending
                        }`}
                      >
                        {app.status}
                      </span>
                      {app.status === 'rejected' && app.rejectionReason && (
                        <span
                          title={app.rejectionReason}
                          className="block text-[11px] text-coral-ink mt-1 max-w-[180px] truncate font-sans"
                        >
                          {app.rejectionReason}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditExhibitorModal(app)}
                          className="px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                          title="Edit Exhibitor Profile & Specs"
                        >
                          <FontAwesomeIcon icon={faPenToSquare} className="w-2.5 h-2.5 text-brand-deep" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openBoothAssignment(app)}
                          className="px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                          title="Assign or Re-allocate Floor Booth"
                        >
                          <FontAwesomeIcon icon={faLayerGroup} className="w-2.5 h-2.5 text-bronze-ink" />
                          <span>Assign Booth</span>
                        </button>
                        {app.status !== 'approved' && canExhibitorTransitionTo(app.status, 'approved') && (
                          <button
                            type="button"
                            onClick={() => handleApprove(app.id)}
                            className="px-2.5 py-1 rounded-lg bg-status-available hover:bg-status-available-hover text-on-status text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <FontAwesomeIcon icon={faCheck} className="w-2.5 h-2.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {app.status === 'rejected' && canExhibitorTransitionTo(app.status, 'pending') && (
                          <button
                            type="button"
                            onClick={() => handleReopen(app.id)}
                            className="px-2.5 py-1 rounded-lg bg-brand/20 hover:bg-brand/30 text-brand-deep border border-brand/40 text-xs font-medium transition-colors cursor-pointer"
                            title="Reopen Rejected Application for Review"
                          >
                            Reopen
                          </button>
                        )}
                        {app.status !== 'rejected' && canExhibitorTransitionTo(app.status, 'rejected') && (
                          <button
                            type="button"
                            onClick={() => openRejectModal(app)}
                            className="px-2.5 py-1 rounded-lg bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border border-subtle text-xs transition-colors cursor-pointer"
                            title="Reject Application with Reason"
                          >
                            <FontAwesomeIcon icon={faXmark} className="w-2.5 h-2.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteExhibitor(app)}
                          className="px-2.5 py-1 rounded-lg bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border border-subtle text-xs transition-colors cursor-pointer"
                          title="Delete Exhibitor & Release Booth"
                        >
                          <FontAwesomeIcon icon={faTrashCan} className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3B. Admin & Team Accounts Manager (Create Admins / Exhibitors, Manage Roles, Delete) */}
      {showSection('accounts') && (
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Admins &amp; Team Accounts
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Create admin and exhibitor accounts or update member roles.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 bg-app p-1 rounded-xl border border-subtle">
                {['all', 'admin', 'exhibitor', 'attendee'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAccountRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-sans capitalize transition-all cursor-pointer ${
                      accountRoleFilter === r
                        ? 'bg-surface text-ink-primary border border-brand font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => openCreateAccountModal('admin')}
                className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                <span>Add Admin</span>
              </button>
            </div>
          </div>

          {(() => {
            const visibleUsers = usersList.filter(
              (u) => accountRoleFilter === 'all' || u.role === accountRoleFilter
            );
            if (visibleUsers.length === 0) {
              return (
                <div className="p-8 rounded-2xl bg-app border border-subtle text-center text-xs font-sans text-ink-secondary">
                  No accounts found for the &ldquo;{accountRoleFilter}&rdquo; filter.
                </div>
              );
            }
            return (
              <div className="overflow-x-auto max-h-[340px] overflow-y-auto rounded-2xl border border-subtle/60">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead className="sticky top-0 bg-sidebar border-b border-subtle z-10">
                    <tr className="text-ink-secondary text-[11px] font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">User &amp; Pass ID</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Company / Org</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-subtle/50">
                    {visibleUsers.map((u) => {
                      const isSelf =
                        (currentAdminUser?.id && u.id === currentAdminUser.id) ||
                        (currentAdminUser?.email && u.email?.toLowerCase() === currentAdminUser.email.toLowerCase());
                      return (
                        <tr key={u.id || u.email} className="hover:bg-surface/40 transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-semibold text-ink-primary block">
                              {u.name} {isSelf && <span className="text-[10px] text-brand-deep font-mono">(You)</span>}
                            </span>
                            {u.badgePassId && (
                              <span className="text-[11px] font-mono text-ink-secondary">{u.badgePassId}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-ink-secondary">{u.email}</td>
                          <td className="py-3 px-4 text-ink-primary">{u.company || '—'}</td>
                          <td className="py-3 px-4">
                            <select
                              value={u.role}
                              disabled={isSelf}
                              onChange={(e) => handleChangeUserRole(u, e.target.value)}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold uppercase focus:outline-none ${
                                u.role === 'admin'
                                  ? 'bg-brand/15 border-brand/40 text-brand-deep'
                                  : u.role === 'exhibitor'
                                  ? 'bg-sage/15 border-sage/40 text-bronze-ink'
                                  : 'bg-app border-subtle text-ink-secondary'
                              } ${isSelf ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                              <option value="attendee">attendee</option>
                              <option value="exhibitor">exhibitor</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleDeleteUserAccount(u)}
                              className={`px-2.5 py-1 rounded-lg border text-xs transition-colors flex items-center gap-1 ml-auto ${
                                isSelf
                                  ? 'bg-surface/40 border-subtle text-ink-muted cursor-not-allowed'
                                  : 'bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border-subtle cursor-pointer'
                              }`}
                              title={isSelf ? 'Cannot delete active session' : 'Delete User Account'}
                            >
                              <FontAwesomeIcon icon={faTrashCan} className="w-2.5 h-2.5" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      )}

      {/* 3C. Live Floor Booth Inventory Manager (Add / Edit / Release / Delete Booths) */}
      {showSection('inventory') && (
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Floor Booth Inventory
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Manage floor booth pricing, power specs, and availability.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 bg-app p-1 rounded-xl border border-subtle overflow-x-auto">
                {EXHIBITOR_HALLS.map((hallName) => (
                  <button
                    key={hallName}
                    type="button"
                    onClick={() => setInventoryHall(hallName)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-sans whitespace-nowrap transition-all cursor-pointer ${
                      inventoryHall === hallName
                        ? 'bg-surface text-ink-primary border border-brand font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {hallName.split(' (')[0]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 bg-app p-1 rounded-xl border border-subtle">
                {['all', 'available', 'held', 'booked'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setInventoryStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-sans capitalize transition-all cursor-pointer ${
                      inventoryStatusFilter === st
                        ? 'bg-surface text-ink-primary border border-brand font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={openCreateInventoryBoothModal}
                className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                <span>Add Booth</span>
              </button>
            </div>
          </div>

          {(() => {
            const hallFiltered = boothsCatalog
              .filter((b) => (b.hall || EXHIBITOR_HALLS[0]) === inventoryHall)
              .filter((b) => inventoryStatusFilter === 'all' || b.status === inventoryStatusFilter);

            if (hallFiltered.length === 0) {
              return (
                <div className="p-8 rounded-2xl bg-app border border-subtle text-center text-xs font-sans text-ink-secondary">
                  No booths match the &ldquo;{inventoryStatusFilter}&rdquo; filter in {inventoryHall}.
                </div>
              );
            }

            return (
              <div className="overflow-x-auto max-h-[380px] overflow-y-auto rounded-2xl border border-subtle/60">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead className="sticky top-0 bg-sidebar border-b border-subtle z-10">
                    <tr className="text-ink-secondary text-[11px] font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Booth #</th>
                      <th className="py-3 px-4">Tier &amp; Size</th>
                      <th className="py-3 px-4">Power &amp; Fiber</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Status / Occupant</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-subtle/50">
                    {hallFiltered.map((b) => (
                      <tr key={b._id || `${b.hall}-${b.boothNumber}`} className="hover:bg-surface/40 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-ink-primary">{b.boothNumber}</td>
                        <td className="py-3 px-4 text-ink-primary">
                          <span className="font-medium block">{getBoothTierLabel(b)}</span>
                          <span className="text-[11px] text-ink-secondary font-mono">{b.dimensions}</span>
                        </td>
                        <td className="py-3 px-4 text-ink-secondary font-mono text-[11px]">{b.power}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-brand-deep">
                          ${Number(b.price || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                              b.status === 'available'
                                ? 'bg-status-available/15 text-brand-deep border border-status-available/30'
                                : b.status === 'held'
                                ? 'bg-camel/15 text-coral-ink border border-camel/30'
                                : 'bg-surface text-ink-secondary border border-subtle'
                            }`}
                          >
                            {b.status}
                          </span>
                          {(b.bookedCompany || b.heldCompanyName) && (
                            <span className="block text-[11px] text-ink-secondary mt-0.5">
                              {b.bookedCompany || b.heldCompanyName}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditInventoryBoothModal(b)}
                              className="px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} className="w-2.5 h-2.5 text-bronze-ink" />
                              <span>Edit</span>
                            </button>
                            {(b.status === 'booked' || b.status === 'held') && (
                              <button
                                type="button"
                                onClick={() => handleReleaseInventoryBooth(b)}
                                className="px-2.5 py-1 rounded-lg bg-surface hover:bg-status-danger/20 text-coral-ink border border-status-danger/30 text-xs font-medium transition-colors cursor-pointer"
                              >
                                Release
                              </button>
                            )}
                            {b.status === 'available' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteInventoryBooth(b)}
                                className="px-2 py-1 rounded-lg bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border border-subtle text-xs transition-colors cursor-pointer"
                                title="Delete Available Booth"
                              >
                                <FontAwesomeIcon icon={faTrashCan} className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      )}

      {/* 4. Multi-Track Schedule Builder (Create / Edit / Delete Sessions) */}
      {showSection('schedule') && (
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Summit Schedule
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Assign speakers, topics, slots, and stages
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateSessionModal}
              className="px-3.5 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage text-xs font-sans font-medium transition-colors cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              <span>Add Session</span>
            </button>
          </div>

          {sessions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-app border border-subtle text-center text-xs font-sans text-ink-secondary">
              No conference sessions scheduled yet. Click &ldquo;Add Session&rdquo; to publish a talk.
            </div>
          ) : (
            <div className="space-y-2.5">
              {sessions.map((session) => {
              const fillPct = session.capacity
                ? Math.min(100, Math.round((session.registered / session.capacity) * 100))
                : 0;
              return (
                <EntityModalCard
                  key={session.id}
                  title={session.title}
                  indicatorClassName="bg-sage"
                  cardClassName="hover:border-sage/50"
                  renderContent={() => (
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-sans mb-3">
                        <span className="px-2.5 py-0.5 rounded bg-brand/20 text-brand-deep font-semibold">
                          {session.track}
                        </span>
                        <span className="text-bronze-ink font-semibold">{session.day}</span>
                        <span className="text-ink-secondary font-mono flex items-center gap-1 ml-auto">
                          <FontAwesomeIcon icon={faClock} className="w-3" />
                          {session.time}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold font-display text-ink-primary mb-4">
                        {session.title}
                      </h3>

                      <div className="space-y-2.5 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary mb-4">
                        <div className="flex justify-between">
                          <span>Speaker</span>
                          <strong className="text-ink-primary">{session.speaker}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Location</span>
                          <span className="text-ink-primary flex items-center gap-1.5">
                            <FontAwesomeIcon icon={faLocationDot} className="text-brand-deep w-3" />
                            {session.location}
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-subtle/60">
                          <span>Seat Demand</span>
                          <span className="font-mono text-ink-primary font-semibold">
                            {session.registered} / {session.capacity} ({fillPct}%)
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                  renderFooter={(close) => (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          openEditSessionModal(session);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} className="w-3 h-3 text-bronze-ink" />
                        <span>Edit Session</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          handleDeleteSession(session.id, session.title);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border border-subtle text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                      <button
                        type="button"
                        onClick={close}
                        className="px-4 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage text-xs font-sans font-semibold transition-colors cursor-pointer"
                      >
                        Done
                      </button>
                    </>
                  )}
                />
              );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. Analytics, Turnstiles, Emergency Broadcast & Support Queue */}
      {showSection('analytics') && (
        <div className="space-y-6">
          {/* Interactive Recharts Analytics Row */}
          <Suspense
            fallback={
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-[290px] rounded-3xl bg-sidebar border border-subtle p-6 flex items-center justify-center text-xs text-ink-secondary">
                  Loading booth distribution chart...
                </div>
                <div className="h-[290px] rounded-3xl bg-sidebar border border-subtle p-6 flex items-center justify-center text-xs text-ink-secondary">
                  Loading analytics breakdown...
                </div>
              </div>
            }
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <InteractivePieChart
                title="Floor Booth Distribution"
                subtitle="Click any slice or legend item to highlight live booth inventory"
                data={boothPieData}
                activeKey={selectedBoothSlice}
                onSelectSlice={(entry) =>
                  setSelectedBoothSlice((prev) => (prev === entry.key ? null : entry.key))
                }
                centerValue={boothOccupiedPct}
                centerLabel="Booked"
                unitLabel="booths"
                emptyMessage="No booth allocation data available yet."
              />

              <InteractivePieChart
                title={
                  chartViewMode === 'contracts'
                    ? 'Exhibitor Pipeline Status'
                    : 'Session Demand by Track'
                }
                subtitle={
                  chartViewMode === 'contracts'
                    ? 'Click a status slice to filter the Exhibitor Contracts table'
                    : 'Registered attendee share grouped across summit tracks'
                }
                data={chartViewMode === 'contracts' ? exhibitorStatusPieData : sessionTrackPieData}
                activeKey={
                  chartViewMode === 'contracts'
                    ? filterStatus === 'all'
                      ? null
                      : filterStatus
                    : selectedTrackSlice
                }
                onSelectSlice={(entry) => {
                  if (chartViewMode === 'contracts') {
                    const next = filterStatus === entry.key ? 'all' : entry.key;
                    setFilterStatus(next);
                    showToast(
                      next === 'all'
                        ? 'Showing all exhibitor contracts.'
                        : `Filtered exhibitor table by "${entry.name}".`
                    );
                  } else {
                    setSelectedTrackSlice((prev) => (prev === entry.key ? null : entry.key));
                  }
                }}
                unitLabel={chartViewMode === 'contracts' ? 'apps' : 'seats'}
                emptyMessage={
                  chartViewMode === 'contracts'
                    ? 'No exhibitor applications submitted yet.'
                    : 'No active sessions scheduled yet.'
                }
                headerRight={
                  <div className="flex items-center gap-1 bg-app p-1 rounded-xl border border-subtle text-[11px] font-sans">
                    <button
                      type="button"
                      onClick={() => setChartViewMode('contracts')}
                      className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                        chartViewMode === 'contracts'
                          ? 'bg-surface text-ink-primary border border-brand font-semibold'
                          : 'text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      Contracts
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartViewMode('tracks')}
                      className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                        chartViewMode === 'tracks'
                          ? 'bg-surface text-ink-primary border border-brand font-semibold'
                          : 'text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      Tracks
                    </button>
                  </div>
                }
              />
            </div>
          </Suspense>

          {/* Engagement & Traffic Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-bold font-display text-ink-primary flex items-center gap-2">
                    <FontAwesomeIcon icon={faChartBar} className="text-brand-deep" />
                    <span>Hall Occupancy & Booth Traffic</span>
                  </h3>
                  <p className="text-xs text-ink-secondary font-sans mt-0.5">
                    Live booked booths and floor capacity per hall
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleExportAnalyticsPdf}
                    className="px-2.5 py-1 rounded-lg bg-status-available hover:bg-status-available-hover text-xs font-sans font-semibold text-on-status transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faFilePdf} className="w-2.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportAnalyticsReport}
                    className="px-2.5 py-1 rounded-lg bg-surface hover:bg-brand border border-subtle text-xs font-sans font-medium text-ink-primary hover:text-on-brand transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faDownload} className="w-2.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {liveHallMetrics.map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-sans">
                      <span className="text-ink-primary font-medium">{item.hall}</span>
                      <span className="text-ink-secondary font-mono">
                        <strong className="text-ink-primary">{item.visitorsToday}</strong> booked / {item.totalBooths} •{' '}
                        <span className="text-brand-deep">{item.avgDwell}</span>
                      </span>
                    </div>
                    <div className="w-full bg-surface h-2 rounded-full overflow-hidden">
                      <div
                        className={`${item.color} h-full rounded-full transition-all duration-500`}
                        style={{ width: `${item.occupancyPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Support & Feedback Tickets Queue */}
            <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-bold font-display text-ink-primary flex items-center gap-2">
                    <FontAwesomeIcon icon={faComments} className="text-bronze-ink" />
                    <span>Support Queue</span>
                  </h3>
                  <p className="text-xs text-ink-secondary font-sans mt-0.5">
                    Booth operational and drayage requests
                  </p>
                </div>
                <span className="text-xs font-sans text-brand-deep font-semibold">
                  <span className="font-mono">{tickets.filter((t) => t.status === 'open').length}</span> Open
                </span>
              </div>

              {tickets.length === 0 ? (
                <div className="p-6 rounded-2xl bg-app border border-subtle text-center text-xs font-sans text-ink-secondary">
                  No open support or feedback tickets in the queue.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tickets.map((tkt) => (
                    <EntityModalCard
                      key={tkt.id}
                      title={tkt.sender}
                      indicatorClassName={
                        tkt.status === 'resolved'
                          ? 'bg-status-available'
                          : tkt.status === 'answered'
                          ? 'bg-sage'
                          : 'bg-brand animate-pulse'
                      }
                      cardClassName="p-3.5"
                      renderContent={() => (
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-xs font-mono text-ink-muted">{tkt.time}</span>
                            <div className="flex items-center gap-2">
                              {tkt.category && (
                                <span className="text-[11px] font-sans text-bronze-ink font-semibold">
                                  {tkt.category}
                                </span>
                              )}
                              {tkt.rating && (
                                <span className="text-[11px] font-mono text-coral-ink">
                                  ★ {tkt.rating}/5
                                </span>
                              )}
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-sans font-semibold uppercase ${
                                  tkt.status === 'resolved'
                                    ? 'bg-status-available/15 text-brand-deep'
                                    : tkt.status === 'answered'
                                    ? 'bg-sage/20 text-bronze-ink'
                                    : 'bg-brand/15 text-coral-ink'
                                }`}
                              >
                                {tkt.status}
                              </span>
                            </div>
                          </div>
                          <h3 className="text-lg font-bold font-display text-ink-primary mb-3">{tkt.sender}</h3>
                          <p className="p-4 rounded-2xl bg-app border border-subtle text-sm font-sans text-ink-primary leading-relaxed">
                            {tkt.subject}
                          </p>
                          {tkt.reply && (
                            <p className="mt-3 p-3 rounded-xl bg-sage/10 border border-sage/30 text-xs font-sans text-brand-deep">
                              ↳ Organizer Reply: {tkt.reply}
                            </p>
                          )}
                          {tkt.status !== 'resolved' && (
                            <div className="mt-4">
                              <label className="block text-[11px] font-sans font-semibold text-ink-secondary mb-1.5">
                                Reply to Sender
                              </label>
                              <textarea
                                rows={2}
                                placeholder="Write operational guidance or reply..."
                                value={replyDrafts[tkt.id] || ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({ ...prev, [tkt.id]: e.target.value }))
                                }
                                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-xs font-sans text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none resize-none"
                              />
                            </div>
                          )}
                        </div>
                      )}
                      renderFooter={(close) => (
                        <>
                          {tkt.status !== 'resolved' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleReplyTicket(tkt.id)}
                                className="px-4 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage text-xs font-sans font-semibold transition-colors cursor-pointer"
                              >
                                Send Reply
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleResolveTicket(tkt.id);
                                  close();
                                }}
                                className="px-4 py-2 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status text-xs font-sans font-semibold transition-colors cursor-pointer"
                              >
                                Mark Resolved
                              </button>
                            </>
                          )}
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
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Turnstile Edge Gate Monitor & Emergency Broadcast Console */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Gate Throughput Monitor */}
            <div className="lg:col-span-2 rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold font-display text-ink-primary">
                    Turnstile Throughput
                  </h3>
                  <p className="text-xs text-ink-secondary font-sans">
                    Scans per gate node with anti-passback checks
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-status-available/15 text-brand-deep border border-status-available/30 text-[11px] font-sans font-semibold">
                  Edge Synced
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {gateMetrics.map((gate, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-app border border-subtle">
                    <div className="flex items-center justify-between text-xs font-sans text-ink-secondary mb-1.5">
                      <span className="font-semibold text-ink-primary">{gate.name}</span>
                      <span className="text-[11px] font-mono text-brand-deep">{gate.latencyMs}ms P99</span>
                    </div>
                    <div className="flex items-baseline justify-between mb-2">
                      <span className="text-xl font-bold font-mono text-ink-primary">
                        {gate.scansPerHour}
                      </span>
                      <span className="text-xs font-sans text-ink-secondary">scans / hr</span>
                    </div>
                    <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-brand h-full rounded-full"
                        style={{ width: `${gate.capacityPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-sans text-ink-secondary mt-2">
                      <span>Capacity: <span className="font-mono">{gate.capacityPct}%</span></span>
                      <span className="text-brand-deep font-medium">Passback OK</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Broadcast Console */}
            <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2 text-brand-deep">
                  <FontAwesomeIcon icon={faBullhorn} className="w-4 h-4" />
                  <h3 className="text-base font-bold font-display text-ink-primary">
                    Emergency Broadcast
                  </h3>
                </div>
                <p className="text-xs text-ink-secondary font-sans mb-4">
                  Send critical alerts to all attendee passes and booth tablets.
                </p>

                <form onSubmit={handleSendBroadcast} className="space-y-3">
                  <textarea
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    placeholder="Type alert message (e.g. Hall A doors open in 10 minutes)..."
                    rows={4}
                    className="w-full rounded-xl bg-app border border-subtle p-3 text-xs font-sans text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none resize-none"
                  />

                  <button
                    type="submit"
                    disabled={broadcastSent}
                    className={`w-full py-2.5 rounded-xl text-xs font-sans font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                      broadcastSent
                        ? 'bg-status-available text-on-status font-semibold shadow-sm'
                        : 'bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-sm'
                    }`}
                  >
                    <FontAwesomeIcon icon={broadcastSent ? faCheck : faBullhorn} className="w-3 h-3" />
                    <span>{broadcastSent ? 'Broadcast Sent!' : 'Broadcast Alert'}</span>
                  </button>
                </form>
              </div>

              <div className="mt-4 pt-3 border-t border-subtle/70 flex items-center justify-between text-[11px] font-sans text-ink-secondary">
                <span>Protected Session</span>
                <span className="text-brand-deep font-medium">Socket.IO Live</span>
              </div>
            </div>
          </div>

          {/* Organizer-Only Live Pass Check-In & Floor Lock Activity Stream */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-subtle/60">
              <div>
                <h3 className="text-base font-bold font-display text-ink-primary">
                  Live Pass &amp; Floor Activity Log
                </h3>
                <p className="text-xs text-ink-secondary font-sans">
                  Real-time gate pass check-ins, 10-minute booth holds, and venue broadcasts
                </p>
              </div>
              <span className="text-[11px] font-mono text-brand-deep">
                {telemetryFeed.length} Events Recorded
              </span>
            </div>

            {telemetryFeed.length === 0 ? (
              <div className="py-6 text-center text-xs font-mono text-ink-secondary bg-app rounded-2xl border border-subtle/70">
                No pass check-ins or floor lock events recorded in this session yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-[260px] overflow-y-auto no-scrollbar">
                {telemetryFeed.map((entry, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-app border border-subtle/75 text-xs font-mono"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-ink-secondary shrink-0">{entry.time}</span>
                      <span className="px-2 py-0.5 rounded bg-brand/15 text-brand-deep font-bold text-[10px] shrink-0">
                        {entry.event}
                      </span>
                      <span className="text-ink-primary truncate">
                        {entry.gate || entry.booth || entry.passId}
                        {entry.reason ? ` — ${entry.reason}` : ''}
                      </span>
                    </div>
                    <span className="text-ink-secondary text-[10px] shrink-0">
                      {entry.ms}ms
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Create or Edit Expo */}
      <PortalModal isOpen={showExpoModal} onClose={closeActiveModal} maxWidthClass="max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center text-brand-deep">
                  <FontAwesomeIcon icon={editingExpoId ? faPenToSquare : faPlus} className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-display text-ink-primary">
                    {editingExpoId ? 'Edit Expo' : 'Create Expo'}
                  </h3>
                  <span className="text-xs font-sans text-ink-secondary">
                    Dates, theme, and booth capacity
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleExpoFormSubmit} className="space-y-3.5 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1">Expo Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. World Quantum Computing Summit 2027"
                  value={expoForm.title}
                  onChange={(e) => setExpoForm({ ...expoForm, title: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Theme / Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g. Cryogenic Processors & Molecular Simulation"
                  value={expoForm.theme}
                  onChange={(e) => setExpoForm({ ...expoForm, theme: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Industry</label>
                  <select
                    value={expoForm.industry}
                    onChange={(e) => setExpoForm({ ...expoForm, industry: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  >
                    <option value="Robotics & AI">Robotics & AI</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Healthcare & BioTech">Healthcare & BioTech</option>
                    <option value="Automotive & EV">Automotive & EV</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Energy & Climate">Energy & Climate</option>
                    <option value="Silicon & Spatial Computing">Silicon & Spatial Computing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Booth Capacity</label>
                  <input
                    type="number"
                    min={10}
                    value={expoForm.totalBooths}
                    onChange={(e) => setExpoForm({ ...expoForm, totalBooths: Number(e.target.value) })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    value={expoForm.startDate}
                    onChange={(e) => setExpoForm({ ...expoForm, startDate: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">End Date</label>
                  <input
                    type="date"
                    value={expoForm.endDate}
                    onChange={(e) => setExpoForm({ ...expoForm, endDate: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Venue Center</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Moscone North"
                    value={expoForm.venue}
                    onChange={(e) => setExpoForm({ ...expoForm, venue: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">City / Country</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. San Francisco, CA"
                    value={expoForm.city}
                    onChange={(e) => setExpoForm({ ...expoForm, city: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingExpoId ? 'Save Changes' : 'Publish Expo'}
                </button>
              </div>
            </form>
      </PortalModal>

      {/* Modal: Create or Edit Schedule Session */}
      <PortalModal isOpen={showScheduleModal} onClose={closeActiveModal} maxWidthClass="max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold font-display text-ink-primary">
                {editingSessionId ? 'Edit Session' : 'Add Summit Session'}
              </h3>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSessionFormSubmit} className="space-y-3.5 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zero-Shot Tactile Manipulation in Heavy Assembly"
                  value={sessionForm.title}
                  onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-sage focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Speaker</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Aris Thorne"
                    value={sessionForm.speaker}
                    onChange={(e) => setSessionForm({ ...sessionForm, speaker: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-sage focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Track</label>
                  <select
                    value={sessionForm.track}
                    onChange={(e) => setSessionForm({ ...sessionForm, track: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-sage focus:outline-none"
                  >
                    <option value="Robotics & AI">Robotics & AI</option>
                    <option value="AI Infrastructure">AI Infrastructure</option>
                    <option value="Silicon & Hardware">Silicon & Hardware</option>
                    <option value="Executive & B2B">Executive & B2B</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Event Day</label>
                  <select
                    value={sessionForm.day}
                    onChange={(e) => setSessionForm({ ...sessionForm, day: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-sage focus:outline-none"
                  >
                    <option value="Day 1 (Oct 14)">Day 1 (Oct 14)</option>
                    <option value="Day 2 (Oct 15)">Day 2 (Oct 15)</option>
                    <option value="Day 3 (Oct 16)">Day 3 (Oct 16)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Time Slot</label>
                  <input
                    type="text"
                    required
                    value={sessionForm.time}
                    onChange={(e) => setSessionForm({ ...sessionForm, time: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-sage focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Stage Location</label>
                  <select
                    value={sessionForm.location}
                    onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-sage focus:outline-none"
                  >
                    <option value="Grand Arena Stage (Hall A)">Grand Arena Stage (Hall A)</option>
                    <option value="Stage 2: Neural Compute Hub (Hall B)">Stage 2: Neural Compute Hub (Hall B)</option>
                    <option value="Stage 3: Autonomous Robotics (Hall A)">Stage 3: Autonomous Robotics (Hall A)</option>
                    <option value="Autonomous Enclave (Hall C)">Autonomous Enclave (Hall C)</option>
                    <option value="Executive B2B Suite (Mezzanine)">Executive B2B Suite (Mezzanine)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Seat Capacity</label>
                  <input
                    type="number"
                    min={20}
                    value={sessionForm.capacity}
                    onChange={(e) => setSessionForm({ ...sessionForm, capacity: Number(e.target.value) })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-sage focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-on-sage font-semibold shadow-lg shadow-sage/30 transition-all cursor-pointer"
                >
                  {editingSessionId ? 'Update Session' : 'Publish Session'}
                </button>
              </div>
            </form>
      </PortalModal>

      {/* Modal: Assign / Re-assign Floor Plan Booth */}
      <PortalModal isOpen={Boolean(assignBoothApp)} onClose={closeActiveModal} maxWidthClass="max-w-md">
        {assignBoothApp && (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-display text-ink-primary">
                Assign Booth Space
              </h3>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs font-sans text-ink-secondary mb-5">
              Assigning floor space for <strong className="text-ink-primary">{assignBoothApp.company}</strong>.
            </p>

            <form onSubmit={handleConfirmBoothAssignment} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1.5">
                  Floor Booth Slot ({liveAssignableBooths.length > 0 ? `${liveAssignableBooths.length} open/current` : 'fallback catalog'})
                </label>
                <select
                  value={selectedNewBooth}
                  onChange={(e) => setSelectedNewBooth(e.target.value)}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-sage focus:outline-none"
                >
                  {(liveAssignableBooths.length > 0
                    ? liveAssignableBooths.map((b) => `${b.boothNumber} (${getBoothTierLabel(b)} - ${b.hall})`)
                    : AVAILABLE_BOOTH_SLOTS
                  ).map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Confirm & Lock Booth
                </button>
              </div>
            </form>
          </>
        )}
      </PortalModal>

      {/* Modal: Reject Exhibitor Application (Mandatory Reason) */}
      <PortalModal isOpen={Boolean(rejectTarget)} onClose={closeActiveModal} maxWidthClass="max-w-md">
        {rejectTarget && (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-coral-ink">
                <FontAwesomeIcon icon={faTriangleExclamation} className="w-4 h-4" />
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Reject Exhibitor Request
                </h3>
              </div>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs font-sans text-ink-secondary mb-4 leading-relaxed">
              Provide a clear reason for rejecting <strong className="text-ink-primary">{rejectTarget.company}</strong>. This message will be visible to the applicant so they can revise and reapply.
            </p>

            {rejectError && (
              <div className="mb-3 p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/40 text-coral-ink text-xs font-sans">
                {rejectError}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mb-3">
              {[
                'Incomplete product or safety compliance documentation.',
                'Selected pavilion category has reached hall capacity.',
                'Unable to verify company business credentials.',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setRejectReason(preset);
                    setRejectError('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-app hover:bg-surface border border-subtle text-[11px] font-sans text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer text-left"
                >
                  + {preset.slice(0, 42)}...
                </button>
              ))}
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1.5">
                  Rejection Reason <span className="text-coral-ink">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    if (rejectError) setRejectError('');
                  }}
                  placeholder="Explain what needs to be fixed or why this application was declined..."
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary focus:border-status-danger focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rejectReason.trim().length < 5}
                  className="px-5 py-2.5 rounded-xl bg-status-danger/90 hover:bg-status-danger disabled:opacity-40 text-white font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </>
        )}
      </PortalModal>

      {/* Modal: Create or Edit Exhibitor Profile */}
      <PortalModal isOpen={showExhibitorModal} onClose={closeActiveModal} maxWidthClass="max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand/20 text-brand-deep flex items-center justify-center">
                  <FontAwesomeIcon icon={editingExhibitorId ? faPenToSquare : faPlus} className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  {editingExhibitorId ? 'Edit Exhibitor Profile' : 'Add New Exhibitor'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            {exhibitorFormError && (
              <div className="mb-4 p-3 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs font-sans">
                {exhibitorFormError}
              </div>
            )}

            <form onSubmit={handleExhibitorFormSubmit} className="space-y-3.5 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Agility Robotics"
                  value={exhibitorForm.company}
                  onChange={(e) => setExhibitorForm({ ...exhibitorForm, company: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Contact Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Marcus Sterling (VP)"
                    value={exhibitorForm.contact}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, contact: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Contact Email</label>
                  <input
                    type="email"
                    placeholder="ops@company.com"
                    value={exhibitorForm.email}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, email: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Industry Category</label>
                  <select
                    value={exhibitorForm.category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      const isOtherCat =
                        nextCat === CUSTOM_EXHIBITOR_CATEGORY ||
                        /gaming|cleantech|fintech/i.test(nextCat);
                      setExhibitorForm({
                        ...exhibitorForm,
                        category: nextCat,
                        hall: isOtherCat ? 'Hall D (Other)' : exhibitorForm.hall,
                      });
                    }}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  >
                    {EXHIBITOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value={CUSTOM_EXHIBITOR_CATEGORY}>
                      Other / Custom Category (Hall D)...
                    </option>
                  </select>
                  {exhibitorForm.category === CUSTOM_EXHIBITOR_CATEGORY && (
                    <input
                      type="text"
                      required
                      placeholder="Enter custom category (e.g. Gaming, FinTech, Media)..."
                      value={exhibitorForm.customCategory}
                      onChange={(e) =>
                        setExhibitorForm({ ...exhibitorForm, customCategory: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl bg-app border border-brand/60 px-3 py-2 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Concourse Hall</label>
                  <select
                    value={exhibitorForm.hall}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, hall: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  >
                    {EXHIBITOR_HALLS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Pavilion Group</label>
                  <select
                    value={exhibitorForm.pavilionId}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, pavilionId: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  >
                    {PAVILION_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Booth Tier</label>
                  <select
                    value={exhibitorForm.tier}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, tier: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  >
                    <option value="Standard Inline - 10x10">Standard Inline - 10x10</option>
                    <option value="Corner Pavilion - 15x15">Corner Pavilion - 15x15</option>
                    <option value="Grand Island - 20x20">Grand Island - 20x20</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Power & Fiber Spec</label>
                  <input
                    type="text"
                    value={exhibitorForm.power}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, power: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Live Demo Slot</label>
                  <input
                    type="text"
                    value={exhibitorForm.demoSlot}
                    onChange={(e) => setExhibitorForm({ ...exhibitorForm, demoSlot: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">
                  Products / Hardware (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Digit Humanoid, Isaac GR00T, Jetson Thor"
                  value={exhibitorForm.productsText}
                  onChange={(e) => setExhibitorForm({ ...exhibitorForm, productsText: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Tagline / Bio Summary</label>
                <input
                  type="text"
                  placeholder="Brief spotlight description shown in Exhibitors directory"
                  value={exhibitorForm.tagline}
                  onChange={(e) => setExhibitorForm({ ...exhibitorForm, tagline: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              {!editingExhibitorId && (
                <div className="p-3.5 rounded-2xl bg-app border border-subtle space-y-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="font-semibold text-ink-primary">
                      Also Create Exhibitor Login Credentials
                    </span>
                    <input
                      type="checkbox"
                      checked={exhibitorForm.createLoginAccount}
                      onChange={(e) =>
                        setExhibitorForm({ ...exhibitorForm, createLoginAccount: e.target.checked })
                      }
                      className="accent-brand"
                    />
                  </label>
                  {exhibitorForm.createLoginAccount && (
                    <div>
                      <label className="block text-ink-secondary font-medium mb-1">
                        Initial Password (Sign-in on /login)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        placeholder="Min 8 chars (upper, lower, number/symbol)"
                        value={exhibitorForm.loginPassword}
                        onChange={(e) =>
                          setExhibitorForm({ ...exhibitorForm, loginPassword: e.target.value })
                        }
                        className="w-full rounded-xl bg-sidebar border border-subtle px-3.5 py-2 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Initial Approval Status</label>
                    <select
                      value={exhibitorForm.status}
                      onChange={(e) => setExhibitorForm({ ...exhibitorForm, status: e.target.value })}
                      className="w-full rounded-xl bg-sidebar border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
                    >
                      <option value="approved">Approved (Published Immediately)</option>
                      <option value="pending">Pending Review</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingExhibitorId ? 'Save Exhibitor Changes' : 'Create Exhibitor'}
                </button>
              </div>
            </form>
      </PortalModal>

      {/* Modal: Create or Edit Floor Booth Inventory */}
      <PortalModal isOpen={showBoothModal} onClose={closeActiveModal} maxWidthClass="max-w-md">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand/20 text-brand-deep flex items-center justify-center">
                  <FontAwesomeIcon icon={editingBoothId ? faPenToSquare : faPlus} className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  {editingBoothId ? `Edit Booth ${boothForm.boothNumber}` : 'Add Floor Booth'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBoothInventorySubmit} className="space-y-3.5 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Booth Number</label>
                  <input
                    type="text"
                    required
                    value={boothForm.boothNumber}
                    onChange={(e) => setBoothForm({ ...boothForm, boothNumber: e.target.value })}
                    placeholder="e.g. A-49"
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono uppercase focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Category Tier</label>
                  <select
                    value={boothForm.type}
                    onChange={(e) => handleInventoryBoothTypeChange(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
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
                  onChange={(e) => setBoothForm({ ...boothForm, hall: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                >
                  {EXHIBITOR_HALLS.map((h) => (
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
                    onChange={(e) => setBoothForm({ ...boothForm, dimensions: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Base Price ($ USD)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={boothForm.price}
                    onChange={(e) => setBoothForm({ ...boothForm, price: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Power &amp; Fiber Spec</label>
                <input
                  type="text"
                  required
                  value={boothForm.power}
                  onChange={(e) => setBoothForm({ ...boothForm, power: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary font-mono focus:border-brand focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {editingBoothId ? 'Save Booth Changes' : 'Create Booth'}
                </button>
              </div>
            </form>
      </PortalModal>

      {/* Modal: Create Admin / Exhibitor / Attendee Account */}
      <PortalModal isOpen={showAccountModal} onClose={closeActiveModal} maxWidthClass="max-w-md">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand/20 text-brand-deep flex items-center justify-center">
                  <FontAwesomeIcon icon={faShieldHalved} className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Create Privileged Account
                </h3>
              </div>
              <button
                type="button"
                onClick={closeActiveModal}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            {accountFormError && (
              <div className="mb-4 p-3 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs font-sans">
                {accountFormError}
              </div>
            )}

            <form onSubmit={handleCreateAccountSubmit} className="space-y-3.5 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1">Account Role</label>
                <select
                  value={accountForm.role}
                  onChange={(e) => setAccountForm({ ...accountForm, role: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary font-semibold focus:border-brand focus:outline-none"
                >
                  <option value="admin">Admin (Full Command Center Access)</option>
                  <option value="exhibitor">Exhibitor (Booth &amp; Leads Access)</option>
                  <option value="attendee">Attendee</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Chen"
                    value={accountForm.name}
                    onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Company / Org</label>
                  <input
                    type="text"
                    placeholder="e.g. EventSphere Ops"
                    value={accountForm.company}
                    onChange={(e) => setAccountForm({ ...accountForm, company: e.target.value })}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Login Email</label>
                <input
                  type="email"
                  required
                  placeholder="director@eventsphere.io"
                  value={accountForm.email}
                  onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Min 8 chars (upper, lower, number/symbol)"
                  value={accountForm.password}
                  onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={closeActiveModal}
                  className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Create {accountForm.role === 'admin' ? 'Admin' : accountForm.role === 'exhibitor' ? 'Exhibitor' : 'Attendee'}
                </button>
              </div>
            </form>
      </PortalModal>
    </DashboardLayout>
  );
}
