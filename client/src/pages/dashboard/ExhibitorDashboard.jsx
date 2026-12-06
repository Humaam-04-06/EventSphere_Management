import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { downloadPdfDocument } from '../../lib/downloads';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStore,
  faUsers,
  faBolt,
  faPlus,
  faCircleCheck,
  faCalendarCheck,
  faXmark,
  faClock,
  faIdBadge,
  faWifi,
  faFileCsv,
  faFilePdf,
  faPenToSquare,
  faLayerGroup,
  faPaperPlane,
  faFileArrowUp,
  faTrashCan,
  faHandshake,
  faHeadset,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import EntityModalCard from '../../components/common/EntityModalCard';
import PortalModal from '../../components/common/PortalModal';

const InteractivePieChart = lazy(() => import('../../components/charts/InteractivePieChart'));
import { UserAvatarBadge } from '../../components/common/UserAvatarMenu';
import { updateStoredUser, useAuthSession } from '../../lib/auth';
import { usePageSkeleton } from '../../lib/skeleton';
import { DashboardPageSkeleton } from '../../components/skeletons/PageSkeletons';
import {
  onBoothBooked,
  onBoothLocked,
  onBoothReleased,
  onExhibitorChanged,
  onTicketChanged,
} from '../../lib/socket';

const INITIAL_LEADS = [
  {
    id: 'lead-01',
    name: 'Dr. Elena Vance',
    role: 'Managing Partner',
    company: 'DeepTech Ventures',
    email: 'elena.vance@deeptech.io',
    badgeId: 'VIP-0x9E7F4A',
    score: 'Hot',
    notes: 'Interested in 200x GPU cluster for autonomous warehouse robotics fleet.',
    scannedAt: '10:42 AM',
  },
  {
    id: 'lead-02',
    name: 'David Kim',
    role: 'VP Supply Chain Automation',
    company: 'Global Logistics Corp',
    email: 'david.kim@globallogistics.com',
    badgeId: 'REG-0x1C88BA',
    score: 'Hot',
    notes: 'Requested on-site trial of humanoid logistics pipeline next quarter.',
    scannedAt: '11:15 AM',
  },
  {
    id: 'lead-03',
    name: 'Sophia Martinez',
    role: 'Principal Roboticist',
    company: 'NextGen Mobility',
    email: 'sophia@nextgen.tech',
    badgeId: 'REG-0x4A22F9',
    score: 'Warm',
    notes: 'Comparing Isaac Sim physics pipeline vs Webots simulator.',
    scannedAt: '12:04 PM',
  },
  {
    id: 'lead-04',
    name: 'Alexander Wright',
    role: 'Staff Hardware Engineer',
    company: 'Apex Industrial Rigs',
    email: 'awright@apexrigs.io',
    badgeId: 'REG-0x7F910C',
    score: 'Cold',
    notes: 'General technical inquiry on 100A 3-Phase power draw.',
    scannedAt: '01:30 PM',
  },
];

const INITIAL_STAFF = [
  { id: 'st-01', name: 'Marcus Sterling', role: 'Lead Director', badgeId: 'EXH-0x011A', status: 'Active' },
  { id: 'st-02', name: 'Dr. Aris Thorne', role: 'Robotics Solutions Architect', badgeId: 'EXH-0x011B', status: 'Active' },
  { id: 'st-03', name: 'Sarah Jenkins', role: 'Technical Account Lead', badgeId: 'EXH-0x011C', status: 'Active' },
];

const INITIAL_MEETINGS = [
  {
    id: 'meet-01',
    attendee: 'Dr. Elena Vance',
    company: 'DeepTech Ventures',
    time: 'Today • 02:30 PM',
    topic: 'Fleet Automation Seed Investment & Hardware Partnership',
    status: 'confirmed',
  },
  {
    id: 'meet-02',
    attendee: 'David Kim',
    company: 'Global Logistics Corp',
    time: 'Tomorrow • 10:00 AM',
    topic: 'Warehouse AGV Deployment Roadmap (Q1 2027)',
    status: 'pending',
  },
];

const INITIAL_BOOTHS = [
  { id: 'A-14', size: '20x20 Island', hall: 'Hall A', price: '$12,500', power: '100A 3-Phase', status: 'mine' },
  { id: 'A-11', size: '15x15 Corner', hall: 'Hall A', price: '$6,800', power: '50A Clean Drop', status: 'available' },
  { id: 'A-16', size: '10x10 Inline', hall: 'Hall A', price: '$4,200', power: '30A Standard', status: 'available' },
  { id: 'A-18', size: '20x20 Grand', hall: 'Hall A', price: '$14,000', power: '150A Heavy Draw', status: 'occupied' },
  { id: 'B-04', size: '15x15 Corner', hall: 'Hall B', price: '$6,400', power: '50A 208V', status: 'available' },
  { id: 'B-09', size: '10x10 Inline', hall: 'Hall B', price: '$3,900', power: '30A Standard', status: 'occupied' },
];

const INITIAL_DOCUMENTS = [
  { id: 'doc-1', name: 'General Liability Insurance ($2M COI)', status: 'verified', updated: 'Oct 02, 2026' },
  { id: 'doc-2', name: 'Booth Structural & Rigging Blueprint', status: 'verified', updated: 'Oct 05, 2026' },
  { id: 'doc-3', name: 'High-Voltage 100A Safety Sign-off', status: 'pending', updated: 'Awaiting Upload' },
];

const NEIGHBORS = [
  {
    id: 'nb-01',
    company: 'Unitree Robotics Inc.',
    booth: 'Booth A-12 (Next Door Left)',
    rep: 'Kenji Sato • Field Eng Lead',
    contact: 'ksato@unitree-robotics.io',
    shared: false,
  },
  {
    id: 'nb-02',
    company: 'Boston Dynamics',
    booth: 'Booth A-15 (Across Aisle)',
    rep: 'Elena Rostova • Demo Ops',
    contact: 'erostova@bostondynamics.com',
    shared: true,
  },
  {
    id: 'nb-03',
    company: 'Figure AI Corporation',
    booth: 'Booth A-07 (Corner Zone)',
    rep: 'Alex Mercer • Partner Success',
    contact: 'amercer@figure.ai',
    shared: false,
  },
];

const INITIAL_INQUIRIES = [
  {
    id: 'inq-01',
    target: 'Organizer Command',
    subject: 'Dedicated 1Gbps fiber drop static IP verification',
    time: 'Yesterday • 04:15 PM',
    reply: 'Assigned VLAN 402 & IP block 10.44.14.0/29 (Ready at Rig A-14).',
    status: 'answered',
  },
  {
    id: 'inq-02',
    target: 'Neighbor • Unitree (A-12)',
    subject: 'Coordinate shared keynote spotlight power test @ 09:45 AM',
    time: 'Today • 09:10 AM',
    reply: 'Confirmed! We will mute telemetry speakers during your demo.',
    status: 'answered',
  },
];

const WORKSPACE_TABS = [
  { id: 'overview', label: 'All Overview' },
  { id: 'crm', label: 'Lead Scanner CRM' },
  { id: 'booth', label: 'Booth & Profile' },
  { id: 'staff', label: 'Staff & Meetings' },
  { id: 'comm', label: 'Communication Hub' },
];

export default function ExhibitorDashboard() {
  const { user } = useAuthSession();
  const userEmail = user?.email || '';
  const userName = user?.name || 'Exhibitor Lead';
  const userCompany = user?.company || userName || 'Partner Company';
  const isDemoExhibitor = userEmail.toLowerCase() === 'marcus@nvidia-robotics.com';

  const [activeTab, setActiveTab] = useState('overview');
  const [exhibitorRecordId, setExhibitorRecordId] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState(isDemoExhibitor ? 'approved' : null);
  const [exposCatalog, setExposCatalog] = useState([]);
  const [leads, setLeads] = useState(isDemoExhibitor ? INITIAL_LEADS : []);
  const [staff, setStaff] = useState(isDemoExhibitor ? INITIAL_STAFF : []);
  const [meetings, setMeetings] = useState(isDemoExhibitor ? INITIAL_MEETINGS : []);
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [assignedHallFull, setAssignedHallFull] = useState('');
  const [boothHallFilter, setBoothHallFilter] = useState('All');
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [neighbors, setNeighbors] = useState(NEIGHBORS);
  const [inquiries, setInquiries] = useState(isDemoExhibitor ? INITIAL_INQUIRIES : []);

  const [filterScore, setFilterScore] = useState('all');
  const [toastMessage, setToastMessage] = useState(null);
  // Mutually Exclusive Modal FSM: 'none' | 'apply' | 'profile' | 'add_lead' | 'add_staff'
  const [activeModal, setActiveModal] = useState('none');
  const showApplyModal = activeModal === 'apply';
  const showProfileModal = activeModal === 'profile';
  const showAddLeadModal = activeModal === 'add_lead';
  const showAddStaffModal = activeModal === 'add_staff';
  const closeModal = () => setActiveModal('none');
  const [applyForm, setApplyForm] = useState({
    expoId: 'expo-robotics-2026',
    company: userCompany,
    contact: userName,
    email: userEmail,
    category: 'Humanoid & Quadruped Robotics',
    tier: 'Corner Pavilion - 15x15',
    power: '50A 208V Dual Drop',
    city: 'San Francisco, CA',
    tagline: '',
    productsText: '',
    insuranceDoc: 'General-Liability-COI-2026.pdf',
    safetyDoc: 'Electrical-Rigging-Spec-2026.pdf',
  });

  // Company Profile state
  const [profile, setProfile] = useState({
    company: userCompany,
    tagline: isDemoExhibitor
      ? 'Physical AI Compute, Jetson Thor Edge Modules & Isaac Sim Synthesis'
      : 'Submit your expo application or update your showcase profile.',
    hall: isDemoExhibitor
      ? 'Hall A: Autonomous Systems & Humanoid AI • Island Pavilion (20ft × 20ft / 400 sq ft)'
      : 'Pending Hall Assignment',
    email: userEmail || 'contact@company.com',
    logoText: userCompany.slice(0, 2).toUpperCase(),
    products: isDemoExhibitor
      ? ['Jetson Thor Edge Rig', 'Isaac Lab RL Pipeline', 'Project GR00T Weights']
      : [],
  });

  const openApplyModal = () => {
    setApplyForm((prev) => ({
      ...prev,
      company: prev.company || userCompany,
      contact: prev.contact || userName,
      email: prev.email || userEmail,
    }));
    setActiveModal('apply');
  };

  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  useEffect(() => {
    let mounted = true;
    const loadExhibitorPortalData = async () => {
      try {
        const [exhRes, expoRes, leadRes, boothRes, meetRes, tktRes] = await Promise.all([
          api.exhibitors.getAll(),
          api.expos.getAll(),
          api.leads.getAll(),
          api.booths.getAll(),
          api.meetings.getAll(),
          api.tickets.getAll(),
        ]);

        if (!mounted) return;

        if (expoRes?.success && Array.isArray(expoRes.data)) {
          setExposCatalog(expoRes.data);
          if (expoRes.data.length > 0) {
            setApplyForm((prev) => ({
              ...prev,
              expoId: expoRes.data[0]._id || expoRes.data[0].id || prev.expoId,
            }));
          }
        }

        if (exhRes?.success && Array.isArray(exhRes.data)) {
          const mine = exhRes.data.find(
            (e) =>
              (user?.id && e.userId && String(e.userId) === String(user.id)) ||
              (userEmail && e.email && e.email.toLowerCase() === userEmail.toLowerCase()) ||
              (userCompany && e.company && e.company.toLowerCase() === userCompany.toLowerCase())
          );
          if (mine) {
            setExhibitorRecordId(mine._id || mine.id);
            setApplicationStatus(mine.status || 'pending');
            const cleanFloorId = mine.floorPlanId && mine.floorPlanId !== 'TBD' ? mine.floorPlanId : '';
            const cleanHall = /^hall\s*d\b/i.test(mine.hall || '')
              ? 'Hall D (Other)'
              : mine.hall || '';
            setAssignedHallFull(cleanHall);
            if (cleanHall) {
              setBoothHallFilter(cleanHall.split(' (')[0]);
            }
            setProfile((prev) => ({
              ...prev,
              company: mine.company || prev.company,
              tagline: mine.tagline || mine.description || prev.tagline,
              hall: cleanFloorId
                ? `${cleanHall || 'Assigned Hall'} • Booth ${cleanFloorId}`
                : cleanHall
                ? `${cleanHall} • Booth Pending Allocation`
                : prev.hall,
              assignedFloorId: cleanFloorId,
              email: mine.email || prev.email,
              logoText: mine.logoText || (mine.company || prev.company).slice(0, 2).toUpperCase(),
              products: Array.isArray(mine.products) ? mine.products : prev.products,
            }));
            if (Array.isArray(mine.documents) && mine.documents.length > 0) {
              setDocuments(mine.documents.map((d, i) => ({ ...d, id: d._id || `doc-${i}` })));
            }
            if (Array.isArray(mine.staff) && mine.staff.length > 0) {
              setStaff(mine.staff.map((s, i) => ({ ...s, id: s._id || `st-${i}` })));
            }
          } else {
            setExhibitorRecordId(null);
            setApplicationStatus(null);
          }

          const mineCompanyLower = (mine?.company || userCompany || '').toLowerCase();
          const mineHallPrefix = (mine?.hall || '').split(' (')[0].toLowerCase();
          const dynamicNeighbors = exhRes.data
            .filter(
              (ex) =>
                ex.status !== 'rejected' &&
                (ex.company || '').toLowerCase() !== mineCompanyLower
            )
            .sort((a, b) => {
              const aSameHall = mineHallPrefix && (a.hall || '').toLowerCase().startsWith(mineHallPrefix) ? 0 : 1;
              const bSameHall = mineHallPrefix && (b.hall || '').toLowerCase().startsWith(mineHallPrefix) ? 0 : 1;
              return aSameHall - bSameHall;
            })
            .slice(0, 4)
            .map((ex, i) => ({
              id: ex._id || ex.id || `nb-dyn-${i}`,
              company: ex.company || 'Exhibitor Partner',
              booth: ex.booth || `${ex.hall || 'Hall A'} • Pending`,
              rep: ex.contact || `${ex.company || 'Partner'} Rep`,
              contact: ex.email || `ops@${(ex.company || 'partner').toLowerCase().replace(/[^a-z0-9]/g, '')}.io`,
              shared: false,
            }));
          if (dynamicNeighbors.length > 0) {
            setNeighbors(dynamicNeighbors);
          }
        }

        if (leadRes?.success && Array.isArray(leadRes.data)) {
          setLeads(
            leadRes.data.map((l) => ({
              ...l,
              id: l._id || l.id,
            }))
          );
        }

        if (boothRes?.success && Array.isArray(boothRes.data) && boothRes.data.length > 0) {
          const mineFloorRef =
            exhRes?.success && Array.isArray(exhRes.data)
              ? exhRes.data.find(
                  (e) =>
                    (user?.id && e.userId && String(e.userId) === String(user.id)) ||
                    (userEmail && e.email && e.email.toLowerCase() === userEmail.toLowerCase()) ||
                    (userCompany && e.company && e.company.toLowerCase() === userCompany.toLowerCase())
                )?.floorPlanId || ''
              : '';
          const mappedBooths = boothRes.data.map((b) => {
            const canonRawHall = /^hall\s*d\b/i.test(b.hall || '') ? 'Hall D (Other)' : b.hall || '';
            const isMine =
              (mineFloorRef && mineFloorRef !== 'TBD' && b.boothNumber === mineFloorRef) ||
              (b.bookedCompany && userCompany && b.bookedCompany.toLowerCase() === userCompany.toLowerCase()) ||
              (isDemoExhibitor && b.boothNumber === 'A-14' && !b.bookedCompany);
            let mappedStatus = 'available';
            if (isMine) mappedStatus = 'mine';
            else if (b.status === 'booked') mappedStatus = 'occupied';
            else if (b.status === 'held') mappedStatus = 'held';
            return {
              id: b.boothNumber,
              backendId: b._id,
              rawHall: canonRawHall,
              size: (b.dimensions || '').split(' (')[0] || 'Standard',
              hall: (canonRawHall || 'Hall A').split(' (')[0],
              price: `$${Number(b.price || 4200).toLocaleString()}`,
              power: (b.power || '30A').split(' +')[0],
              status: mappedStatus,
            };
          });
          const statusPriority = { mine: 0, available: 1, held: 2, occupied: 3 };
          const dedupedByKey = new Map();
          const rankDedup = { mine: 4, occupied: 3, held: 2, available: 1 };
          for (const item of mappedBooths) {
            const key = `${item.hall}|${item.id}`;
            const existingItem = dedupedByKey.get(key);
            if (!existingItem || rankDedup[item.status] > rankDedup[existingItem.status]) {
              dedupedByKey.set(key, item);
            }
          }
          const uniqueBooths = Array.from(dedupedByKey.values()).sort(
            (a, b) => statusPriority[a.status] - statusPriority[b.status]
          );
          setBooths(uniqueBooths);
        }

        if (meetRes?.success && Array.isArray(meetRes.data)) {
          setMeetings(
            meetRes.data.map((m) => ({
              id: m._id || m.id,
              attendee: m.attendeeName,
              company: m.company,
              time: m.time,
              topic: m.topic,
              status: m.status,
            }))
          );
        }

        if (tktRes?.success && Array.isArray(tktRes.data)) {
          setInquiries(
            tktRes.data.map((t) => ({
              id: t._id || t.id,
              target: t.target || t.sender,
              subject: t.subject,
              time: t.time || 'Recent',
              reply: t.reply || `Status: ${t.status || 'open'}`,
              status: t.status,
            }))
          );
          const sharedTargets = new Set(
            tktRes.data
              .filter((t) => t.category === 'Contact Exchange' && t.target)
              .map((t) => String(t.target).replace(/^Neighbor\s*•\s*/i, '').toLowerCase())
          );
          if (sharedTargets.size > 0) {
            setNeighbors((prev) =>
              prev.map((nb) =>
                sharedTargets.has(nb.company.toLowerCase()) ? { ...nb, shared: true } : nb
              )
            );
          }
        }
      } catch {
      } finally {
        if (mounted) setDataLoaded(true);
      }
    };

    loadExhibitorPortalData();
    const unsubs = [
      onExhibitorChanged(() => loadExhibitorPortalData()),
      onTicketChanged(() => loadExhibitorPortalData()),
      onBoothBooked(() => loadExhibitorPortalData()),
      onBoothLocked(() => loadExhibitorPortalData()),
      onBoothReleased(() => loadExhibitorPortalData()),
    ];
    return () => {
      mounted = false;
      unsubs.forEach((u) => u());
    };
  }, [user?.id, userEmail, userCompany, isDemoExhibitor]);
  const [newProductText, setNewProductText] = useState('');

  // Add Lead & Add Staff Form state
  const [newLead, setNewLead] = useState({
    name: '',
    role: '',
    company: '',
    email: '',
    score: 'Hot',
    notes: '',
  });
  const [newStaff, setNewStaff] = useState({ name: '', role: '' });

  // Communication form state
  const [commTarget, setCommTarget] = useState('Organizer Command');
  const [commMessage, setCommMessage] = useState('');
  const toastTimerRef = useRef(null);
  const submittingActionsRef = useRef(new Set());

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  };

  const showSection = (sectionId) => activeTab === 'overview' || activeTab === sectionId;

  const assignedBooth = booths.find((b) => b.status === 'mine') || null;
  const activeBooth = assignedBooth || {
    id: profile.assignedFloorId || 'TBD',
    hall: profile.hall || 'Pending Booth Assignment',
    size: 'TBD',
    power: '30A',
    status: 'unassigned',
  };

  // Lead CRM handlers
  const handleAddLeadSubmit = async (e) => {
    e.preventDefault();
    if (!newLead.name || !newLead.company) return;
    if (submittingActionsRef.current.has('add_lead')) return;
    submittingActionsRef.current.add('add_lead');

    try {
      const res = await api.leads.capture({
        ...newLead,
        exhibitorCompany: profile.company,
        capturedMethod: 'manual',
      });
      if (!res || res.success === false || !res.data) {
        showToast(res?.message || 'Unable to save lead to database.');
        return;
      }
      const leadObj = { ...res.data, id: res.data._id || res.data.id };
      setLeads((prev) => [leadObj, ...prev]);
      closeModal();
      showToast(`Lead for ${newLead.name} (${newLead.company}) saved to database!`);
      setNewLead({ name: '', role: '', company: '', email: '', score: 'Hot', notes: '' });
    } catch {
      showToast('Unable to reach server to save lead.');
    } finally {
      submittingActionsRef.current.delete('add_lead');
    }
  };

  const handleCycleLeadScore = async (id) => {
    const order = ['Hot', 'Warm', 'Cold'];
    const target = leads.find((l) => l.id === id);
    if (!target) return;
    const nextScore = order[(order.indexOf(target.score) + 1) % order.length];
    const lockKey = `lead_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.leads.update(id, { score: nextScore });
      if (res && res.success === false) {
        showToast(res.message || 'Unable to update lead qualification.');
        return;
      }
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, score: nextScore } : l))
      );
    } catch {
      showToast('Unable to reach server to update lead score.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const sanitizeCsvCell = (value) => {
    const raw = String(value ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    const headers = 'ID,Name,Role,Company,Email,BadgeID,Score,Notes,ScannedAt\n';
    const rows = leads
      .map((l) =>
        [l.id, l.name, l.role, l.company, l.email, l.badgeId, l.score, l.notes, l.scannedAt]
          .map(sanitizeCsvCell)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.company.toLowerCase().replace(/\s+/g, '-')}-leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    showToast('Exported CSV of all captured exhibitor leads.');
  };

  const handleExportLeadsPdf = () => {
    const hotCount = leads.filter((l) => l.score === 'Hot').length;
    const warmCount = leads.filter((l) => l.score === 'Warm').length;
    const coldCount = leads.filter((l) => l.score === 'Cold').length;
    const assignedBooth = booths.find((b) => b.status === 'mine')?.id || 'Partner Rig';

    downloadPdfDocument({
      filename: `${profile.company.toLowerCase().replace(/\s+/g, '-')}-crm-report-${new Date().toISOString().split('T')[0]}.pdf`,
      title: `${profile.company} - Exhibitor CRM & Booth Report`,
      subtitle: `${profile.hall || 'Expo Floor'} | Booth ${assignedBooth} | Application: ${String(applicationStatus || 'Pending').toUpperCase()}`,
      category: 'EXHIBITOR CRM REPORT',
      stats: [
        { label: 'Captured Leads', value: String(leads.length), sub: 'QR + NFC Scans', accent: 'lime' },
        { label: 'Hot Prospects', value: String(hotCount), sub: `${warmCount} Warm | ${coldCount} Cold`, accent: 'amber' },
        { label: 'B2B Meetings', value: String(meetings.length), sub: `${meetings.filter((m) => m.status === 'confirmed').length} Confirmed`, accent: 'sage' },
        { label: 'Booth Team', value: String(staff.length), sub: `Rig ${assignedBooth}`, accent: 'lime' },
      ],
      charts: [
        {
          title: 'Lead Qualification Score Distribution',
          subtitle: 'Real-time segmentation across captured booth prospects',
          type: 'stacked',
          items: [
            { label: 'Hot Leads', value: hotCount, displayValue: `${hotCount} leads`, color: '#d2ff00' },
            { label: 'Warm Leads', value: warmCount, displayValue: `${warmCount} leads`, color: '#b2c73a' },
            { label: 'Cold Leads', value: coldCount, displayValue: `${coldCount} leads`, color: '#ff6b4a' },
          ],
        },
        {
          title: 'Booth Operations & Funnel Activity',
          subtitle: 'Pipeline conversion and partner staffing volume',
          type: 'bar',
          items: [
            { label: 'Hot Qualified Leads', value: hotCount, max: Math.max(1, leads.length), color: '#d2ff00' },
            { label: 'Warm Follow-ups', value: warmCount, max: Math.max(1, leads.length), color: '#b2c73a' },
            { label: 'B2B Meetings Booked', value: meetings.length, max: Math.max(1, leads.length, meetings.length), color: '#ff6b00' },
            { label: 'Active Staff Credentials', value: staff.length, max: Math.max(1, staff.length, leads.length), color: '#ff8a33' },
          ],
        },
      ],
      tables: [
        {
          title: 'Captured Leads CRM Register',
          headers: ['Attendee', 'Company', 'Badge ID', 'Score', 'Notes'],
          colFractions: [0.22, 0.22, 0.16, 0.1, 0.3],
          rows: leads.map((l) => [
            l.name || 'Delegate',
            l.company || '-',
            l.badgeId || '-',
            l.score || 'Warm',
            l.notes || '-',
          ]),
        },
        ...(meetings.length > 0
          ? [
              {
                title: 'Scheduled B2B Appointments',
                headers: ['Attendee', 'Organization', 'Time Window', 'Topic', 'Status'],
                colFractions: [0.2, 0.2, 0.18, 0.28, 0.14],
                rows: meetings.map((m) => [
                  m.attendee || 'Guest',
                  m.company || '-',
                  m.time || 'TBD',
                  m.topic || 'Product Briefing',
                  String(m.status || 'pending').toUpperCase(),
                ]),
              },
            ]
          : []),
      ],
      lines: [
        'BOOTH INFRASTRUCTURE & COMPLIANCE STATUS:',
        ...documents.map((d) => `- ${d.name}: ${String(d.status).toUpperCase()} (${d.updated})`),
      ],
    });
    showToast('Downloaded themed Exhibitor CRM & Booth Report PDF.');
  };

  // Profile & Products handlers
  const syncExhibitorPatch = async (patch) => {
    if (!exhibitorRecordId) {
      return { ok: false, message: 'Submit an expo application first so changes persist to your exhibitor record.' };
    }
    try {
      const res = await api.exhibitors.update(exhibitorRecordId, patch);
      if (!res || res.success === false) {
        return { ok: false, message: res?.message || 'Unable to save exhibitor updates.' };
      }
      return { ok: true, data: res.data };
    } catch {
      return { ok: false, message: 'Unable to reach server to save exhibitor profile.' };
    }
  };

  const handleApplyToExpo = async (e) => {
    e.preventDefault();
    if (!applyForm.company.trim()) return;
    if (submittingActionsRef.current.has('apply_expo')) return;
    submittingActionsRef.current.add('apply_expo');

    const selectedExpo = exposCatalog.find(
      (ex) => (ex._id || ex.id) === applyForm.expoId
    );
    const parsedProducts = applyForm.productsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      expoId: applyForm.expoId,
      expoTitle: selectedExpo?.title || 'World Robotics & Autonomous Systems Expo 2026',
      company: applyForm.company.trim(),
      contact: applyForm.contact.trim() || userName,
      email: applyForm.email.trim() || userEmail,
      category: applyForm.category,
      tier: applyForm.tier,
      power: applyForm.power,
      city: applyForm.city,
      tagline: applyForm.tagline.trim() || `${applyForm.company.trim()} showcase`,
      description: applyForm.tagline.trim() || `${applyForm.company.trim()} showcase`,
      products: parsedProducts.length > 0 ? parsedProducts : ['Core Showcase System'],
      documents: [
        { name: applyForm.insuranceDoc || 'Liability Insurance COI', status: 'verified', updated: 'Submitted Just Now' },
        { name: applyForm.safetyDoc || 'Safety & Electrical Plan', status: 'verified', updated: 'Submitted Just Now' },
      ],
    };

    try {
      if (!exhibitorRecordId) {
        const ticketRes = await api.tickets.create({
          sender: `${payload.company} (${payload.email})`,
          target: 'Organizer Command',
          category: 'Exhibitor Provisioning Request',
          priority: 'high',
          subject: `Exhibitor Onboarding Application for ${payload.company} (${payload.expoTitle}) • Category: ${payload.category} • Tier: ${payload.tier} • City: ${payload.city || 'TBD'} • Products: ${payload.products.join(', ')} • Contact: ${payload.contact} (${payload.email})`,
          status: 'open',
        });
        if (!ticketRes?.success || !ticketRes.data) {
          showToast(ticketRes?.message || 'Unable to submit exhibitor provisioning request.');
          return;
        }
        setInquiries((prev) => [
          {
            id: ticketRes.data._id || ticketRes.data.id || `req-${Date.now()}`,
            target: 'Organizer Command',
            subject: ticketRes.data.subject,
            time: ticketRes.data.time || 'Just Now',
            reply: 'Status: open (Pending Organizer Provisioning)',
            status: ticketRes.data.status || 'open',
          },
          ...prev,
        ]);
        closeModal();
        showToast('Expo application sent to Organizer Command for exhibitor provisioning!');
        return;
      }
      const res = await api.exhibitors.update(exhibitorRecordId, payload);
      if (res?.success && res.data) {
        const updated = res.data;
        setExhibitorRecordId(updated._id || updated.id);
        setApplicationStatus(updated.status || applicationStatus);
        setProfile((prev) => ({
          ...prev,
          company: updated.company,
          tagline: updated.tagline || updated.description,
          email: updated.email,
          logoText: updated.logoText || updated.company.slice(0, 2).toUpperCase(),
          products: updated.products || payload.products,
        }));
        if (Array.isArray(updated.documents)) {
          setDocuments(updated.documents.map((d, i) => ({ ...d, id: d._id || `doc-${i}` })));
        }
        closeModal();
        showToast('Exhibitor application details updated and synced to Organizer review.');
      } else {
        showToast(res?.message || 'Unable to update expo application.');
      }
    } catch {
      showToast('Failed to reach server for expo application.');
    } finally {
      submittingActionsRef.current.delete('apply_expo');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (submittingActionsRef.current.has('save_profile')) return;
    submittingActionsRef.current.add('save_profile');
    try {
      const sync = await syncExhibitorPatch({
        company: profile.company,
        tagline: profile.tagline,
        description: profile.tagline,
        email: profile.email,
        logoText: profile.logoText,
      });
      if (!sync.ok) {
        showToast(sync.message);
        return;
      }
      if (profile.company && profile.company.trim() && profile.company.trim() !== userCompany) {
        const authRes = await api.auth.updateProfile({ company: profile.company.trim() });
        if (authRes?.success && authRes.user) {
          updateStoredUser(authRes.user);
        }
      }
      closeModal();
      showToast(`Updated public showcase profile for ${profile.company}.`);
    } finally {
      submittingActionsRef.current.delete('save_profile');
    }
  };

  const handleAddProduct = async () => {
    if (!newProductText.trim() || submittingActionsRef.current.has('products')) return;
    submittingActionsRef.current.add('products');
    try {
      const nextProducts = [...profile.products, newProductText.trim()];
      const sync = await syncExhibitorPatch({ products: nextProducts });
      if (!sync.ok) {
        showToast(sync.message);
        return;
      }
      setProfile((prev) => ({
        ...prev,
        products: nextProducts,
      }));
      setNewProductText('');
      showToast('Added product rig to exhibitor floor showcase.');
    } finally {
      submittingActionsRef.current.delete('products');
    }
  };

  const handleRemoveProduct = async (idx) => {
    if (submittingActionsRef.current.has('products')) return;
    submittingActionsRef.current.add('products');
    try {
      const nextProducts = profile.products.filter((_, i) => i !== idx);
      const sync = await syncExhibitorPatch({ products: nextProducts });
      if (!sync.ok) {
        showToast(sync.message);
        return;
      }
      setProfile((prev) => ({
        ...prev,
        products: nextProducts,
      }));
    } finally {
      submittingActionsRef.current.delete('products');
    }
  };

  const handleUploadDocument = async (id) => {
    const lockKey = `doc_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);
    try {
      const nextDocs = documents.map((d) =>
        d.id === id ? { ...d, status: 'verified', updated: 'Uploaded Just Now' } : d
      );
      const sync = await syncExhibitorPatch({ documents: nextDocs });
      if (!sync.ok) {
        showToast(sync.message);
        return;
      }
      setDocuments(nextDocs);
      showToast('Compliance document uploaded and verified by Organizer Enclave.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  // Floor Plan Booth Reservation
  const handleSelectBooth = async (targetBooth) => {
    if (targetBooth.status === 'occupied' || targetBooth.status === 'mine' || targetBooth.status === 'held') {
      if (targetBooth.status === 'held') {
        showToast(`Booth ${targetBooth.id} currently has an active hold by another exhibitor.`);
      }
      return;
    }
    if (assignedHallFull && targetBooth.rawHall && targetBooth.rawHall !== assignedHallFull) {
      showToast(`Your company is assigned to ${assignedHallFull}. Booth booking is locked to that hall.`);
      return;
    }
    if (profile.assignedFloorId && profile.assignedFloorId !== targetBooth.id) {
      showToast(`Your organization is already assigned Booth ${profile.assignedFloorId}. Contact an organizer to relocate.`);
      return;
    }
    if (submittingActionsRef.current.has('select_booth')) return;
    submittingActionsRef.current.add('select_booth');

    const currentMine = booths.find((b) => b.status === 'mine');
    try {
      const res = await api.booths.assign(targetBooth.backendId || targetBooth.id, {
        companyName: profile.company,
        releasePreviousBoothNumber: currentMine?.id,
        ...(targetBooth.rawHall ? { hall: targetBooth.rawHall } : {}),
      });
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to assign selected booth.');
        return;
      }

      if (exhibitorRecordId) {
        await api.exhibitors
          .update(exhibitorRecordId, {
            floorPlanId: targetBooth.id,
            booth: `${targetBooth.hall} • Booth ${targetBooth.id}`,
          })
          .catch(() => {});
      }

      setProfile((prev) => ({
        ...prev,
        hall: `${targetBooth.hall} • Booth ${targetBooth.id}`,
        assignedFloorId: targetBooth.id,
      }));
      setBooths((prev) =>
        prev.map((b) => {
          if (b.id === targetBooth.id) return { ...b, status: 'mine' };
          if (b.status === 'mine') return { ...b, status: 'available' };
          return b;
        })
      );
      showToast(`Reserved Booth ${targetBooth.id} (${targetBooth.size}) in database!`);
    } catch {
      showToast('Unable to reach server to reserve booth.');
    } finally {
      submittingActionsRef.current.delete('select_booth');
    }
  };

  // Staff Badges handlers
  const handleAddStaffSubmit = async (e) => {
    e.preventDefault();
    if (!newStaff.name.trim() || !newStaff.role.trim()) return;
    if (staff.length >= 6) {
      showToast('Maximum quota of 6 staff badges reached.');
      return;
    }
    if (submittingActionsRef.current.has('add_staff')) return;
    submittingActionsRef.current.add('add_staff');

    try {
      const created = {
        id: `st-${Date.now()}`,
        name: newStaff.name.trim(),
        role: newStaff.role.trim(),
        badgeId: `EXH-0x${Math.floor(100 + Math.random() * 899)}F`,
        status: 'Active',
      };
      const nextStaff = [...staff, created];
      const sync = await syncExhibitorPatch({ staff: nextStaff });
      if (!sync.ok) {
        showToast(sync.message);
        return;
      }
      setStaff(nextStaff);
      closeModal();
      setNewStaff({ name: '', role: '' });
      showToast(`Provisioned revolving TOTP staff badge for ${created.name}.`);
    } finally {
      submittingActionsRef.current.delete('add_staff');
    }
  };

  const handleToggleStaffStatus = async (id) => {
    const lockKey = `staff_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);
    try {
      const nextStaff = staff.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      );
      const sync = await syncExhibitorPatch({ staff: nextStaff });
      if (!sync.ok) {
        showToast(sync.message);
        return;
      }
      setStaff(nextStaff);
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleConfirmMeeting = async (id) => {
    const lockKey = `meet_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.meetings.update(id, { status: 'confirmed' });
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to confirm meeting.');
        return;
      }
      setMeetings((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: 'confirmed' } : m))
      );
      showToast('B2B Meeting Confirmed & synced.');
    } catch {
      showToast('Unable to reach server to confirm meeting.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  // Communication & Collaboration handlers
  const handleExchangeContact = async (id, company) => {
    const lockKey = `exchange_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.tickets.create({
        sender: profile.company,
        target: `Neighbor • ${company}`,
        category: 'Contact Exchange',
        subject: `Shared official booth ops contact card (${profile.email})`,
        status: 'answered',
      });
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to exchange contact card.');
        return;
      }
      setNeighbors((prev) =>
        prev.map((n) => (n.id === id ? { ...n, shared: true } : n))
      );
      showToast(`Exchanged booth direct contact card with ${company}.`);
    } catch {
      showToast('Unable to reach server for contact exchange.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleSendCommunication = async (e) => {
    e.preventDefault();
    if (!commMessage.trim()) return;
    if (submittingActionsRef.current.has('send_comm')) return;
    submittingActionsRef.current.add('send_comm');

    try {
      const res = await api.tickets.create({
        sender: `${profile.company} (Booth ${activeBooth.id})`,
        target: commTarget,
        category: 'Exhibitor Communication',
        subject: commMessage.trim(),
      });
      if (!res || res.success === false || !res.data) {
        showToast(res?.message || 'Unable to send communication.');
        return;
      }
      const newInq = {
        ...res.data,
        id: res.data._id || res.data.id || `inq-${Date.now()}`,
        reply: res.data.reply || `Status: ${res.data.status || 'open'}`,
      };
      setInquiries((prev) => [newInq, ...prev]);
      setCommMessage('');
      showToast(`Dispatched message to ${commTarget}.`);
    } catch {
      showToast('Unable to reach server to dispatch message.');
    } finally {
      submittingActionsRef.current.delete('send_comm');
    }
  };

  const [selectedMeetingSlice, setSelectedMeetingSlice] = useState(null);

  const filteredLeads =
    filterScore === 'all'
      ? leads
      : leads.filter((l) => l.score.toLowerCase() === filterScore.toLowerCase());

  const leadScorePieData = [
    {
      key: 'hot',
      name: 'Hot Leads',
      value: leads.filter((l) => String(l.score).toLowerCase() === 'hot').length,
      color: '#d2ff00',
    },
    {
      key: 'warm',
      name: 'Warm Leads',
      value: leads.filter((l) => String(l.score).toLowerCase() === 'warm').length,
      color: '#ff8a33',
    },
    {
      key: 'cold',
      name: 'Cold Leads',
      value: leads.filter((l) => String(l.score).toLowerCase() === 'cold').length,
      color: '#b9bbad',
    },
  ];

  const meetingStatusPieData = [
    {
      key: 'confirmed',
      name: 'Confirmed',
      value: meetings.filter((m) => m.status === 'confirmed').length,
      color: '#d2ff00',
    },
    {
      key: 'requested',
      name: 'Requested',
      value: meetings.filter((m) => m.status === 'requested').length,
      color: '#ff6b00',
    },
  ];

  if (showSkeleton) {
    return <DashboardPageSkeleton activeRole="exhibitor" cardRows={6} />;
  }

  return (
    <DashboardLayout activeRole="exhibitor">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Onboarding Banner if Exhibitor Has Not Applied Yet */}
      {!exhibitorRecordId && (
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-brand/10 border border-brand/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans">
          <div>
            <h2 className="text-sm font-bold text-ink-primary">
              Complete Your Expo Exhibitor Registration
            </h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Submit your company profile, showcased products, and compliance docs to Organizer Command for provisioning.
            </p>
          </div>
          <button
            type="button"
            onClick={openApplyModal}
            className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-xs text-on-brand font-semibold transition-colors cursor-pointer shrink-0 self-start sm:self-center"
          >
            Apply to Expo →
          </button>
        </div>
      )}

      {/* Hero Header & Booth Rig Specs Capsule */}
      <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <UserAvatarBadge user={user} size="xl" className="w-14 h-14 text-lg rounded-2xl" />
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-status-available/15 border border-status-available/30 text-xs font-sans font-medium text-brand-deep mb-2">
                <FontAwesomeIcon icon={faStore} />
                <span>
                  {applicationStatus === 'approved'
                    ? 'Verified Exhibitor'
                    : applicationStatus === 'pending'
                    ? 'Application Pending Review'
                    : 'Draft Exhibitor Profile'}{' '}
                  • Booth <span className="font-mono">{activeBooth.id !== 'TBD' ? activeBooth.id : 'TBD'}</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary flex items-center gap-2.5 flex-wrap">
                <span>{profile.company}</span>
                {profile.logoText && (
                  <span className="px-2 py-0.5 rounded-lg bg-surface border border-subtle font-mono text-xs text-brand-deep">
                    {profile.logoText}
                  </span>
                )}
              </h1>
              <p className="text-sm text-ink-secondary font-sans mt-1">
                {activeBooth.hall} • <span className="font-mono">{activeBooth.size}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3">
            {/* Technical Specs Pill Box */}
            <div className="flex flex-wrap items-center gap-2 bg-app p-2.5 rounded-2xl border border-subtle font-sans">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface text-xs text-ink-primary">
                <FontAwesomeIcon icon={faBolt} className="text-coral-ink" />
                <span>{activeBooth.power}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface text-xs text-ink-primary">
                <FontAwesomeIcon icon={faWifi} className="text-bronze-ink" />
                <span><span className="font-mono">1Gbps</span> Fiber</span>
              </div>
              <button
                type="button"
                onClick={openApplyModal}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-brand hover:bg-brand-hover text-xs text-on-brand font-semibold transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faFileArrowUp} />
                <span>{exhibitorRecordId ? 'New Expo Application' : 'Apply to Expo'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('profile')}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-status-available hover:bg-status-available-hover text-xs text-on-status font-semibold transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faPenToSquare} />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Captured Leads</span>
            <FontAwesomeIcon icon={faUsers} className="text-brand-deep" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{leads.length}</span>
          <span className="block text-xs font-sans text-brand-deep mt-2">
            {leads.filter((l) => l.score !== 'Cold').length} qualified
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Hot Leads</span>
            <FontAwesomeIcon icon={faBolt} className="text-brand-deep" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
            {leads.filter((l) => l.score === 'Hot').length}
          </span>
          <span className="block text-xs font-sans text-brand-deep mt-2">Click score to update</span>
        </div>

        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>Staff Passes</span>
            <FontAwesomeIcon icon={faIdBadge} className="text-bronze-ink" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{staff.length} / 6</span>
          <span className="block text-xs font-sans text-ink-secondary mt-2">
            {6 - staff.length} available
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-sidebar border border-subtle shadow-lg">
          <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-2">
            <span>B2B Meetings</span>
            <FontAwesomeIcon icon={faCalendarCheck} className="text-bronze-ink" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{meetings.length}</span>
          <span className="block text-xs font-sans text-brand-deep mt-2">
            <span className="font-mono">{meetings.filter((m) => m.status === 'confirmed').length}</span> confirmed
          </span>
        </div>
      </div>

      {/* Workspace Sub-Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-sans font-medium whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-status-available border-status-available text-on-status font-semibold shadow-sm'
                : 'bg-sidebar border-subtle text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 2. Live Lead Analytics & CRM Table */}
      {showSection('crm') && (
        <>
          <Suspense
            fallback={
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="h-[290px] rounded-3xl bg-sidebar border border-subtle p-6 flex items-center justify-center text-xs text-ink-secondary">
                  Loading telemetry chart...
                </div>
                <div className="h-[290px] rounded-3xl bg-sidebar border border-subtle p-6 flex items-center justify-center text-xs text-ink-secondary">
                  Loading pipeline chart...
                </div>
              </div>
            }
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <InteractivePieChart
                title="Lead Qualification Breakdown"
                subtitle="Click any tier slice to filter the Captured Leads CRM table"
                data={leadScorePieData}
                activeKey={filterScore === 'all' ? null : filterScore}
                onSelectSlice={(entry) =>
                  setFilterScore((prev) => (prev === entry.key ? 'all' : entry.key))
                }
                unitLabel="leads"
                emptyMessage="Capture or scan your first booth lead to see qualification distribution."
              />

              <InteractivePieChart
                title="B2B Meeting Pipeline"
                subtitle="Confirmed appointments vs pending attendee inquiries"
                data={meetingStatusPieData}
                activeKey={selectedMeetingSlice}
                onSelectSlice={(entry) =>
                  setSelectedMeetingSlice((prev) => (prev === entry.key ? null : entry.key))
                }
                unitLabel="meetings"
                emptyMessage="No attendee B2B meeting bookings recorded yet."
              />
            </div>
          </Suspense>

          <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Captured Leads CRM
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary font-sans mt-0.5">
                Scanned attendee badges ready for follow-up or CSV export.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-sans">
              <div className="flex items-center gap-1 bg-app p-1 rounded-xl border border-subtle">
                {['all', 'hot', 'warm', 'cold'].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setFilterScore(score)}
                    className={`px-2.5 py-1 rounded-lg text-xs capitalize transition-all cursor-pointer ${
                      filterScore === score
                        ? 'bg-surface text-ink-primary border border-status-available font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveModal('add_lead')}
                className="px-3.5 py-1.5 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                <span>Add Lead</span>
              </button>

              <button
                type="button"
                onClick={handleExportLeadsPdf}
                className="px-3.5 py-1.5 rounded-xl bg-brand/15 hover:bg-brand text-brand-deep hover:text-on-brand border border-brand/40 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <FontAwesomeIcon icon={faFilePdf} className="w-3 h-3" />
                <span>Export PDF</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                className="px-3.5 py-1.5 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <FontAwesomeIcon icon={faFileCsv} className="w-3 h-3 text-brand-deep" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-subtle text-ink-secondary text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Attendee</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Badge ID</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle/50">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-xs text-ink-secondary">
                      {leads.length === 0
                        ? 'No captured leads yet. Click "Add Lead" above to record booth visitors.'
                        : `No leads match the "${filterScore}" filter.`}
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-surface/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-sm text-ink-primary block">{lead.name}</span>
                      <span className="text-xs text-ink-secondary block">{lead.role}</span>
                    </td>
                    <td className="py-3.5 px-4 text-ink-primary">
                      <span className="font-medium">{lead.company}</span>
                      <span className="text-xs text-ink-secondary block">{lead.email}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-ink-secondary">{lead.badgeId}</td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleCycleLeadScore(lead.id)}
                        title="Click to cycle Hot / Warm / Cold"
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                          lead.score === 'Hot'
                            ? 'bg-brand/20 text-brand-deep border border-brand/40'
                            : lead.score === 'Warm'
                            ? 'bg-camel/20 text-coral-ink border border-camel/40'
                            : 'bg-ink-muted/20 text-ink-muted border border-ink-muted/40'
                        }`}
                      >
                        {lead.score}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary max-w-xs truncate">{lead.notes}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-ink-secondary">{lead.scannedAt}</td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}

      {/* 3. Booth Selector, Products Showcased & Documents */}
      {showSection('booth') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Interactive Floor Plan Booth Picker */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold font-display text-ink-primary flex items-center gap-2">
                  <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep" />
                  <span>Booth Selection</span>
                </h3>
                <p className="text-xs text-ink-secondary font-sans">
                  {assignedHallFull
                    ? `Scoped to your assigned hall: ${assignedHallFull}`
                    : 'Switch halls or reserve an open booth directly.'}
                </p>
              </div>
              <Link
                to={`/floor-plan${
                  assignedHallFull
                    ? `?hall=${encodeURIComponent(assignedHallFull)}`
                    : boothHallFilter !== 'All'
                    ? `?hall=${encodeURIComponent(
                        boothHallFilter === 'Hall B'
                          ? 'Hall B (Autonomous Mobility)'
                          : boothHallFilter === 'Hall C'
                          ? 'Hall C (Edge AI)'
                          : boothHallFilter === 'Hall D'
                          ? 'Hall D (Other)'
                          : 'Hall A (Robotics)'
                      )}`
                    : ''
                }`}
                className="text-xs font-sans font-semibold text-brand-deep hover:underline"
              >
                Full 2D Map →
              </Link>
            </div>

            {/* Hall Switcher Pills (Locked to Assigned Hall when organizer allocated) */}
            {assignedHallFull ? (
              <div className="mb-4 px-3 py-1.5 rounded-xl bg-app border border-brand/40 text-xs font-sans text-brand-deep inline-flex items-center gap-2">
                <span>Assigned Hall: <strong>{assignedHallFull}</strong></span>
                {profile.assignedFloorId && (
                  <span className="font-mono text-ink-primary">• Booth {profile.assignedFloorId}</span>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 mb-4 bg-app p-1 rounded-xl border border-subtle w-fit">
                {['All', 'Hall A', 'Hall B', 'Hall C', 'Hall D'].map((hallKey) => (
                  <button
                    key={hallKey}
                    type="button"
                    onClick={() => setBoothHallFilter(hallKey)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-medium transition-all cursor-pointer ${
                      boothHallFilter === hallKey
                        ? 'bg-brand text-on-brand font-semibold shadow-sm'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {hallKey}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {booths
                .filter((b) => {
                  const lockedShort = assignedHallFull ? assignedHallFull.split(' (')[0] : '';
                  if (lockedShort) return b.hall === lockedShort;
                  return boothHallFilter === 'All' || b.hall === boothHallFilter;
                })
                .slice(0, 8)
                .map((b) => (
                <EntityModalCard
                  key={b.id}
                  title={`Booth ${b.id}`}
                  indicatorClassName={
                    b.status === 'mine'
                      ? 'bg-status-available'
                      : b.status === 'available'
                      ? 'bg-brand'
                      : 'bg-ink-muted'
                  }
                  renderContent={() => (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold font-display text-ink-primary font-mono">
                          Booth {b.id}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-sans font-semibold capitalize ${
                            b.status === 'mine'
                              ? 'bg-status-available text-on-status'
                              : b.status === 'available'
                              ? 'bg-brand/20 text-brand-deep'
                              : b.status === 'held'
                              ? 'bg-camel/20 text-coral-ink'
                              : 'bg-subtle text-ink-secondary'
                          }`}
                        >
                          {b.status === 'mine' ? 'Assigned to You' : b.status === 'held' ? 'Hold Active' : b.status}
                        </span>
                      </div>

                      <div className="space-y-2.5 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary">
                        <div className="flex justify-between">
                          <span>Location</span>
                          <span className="text-ink-primary font-medium">{b.hall}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dimensions</span>
                          <span className="text-ink-primary font-mono">{b.size}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Power Drop</span>
                          <span className="text-ink-primary">{b.power}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-subtle/60">
                          <span>Rate</span>
                          <strong className="font-mono text-ink-primary">{b.price}</strong>
                        </div>
                      </div>
                    </div>
                  )}
                  renderFooter={(close) => (
                    <>
                      {b.status === 'available' && !profile.assignedFloorId && (
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            handleSelectBooth(b);
                          }}
                          className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors cursor-pointer"
                        >
                          Reserve Booth {b.id}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={close}
                        className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                    </>
                  )}
                />
              ))}
            </div>
          </div>

          {/* Showcased Products & Required Compliance Documents */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-base font-bold font-display text-ink-primary mb-1">
                Showcased Products
              </h3>
              <p className="text-xs text-ink-secondary font-sans mb-3">
                Listed on your public Exhibitor profile.
              </p>

              <div className="flex flex-wrap gap-2 mb-3">
                {profile.products.length === 0 ? (
                  <p className="text-xs text-ink-muted font-sans">
                    No showcased products added yet.
                  </p>
                ) : (
                  profile.products.map((prod, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-app border border-subtle text-xs font-sans font-medium text-ink-primary"
                  >
                    <span>{prod}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(idx)}
                      className="text-ink-secondary hover:text-coral-ink cursor-pointer"
                      title="Remove item"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="w-2.5 h-2.5" />
                    </button>
                  </span>
                  ))
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add product or rig..."
                  value={newProductText}
                  onChange={(e) => setNewProductText(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-app border border-subtle text-xs font-sans text-ink-primary placeholder-ink-muted focus:outline-none focus:border-status-available"
                />
                <button
                  type="button"
                  onClick={handleAddProduct}
                  className="px-3.5 py-2 rounded-xl bg-surface hover:bg-status-available border border-subtle text-xs font-sans font-medium text-ink-primary hover:text-on-status transition-colors cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-subtle/70">
              <h4 className="text-xs font-sans font-semibold uppercase tracking-wider text-ink-secondary mb-3">
                Compliance Documents
              </h4>
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2.5 rounded-xl bg-app border border-subtle flex items-center justify-between gap-2 text-xs font-sans"
                  >
                    <div>
                      <span className="text-ink-primary font-medium block">{doc.name}</span>
                      <span className="text-[11px] text-ink-secondary">{doc.updated}</span>
                    </div>
                    {doc.status === 'verified' ? (
                      <span className="px-2 py-0.5 rounded bg-status-available/15 text-brand-deep text-[11px] font-semibold">
                        Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleUploadDocument(doc.id)}
                        className="px-2.5 py-1 rounded-lg bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold cursor-pointer flex items-center gap-1"
                      >
                        <FontAwesomeIcon icon={faFileArrowUp} />
                        <span>Upload</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Staff Badges & B2B Matchmaking Meetings */}
      {showSection('staff') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Allocated Staff Badges */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold font-display text-ink-primary">Staff Badges</h3>
                <p className="text-xs text-ink-secondary font-sans">
                  Manage dock & booth credentials
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('add_staff')}
                className="px-3 py-1 rounded-lg bg-surface hover:bg-sage border border-subtle text-xs font-sans font-medium text-ink-primary hover:text-on-sage transition-colors cursor-pointer"
              >
                + Issue Pass (<span className="font-mono">{staff.length}/6</span>)
              </button>
            </div>

            <div className="space-y-3">
              {staff.length === 0 ? (
                <div className="p-4 rounded-2xl bg-app border border-subtle text-xs text-ink-secondary font-sans text-center">
                  No staff badges issued yet. Click &ldquo;+ Issue Pass&rdquo; above to add booth personnel.
                </div>
              ) : (
                staff.map((st) => (
                <div
                  key={st.id}
                  className="p-3.5 rounded-2xl bg-app border border-subtle flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-surface border border-subtle flex items-center justify-center font-display text-xs text-brand-deep font-bold">
                      {st.name[0]}
                    </div>
                    <div>
                      <span className="text-sm font-semibold font-sans text-ink-primary block">{st.name}</span>
                      <span className="text-xs text-ink-secondary font-sans">{st.role}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-ink-secondary">{st.badgeId}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleStaffStatus(st.id)}
                      className={`px-2 py-0.5 rounded-md text-xs font-sans font-semibold cursor-pointer ${
                        st.status === 'Active'
                          ? 'bg-status-available/15 text-brand-deep'
                          : 'bg-camel/15 text-coral-ink'
                      }`}
                      title="Toggle badge activation"
                    >
                      {st.status}
                    </button>
                  </div>
                </div>
                ))
              )}
            </div>
          </div>

          {/* B2B Scheduled Meetings */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold font-display text-ink-primary">B2B Meetings</h3>
                <p className="text-xs text-ink-secondary font-sans">
                  Appointments scheduled at Booth <span className="font-mono">{activeBooth.id}</span>
                </p>
              </div>
              <span className="text-xs font-mono text-bronze-ink font-semibold">{meetings.length} Booked</span>
            </div>

            <div className="space-y-2.5">
              {meetings.length === 0 ? (
                <div className="p-4 rounded-2xl bg-app border border-subtle text-xs text-ink-secondary font-sans text-center">
                  No B2B appointment requests yet. Incoming attendee bookings appear here in real time.
                </div>
              ) : (
                meetings.map((m) => (
                <EntityModalCard
                  key={m.id}
                  title={m.attendee}
                  indicatorClassName={m.status === 'confirmed' ? 'bg-status-available' : 'bg-brand'}
                  cardClassName="p-3.5"
                  renderContent={() => (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-sans text-ink-secondary">{m.company}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-sans font-semibold capitalize ${
                            m.status === 'confirmed'
                              ? 'bg-status-available/15 text-brand-deep'
                              : 'bg-camel/15 text-coral-ink'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold font-display text-ink-primary mb-3">{m.attendee}</h3>
                      <div className="space-y-2 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans">
                        <div className="text-bronze-ink font-mono flex items-center gap-1.5">
                          <FontAwesomeIcon icon={faClock} />
                          <span>{m.time}</span>
                        </div>
                        <p className="text-ink-primary leading-relaxed">{m.topic}</p>
                      </div>
                    </div>
                  )}
                  renderFooter={(close) => (
                    <>
                      {m.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => {
                            handleConfirmMeeting(m.id);
                            close();
                          }}
                          className="px-4 py-2 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status text-xs font-sans font-semibold transition-colors cursor-pointer"
                        >
                          Confirm Meeting
                        </button>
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
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Organizer Support & Neighboring Exhibitor Collaboration Hub */}
      {showSection('comm') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Neighboring Exhibitors Directory & Contact Exchange */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold font-display text-ink-primary flex items-center gap-2">
                  <FontAwesomeIcon icon={faHandshake} className="text-brand-deep" />
                  <span>Nearby Exhibitors</span>
                </h3>
                <p className="text-xs text-ink-secondary font-sans">
                  Coordinate demos with adjacent booths
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {neighbors.map((nb) => (
                <EntityModalCard
                  key={nb.id}
                  title={nb.company}
                  indicatorClassName={nb.shared ? 'bg-status-available' : 'bg-bronze-ink'}
                  cardClassName="p-3.5"
                  renderContent={() => (
                    <div>
                      <div className="text-xs font-mono text-brand-deep font-semibold mb-1">{nb.booth}</div>
                      <h3 className="text-lg font-bold font-display text-ink-primary mb-3">{nb.company}</h3>
                      <div className="space-y-2 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans">
                        <div className="flex justify-between">
                          <span className="text-ink-secondary">Representative</span>
                          <span className="text-ink-primary font-medium">{nb.rep}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-ink-secondary">Contact</span>
                          <span className="text-bronze-ink">{nb.contact}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  renderFooter={(close) => (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setCommTarget(`Neighbor • ${nb.company}`);
                          showToast(`Selected ${nb.company} in message box.`);
                          close();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans text-ink-primary cursor-pointer"
                      >
                        Message
                      </button>
                      {nb.shared ? (
                        <span className="px-3 py-2 rounded-xl bg-status-available/15 text-brand-deep text-xs font-sans font-semibold">
                          Contact Shared
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            handleExchangeContact(nb.id, nb.company);
                            close();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status text-xs font-sans font-semibold cursor-pointer"
                        >
                          Share Contact
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={close}
                        className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium cursor-pointer"
                      >
                        Close
                      </button>
                    </>
                  )}
                />
              ))}
            </div>
          </div>

          {/* Direct Support & Inquiry Console */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-base font-bold font-display text-ink-primary flex items-center gap-2">
                    <FontAwesomeIcon icon={faHeadset} className="text-bronze-ink" />
                    <span>Organizer Support</span>
                  </h3>
                  <p className="text-xs text-ink-secondary font-sans">
                    Request booth support or message neighbors
                  </p>
                </div>
              </div>

              <form onSubmit={handleSendCommunication} className="space-y-3 mb-5 font-sans">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Recipient</label>
                  <select
                    value={commTarget}
                    onChange={(e) => setCommTarget(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-xs text-ink-primary focus:border-sage focus:outline-none"
                  >
                    <option value="Organizer Command">Organizer Desk (Power, Freight & IT)</option>
                    {neighbors.map((nb) => (
                      <option key={nb.id} value={`Neighbor • ${nb.company}`}>
                        {nb.company} ({nb.booth.split('•').pop()?.trim() || nb.booth})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Type support request or message..."
                    value={commMessage}
                    onChange={(e) => setCommMessage(e.target.value)}
                    className="flex-1 rounded-xl bg-app border border-subtle px-3.5 py-2 text-xs text-ink-primary placeholder-ink-muted focus:border-sage focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <FontAwesomeIcon icon={faPaperPlane} className="w-3" />
                    <span>Send</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar font-sans">
                {inquiries.length === 0 ? (
                  <div className="p-4 rounded-xl bg-app border border-subtle text-xs text-ink-secondary text-center">
                    No messages or support tickets sent yet.
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-3 rounded-xl bg-app border border-subtle text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-ink-secondary mb-1">
                        <span className="text-bronze-ink font-semibold">{inq.target}</span>
                        <span className="font-mono">{inq.time}</span>
                      </div>
                      <p className="text-ink-primary">{inq.subject}</p>
                      <p className="text-xs text-brand-deep mt-1">↳ {inq.reply}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Company Profile */}
      <PortalModal isOpen={showProfileModal} onClose={closeModal} maxWidthClass="max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-display text-ink-primary">Edit Company Profile</h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={closeModal}
            className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs font-sans">
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-3">
              <label className="block text-ink-secondary font-medium mb-1">Company Name</label>
              <input
                type="text"
                required
                value={profile.company}
                onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-status-available focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Mark</label>
              <input
                type="text"
                maxLength={3}
                value={profile.logoText}
                onChange={(e) => setProfile({ ...profile, logoText: e.target.value.toUpperCase() })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary text-center font-mono font-bold focus:border-status-available focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Contact Email</label>
            <input
              type="email"
              required
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-status-available focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Showcase Tagline</label>
            <textarea
              rows={3}
              value={profile.tagline}
              onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-status-available focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-subtle/70">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Issue New Staff Badge */}
      <PortalModal isOpen={showAddStaffModal} onClose={closeModal} maxWidthClass="max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold font-display text-ink-primary">Issue Staff Badge</h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={closeModal}
            className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleAddStaffSubmit} className="space-y-3 text-xs font-sans">
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Staff Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Jordan Patel"
              value={newStaff.name}
              onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-sage focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Booth Role</label>
            <input
              type="text"
              required
              placeholder="e.g. Hardware Demo Engineer"
              value={newStaff.role}
              onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-sage focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-subtle/70">
            <button
              type="button"
              onClick={closeModal}
              className="px-3.5 py-2 rounded-xl bg-surface text-ink-secondary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage font-semibold cursor-pointer"
            >
              Issue Pass
            </button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Add Walkup Lead */}
      <PortalModal isOpen={showAddLeadModal} onClose={closeModal} maxWidthClass="max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-display text-ink-primary">Capture Lead</h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={closeModal}
            className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleAddLeadSubmit} className="space-y-3.5 text-xs font-sans">
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Attendee Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Johnathan Mercer"
              value={newLead.name}
              onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-status-available focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Role</label>
              <input
                type="text"
                required
                placeholder="e.g. Head of AI"
                value={newLead.role}
                onChange={(e) => setNewLead({ ...newLead, role: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-status-available focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Lead Score</label>
              <select
                value={newLead.score}
                onChange={(e) => setNewLead({ ...newLead, score: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-status-available focus:outline-none"
              >
                <option value="Hot">Hot (Immediate POC)</option>
                <option value="Warm">Warm (Follow-up)</option>
                <option value="Cold">Cold (Information)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Company</label>
            <input
              type="text"
              required
              placeholder="e.g. Boston Robotics Ventures"
              value={newLead.company}
              onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-status-available focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Email</label>
            <input
              type="email"
              required
              placeholder="e.g. jmercer@bostonrobotics.com"
              value={newLead.email}
              onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary placeholder-ink-muted focus:border-status-available focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Evaluating 50x Jetson Orin modules."
              value={newLead.notes}
              onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2 text-ink-primary placeholder-ink-muted focus:border-status-available focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-subtle/70">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2.5 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status font-semibold shadow-sm transition-all cursor-pointer"
            >
              Save Lead
            </button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Apply to Expo */}
      <PortalModal isOpen={showApplyModal} onClose={closeModal} maxWidthClass="max-w-lg">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold font-display text-ink-primary">Apply to Expo Event</h3>
            <p className="text-xs text-ink-secondary font-sans">
              Submit company details, showcase products, and required compliance docs.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={closeModal}
            className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleApplyToExpo} className="space-y-3.5 text-xs font-sans">
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Target Expo</label>
            <select
              value={applyForm.expoId}
              onChange={(e) => setApplyForm({ ...applyForm, expoId: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
            >
              {(exposCatalog.length > 0
                ? exposCatalog
                : [{ _id: 'expo-robotics-2026', title: 'World Robotics & Autonomous Systems Expo 2026' }]
              ).map((ex) => (
                <option key={ex._id || ex.id} value={ex._id || ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Company Name</label>
              <input
                type="text"
                required
                value={applyForm.company}
                onChange={(e) => setApplyForm({ ...applyForm, company: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Primary Contact</label>
              <input
                type="text"
                required
                value={applyForm.contact}
                onChange={(e) => setApplyForm({ ...applyForm, contact: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Work Email</label>
              <input
                type="email"
                required
                value={applyForm.email}
                onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Industry Category</label>
              <select
                value={applyForm.category}
                onChange={(e) => setApplyForm({ ...applyForm, category: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
              >
                <option value="Humanoid & Quadruped Robotics">Humanoid & Quadruped Robotics</option>
                <option value="Autonomous AI Workers">Autonomous AI Workers</option>
                <option value="Silicon & Spatial Computing">Silicon & Spatial Computing</option>
                <option value="Heavy Industrial & Automotive">Heavy Industrial & Automotive</option>
                <option value="Warehouse Bipedal Systems">Warehouse Bipedal Systems</option>
                <option value="Robotics & AI">Robotics & AI</option>
                <option value="BioTech & Diagnostics">BioTech & Diagnostics</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Preferred Booth Tier</label>
              <select
                value={applyForm.tier}
                onChange={(e) => setApplyForm({ ...applyForm, tier: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
              >
                <option value="Standard Inline - 10x10">Standard Inline - 10x10</option>
                <option value="Corner Pavilion - 15x15">Corner Pavilion - 15x15</option>
                <option value="Island Pavilion - 20x20">Island Pavilion - 20x20</option>
              </select>
            </div>
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Headquarters City</label>
              <input
                type="text"
                value={applyForm.city}
                onChange={(e) => setApplyForm({ ...applyForm, city: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">
              Products & Services Showcased (comma-separated)
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Autonomous Arm V4, Vision Edge Controller"
              value={applyForm.productsText}
              onChange={(e) => setApplyForm({ ...applyForm, productsText: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Company Overview</label>
            <textarea
              rows={2}
              required
              placeholder="Briefly describe what visitors will experience at your booth..."
              value={applyForm.tagline}
              onChange={(e) => setApplyForm({ ...applyForm, tagline: e.target.value })}
              className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-brand focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Liability Insurance File</label>
              <input
                type="text"
                value={applyForm.insuranceDoc}
                onChange={(e) => setApplyForm({ ...applyForm, insuranceDoc: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary font-mono focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-ink-secondary font-medium mb-1">Safety / Rigging Spec File</label>
              <input
                type="text"
                value={applyForm.safetyDoc}
                onChange={(e) => setApplyForm({ ...applyForm, safetyDoc: e.target.value })}
                className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary font-mono focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-subtle/70">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 rounded-xl bg-surface text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold cursor-pointer"
            >
              {exhibitorRecordId ? 'Update Expo Application' : 'Send Onboarding Application'}
            </button>
          </div>
        </form>
      </PortalModal>
    </DashboardLayout>
  );
}
