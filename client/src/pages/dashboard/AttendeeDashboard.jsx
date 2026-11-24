import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faIdBadge,
  faQrcode,
  faClock,
  faLocationDot,
  faDownload,
  faFilePdf,
  faStore,
  faCircleCheck,
  faBookmark,
  faTrashCan,
  faBolt,
  faBell,
  faSearch,
  faHandshake,
  faLayerGroup,
  faPaperPlane,
  faCommentDots,
  faStar,
  faXmark,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../lib/api';
import { getSocket, onTurnstileIngress } from '../../lib/socket';

const INITIAL_BOOKMARKED_SESSIONS = [
  {
    id: 'b-sess-01',
    day: 'Day 1 (Oct 14)',
    time: '09:00 AM - 10:30 AM',
    stage: 'Grand Arena Stage (Hall A)',
    title: 'Opening Keynote: The Physical Embodiment of Foundation Models in Heavy Industry',
    speaker: 'Dr. Elena Vance',
    track: 'Keynote',
    startsIn: '2h 14m',
    reminder: true,
  },
  {
    id: 'b-sess-02',
    day: 'Day 1 (Oct 14)',
    time: '11:00 AM - 12:15 PM',
    stage: 'Stage 2: Neural Compute Hub (Hall B)',
    title: 'Cluster Interconnects: Overcoming Memory Walls in Multi-Tier AI Scaling',
    speaker: 'Marcus Sterling (NVIDIA)',
    track: 'Infrastructure',
    startsIn: '4h 15m',
    reminder: true,
  },
  {
    id: 'b-sess-03',
    day: 'Day 2 (Oct 15)',
    time: '02:00 PM - 03:15 PM',
    stage: 'Stage 3: Autonomous Robotics (Hall A)',
    title: 'Bipedal Locomotion on Unstructured Terrain: Sim-to-Real Deployment',
    speaker: 'Aria Chen (DeepMind)',
    track: 'Robotics',
    startsIn: 'Tomorrow',
    reminder: false,
  },
];

const OPEN_WORKSHOPS_CATALOG = [
  {
    id: 'b-sess-04',
    day: 'Day 1 (Oct 14)',
    time: '03:30 PM - 05:00 PM',
    stage: 'Robotics Lab Beta (Hall C)',
    title: 'Workshop: Whole-Body Inverse Kinematics & Force Control on Isaac Lab',
    speaker: 'Dr. Aris Thorne (NVIDIA)',
    track: 'Workshop',
    startsIn: '6h 30m',
  },
  {
    id: 'b-sess-05',
    day: 'Day 2 (Oct 15)',
    time: '10:00 AM - 11:15 AM',
    stage: 'Grand Arena Stage (Hall A)',
    title: 'Panel: Safety Certifications (ISO 10218 & R15.08) for Mixed Human Fleets',
    speaker: 'Damion Shelton & Brett Adcock',
    track: 'Safety & Policy',
    startsIn: 'Tomorrow',
  },
  {
    id: 'b-sess-06',
    day: 'Day 3 (Oct 16)',
    time: '01:00 PM - 02:30 PM',
    stage: 'Executive B2B Suite (Mezzanine)',
    title: 'Hardware Commercialization & Sovereign AI Compute Supply Chains',
    speaker: 'Dr. Kenji Sato (Tokyo Robotics)',
    track: 'Supply Chain',
    startsIn: 'In 2 Days',
  },
];

const INITIAL_MEETINGS = [
  {
    id: 'meet-01',
    company: 'NVIDIA Robotics Labs',
    booth: 'Booth A-14 (Island Pavilion)',
    time: 'Today • 02:30 PM - 03:00 PM',
    host: 'Marcus Sterling (VP Silicon Infrastructure)',
    topic: 'Fleet Automation Seed Investment & GPU Allocation',
    status: 'confirmed',
  },
  {
    id: 'meet-02',
    company: 'Boston Dynamics',
    booth: 'Booth A-34 (Grand Island)',
    time: 'Tomorrow • 11:30 AM - 12:00 PM',
    host: 'Marc Raibert (VP Partnerships)',
    topic: 'Warehouse Quadruped Evaluation & Pilot Program',
    status: 'confirmed',
  },
];

const DIRECTORY_EXHIBITORS = [
  {
    id: 'dir-01',
    name: 'NVIDIA Robotics Labs',
    category: 'Silicon & Spatial AI',
    booth: 'Booth A-14 • Hall A',
    products: ['Jetson Thor', 'Isaac Sim', 'Project GR00T'],
    rep: 'Marcus Sterling',
  },
  {
    id: 'dir-02',
    name: 'Boston Dynamics',
    category: 'Mobile Manipulation',
    booth: 'Booth A-22 • Hall A',
    products: ['Electric Atlas', 'Spot Enterprise', 'Orbit Fleet'],
    rep: 'Marc Raibert',
  },
  {
    id: 'dir-03',
    name: 'Figure AI Corporation',
    category: 'Autonomous Workers',
    booth: 'Booth A-07 • Hall A',
    products: ['Figure 02', 'Helix Neural Engine'],
    rep: 'Alex Mercer',
  },
  {
    id: 'dir-04',
    name: 'Unitree Robotics Inc.',
    category: 'Humanoid & Quadrupeds',
    booth: 'Booth A-03 • Hall A',
    products: ['Unitree H1', 'Go2 Industrial', 'B2 Carrier'],
    rep: 'Kenji Sato',
  },
  {
    id: 'dir-05',
    name: 'KUKA Robotics AG',
    category: 'Heavy Industrial',
    booth: 'Booth B-04 • Hall B',
    products: ['KR QUANTEC', 'iiQKA.OS', 'KMP 1500P'],
    rep: 'Lukas Weber',
  },
  {
    id: 'dir-06',
    name: '1X Technologies',
    category: 'Bio-Inspired Robotics',
    booth: 'Booth B-12 • Hall B',
    products: ['NEO Bipedal', 'EVE Wheeled Rig'],
    rep: 'Bernt Børnich',
  },
];

const WORKSPACE_TABS = [
  { id: 'overview', label: 'All Overview' },
  { id: 'passport', label: 'Passport & Materials' },
  { id: 'schedule', label: 'Schedule & Reminders' },
  { id: 'exhibitors', label: 'Exhibitor Finder' },
  { id: 'feedback', label: 'Feedback & Support' },
];

export default function AttendeeDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sessions, setSessions] = useState(INITIAL_BOOKMARKED_SESSIONS);
  const [workshopsCatalog, setWorkshopsCatalog] = useState(OPEN_WORKSHOPS_CATALOG);
  const [directoryExhibitors, setDirectoryExhibitors] = useState(DIRECTORY_EXHIBITORS);
  const [meetings, setMeetings] = useState(INITIAL_MEETINGS);
  const [qrToken, setQrToken] = useState('0x9E7F4A2B7C1D88E3');
  const [countdown, setCountdown] = useState(30);
  const [toastMessage, setToastMessage] = useState(null);
  const [nfcTapped, setNfcTapped] = useState(false);

  // Live notification banner (triggered by reminder or socket)
  const [liveAlert, setLiveAlert] = useState(
    'REMINDER: Opening Keynote ("Physical Embodiment of Foundation Models") starts in 2h 14m at Grand Arena Stage (Hall A).'
  );

  // Exhibitor discovery & inquiry modal
  const [exhibitorQuery, setExhibitorQuery] = useState('');
  const [exhibitorCategory, setExhibitorCategory] = useState('All');
  const [inquiryExhibitor, setInquiryExhibitor] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({
    time: 'Tomorrow • 01:30 PM - 02:00 PM',
    topic: '',
  });

  // Feedback & Support state
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackCategory, setFeedbackCategory] = useState('General Experience');
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [submittedTickets, setSubmittedTickets] = useState([
    {
      id: 'fb-01',
      category: 'Keynote Audio Feedback',
      rating: 5,
      message: 'Sub-10ms live captioning screen at Grand Arena Hall A is super crisp.',
      time: 'Today • 10:05 AM',
    },
  ]);

  // Fetch real Schedules, Exhibitors, Meetings & Feedback Tickets on mount
  useEffect(() => {
    let mounted = true;
    const loadAttendeePortalData = async () => {
      try {
        const [schedRes, exhRes, meetRes, tktRes] = await Promise.all([
          api.schedules.getAll(),
          api.exhibitors.getAll(),
          api.meetings.getAll(),
          api.tickets.getAll(),
        ]);

        if (!mounted) return;

        if (schedRes?.success && Array.isArray(schedRes.data) && schedRes.data.length > 0) {
          const mapped = schedRes.data.map((s) => ({
            id: s._id || s.id,
            day: s.day,
            time: s.time || `${s.startTime || '09:00 AM'} - ${s.endTime || '10:00 AM'}`,
            stage: s.stage,
            title: s.title,
            speaker: typeof s.speaker === 'object' ? `${s.speaker.name}${s.speaker.company ? ` (${s.speaker.company})` : ''}` : s.speaker,
            track: s.track,
            startsIn: s.day.includes('Day 1') ? 'Today' : s.day.includes('Day 2') ? 'Tomorrow' : 'Day 3',
            reminder: true,
          }));
          setSessions(mapped.slice(0, 3));
          setWorkshopsCatalog(mapped.slice(3));
        }

        if (exhRes?.success && Array.isArray(exhRes.data) && exhRes.data.length > 0) {
          setDirectoryExhibitors(
            exhRes.data.map((ex) => ({
              id: ex._id || ex.id,
              name: ex.company || ex.name,
              category: ex.category,
              booth: ex.booth,
              products: ex.products || [],
              rep: (ex.contact || 'Exhibitor Lead').split(' (')[0],
            }))
          );
        }

        if (meetRes?.success && Array.isArray(meetRes.data) && meetRes.data.length > 0) {
          setMeetings(
            meetRes.data.map((m) => ({
              id: m._id || m.id,
              company: m.exhibitorName || m.company,
              booth: m.booth,
              time: m.time,
              host: m.host,
              topic: m.topic,
              status: m.status,
            }))
          );
        }

        if (tktRes?.success && Array.isArray(tktRes.data) && tktRes.data.length > 0) {
          const feedbackRows = tktRes.data
            .filter((t) => t.rating || (t.category || '').toLowerCase().includes('feedback') || (t.category || '').toLowerCase().includes('experience'))
            .map((t) => ({
              id: t._id || t.id,
              category: t.category,
              rating: t.rating || 5,
              message: t.subject,
              time: t.time || 'Recent',
            }));
          if (feedbackRows.length > 0) setSubmittedTickets(feedbackRows);
        }
      } catch {}
    };

    loadAttendeePortalData();

    const unsub = onTurnstileIngress((data) => {
      if (data?.gate === 'EMERGENCY_BROADCAST') {
        setLiveAlert('LIVE ORGANIZER ALERT: Keynote Hall A VIP FastTrack doors now open.');
      }
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  // Revolving TOTP Cryptography Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setQrToken(
            '0x' +
              Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase() +
              Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase()
          );
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const showSection = (sectionId) => activeTab === 'overview' || activeTab === sectionId;

  const handleToggleReminder = (id) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, reminder: !s.reminder } : s))
    );
    showToast('Updated push notification reminder preference for session.');
  };

  const handleRegisterSession = async (workshop) => {
    if (sessions.some((s) => s.id === workshop.id)) {
      showToast('Already registered in your personal agenda.');
      return;
    }
    try {
      await api.schedules.registerAttendee(workshop.id);
    } catch {}
    setSessions((prev) => [{ ...workshop, reminder: true }, ...prev]);
    setLiveAlert(`REGISTERED: "${workshop.title}" added with reminder enabled (${workshop.stage}).`);
    showToast(`Registered & bookmarked "${workshop.title}"!`);
  };

  const handleRemoveSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    showToast('Session removed from personal agenda.');
  };

  const handleSimulateNfcTap = async () => {
    setNfcTapped(true);
    try {
      await api.registrations.verifyTurnstile({
        passId: qrToken,
        gate: 'Gate-02 (VIP FastTrack)',
      });
    } catch {}
    const socket = getSocket();
    socket.emit('turnstile_scan', {
      gate: 'Gate-02 (VIP FastTrack)',
      passId: qrToken,
      latencyMs: 14,
    });
    showToast('Turnstile Access Granted! Ingress latency: 14.2ms (Anti-Passback OK)');
    setTimeout(() => setNfcTapped(false), 2500);
  };

  const handleDownloadFile = (fileName, summaryText) => {
    const content = `EVENTSPHERE MANAGEMENT OS — ATTENDEE DOCUMENT
================================================================================
DOCUMENT: ${fileName}
HOLDER: Dr. Elena Vance (VIP Platinum • ${qrToken})
SUMMARY: ${summaryText}
GENERATED: ${new Date().toISOString()}
================================================================================`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${fileName}".`);
  };

  const handleOpenInquiry = (ex) => {
    setInquiryExhibitor(ex);
    setInquiryForm({
      time: 'Tomorrow • 01:30 PM - 02:00 PM',
      topic: `Technical briefing & pilot inquiry for ${ex.products[0]}`,
    });
  };

  const handleSubmitInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryExhibitor || !inquiryForm.topic.trim()) return;

    let newMeeting = {
      id: `meet-${Date.now()}`,
      company: inquiryExhibitor.name,
      booth: inquiryExhibitor.booth,
      time: inquiryForm.time,
      host: inquiryExhibitor.rep,
      topic: inquiryForm.topic.trim(),
      status: 'requested',
    };

    try {
      const res = await api.meetings.create({
        exhibitorName: inquiryExhibitor.name,
        booth: inquiryExhibitor.booth,
        attendeeName: 'Dr. Elena Vance',
        company: 'DeepTech Ventures',
        host: inquiryExhibitor.rep,
        time: inquiryForm.time,
        topic: inquiryForm.topic.trim(),
        type: 'inquiry',
        status: 'requested',
      });
      if (res?.success && res.data) {
        newMeeting = {
          ...newMeeting,
          id: res.data._id || newMeeting.id,
        };
      }
    } catch {}

    setMeetings((prev) => [newMeeting, ...prev]);
    showToast(`Appointment & message sent to ${inquiryExhibitor.name}!`);
    setInquiryExhibitor(null);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackNotes.trim()) return;

    let newFeedback = {
      id: `fb-${Date.now()}`,
      category: feedbackCategory,
      rating: feedbackRating,
      message: feedbackNotes.trim(),
      time: 'Just Now',
    };

    try {
      const res = await api.tickets.create({
        sender: 'Dr. Elena Vance (VIP Delegate)',
        target: 'Organizer Command',
        category: feedbackCategory,
        rating: feedbackRating,
        subject: feedbackNotes.trim(),
        status: 'open',
      });
      if (res?.success && res.data) {
        newFeedback = {
          ...newFeedback,
          id: res.data._id || newFeedback.id,
        };
      }
    } catch {}

    setSubmittedTickets((prev) => [newFeedback, ...prev]);
    setFeedbackNotes('');
    showToast('Feedback / issue ticket persisted to Operations Desk!');
  };

  const exhibitorCategories = ['All', ...new Set(directoryExhibitors.map((ex) => ex.category))];

  const filteredExhibitors = directoryExhibitors.filter((ex) => {
    const matchesCat = exhibitorCategory === 'All' || ex.category === exhibitorCategory;
    const q = exhibitorQuery.toLowerCase();
    const matchesSearch =
      ex.name.toLowerCase().includes(q) ||
      ex.booth.toLowerCase().includes(q) ||
      ex.products.some((p) => p.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  return (
    <DashboardLayout activeRole="attendee">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#1c1a18] border border-[#0ea5e9] text-white text-xs font-mono shadow-2xl backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-[#0ea5e9] w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Real-time Notification & Reminder Banner */}
      {liveAlert && (
        <div className="mb-6 px-4 py-3 rounded-2xl bg-[#0ea5e9]/10 border border-[#0ea5e9]/35 flex items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2.5 text-[#f4f1eb]">
            <FontAwesomeIcon icon={faBell} className="text-[#0ea5e9] animate-pulse shrink-0" />
            <span>{liveAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setLiveAlert('')}
            className="text-[#a19d95] hover:text-white cursor-pointer shrink-0"
            title="Dismiss notification"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      )}

      {/* Workspace Sub-Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-[#0ea5e9] border-[#0ea5e9] text-white font-semibold shadow-md shadow-[#0ea5e9]/25'
                : 'bg-[#181a1e] border-[#30343a] text-[#a19d95] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. Hero: Attendee Passport, KPIs & Materials */}
      {showSection('passport') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Pass Card with 30s Revolving TOTP QR */}
          <div className="lg:col-span-1 rounded-3xl bg-gradient-to-b from-[#222428] via-[#1a1c20] to-[#141517] border border-[#30343a] p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#c86142]/15 blur-3xl pointer-events-none" />

            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#a19d95]">
                  EventSphere PassOS
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#c86142]/20 border border-[#c86142]/40 text-[#c86142] text-[10px] font-mono font-bold uppercase tracking-wider">
                  VIP Platinum
                </span>
              </div>

              <h2 className="text-xl font-bold font-display text-white">Dr. Elena Vance</h2>
              <p className="text-xs font-mono text-[#a19d95]">Managing Partner • DeepTech Ventures</p>
            </div>

            {/* Rotating TOTP QR Code Container */}
            <div className="my-6 flex flex-col items-center">
              <div className="relative p-4 rounded-2xl bg-white border-2 border-[#c86142] shadow-xl">
                <div className="w-36 h-36 flex flex-col items-center justify-center bg-white text-black font-mono select-none">
                  <FontAwesomeIcon icon={faQrcode} className="w-32 h-32 text-[#141517]" />
                </div>
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#16a34a] border-2 border-[#141517] animate-ping" />
              </div>

              <div className="w-48 mt-4">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#a19d95] mb-1">
                  <span>Revolving TOTP</span>
                  <span className="text-[#c86142] font-semibold">{countdown}s</span>
                </div>
                <div className="w-full bg-[#222428] h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-[#c86142] h-full transition-all duration-1000 ease-linear rounded-full"
                    style={{ width: `${(countdown / 30) * 100}%` }}
                  />
                </div>
                <span className="block text-[9px] font-mono text-center text-[#706b63] mt-1.5 truncate">
                  Token: {qrToken}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateNfcTap}
              className={`w-full py-2.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 border ${
                nfcTapped
                  ? 'bg-[#16a34a] text-white border-[#16a34a]'
                  : 'bg-[#222428] hover:bg-[#2b2e34] text-white border-[#30343a]'
              }`}
            >
              <FontAwesomeIcon icon={nfcTapped ? faCircleCheck : faBolt} className="text-[#eab308]" />
              <span>{nfcTapped ? 'Access Authorized (14ms)' : 'Simulate NFC Turnstile Tap'}</span>
            </button>
          </div>

          {/* Right 2 Columns: Summit Telemetry, Materials & Exhibitor Meetings */}
          <div className="lg:col-span-2 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#181a1e] border border-[#30343a]">
                <span className="text-xs font-mono text-[#a19d95] block mb-1">Access Level</span>
                <span className="text-lg font-bold font-mono text-white block">All Halls & VIP</span>
                <span className="text-[10px] font-mono text-[#16a34a]">Keynote Priority Row 1-4</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#181a1e] border border-[#30343a]">
                <span className="text-xs font-mono text-[#a19d95] block mb-1">My Saved Agenda</span>
                <span className="text-lg font-bold font-mono text-white block">{sessions.length} Sessions</span>
                <span className="text-[10px] font-mono text-[#0ea5e9]">
                  {sessions.filter((s) => s.reminder).length} Reminders Active
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#181a1e] border border-[#30343a]">
                <span className="text-xs font-mono text-[#a19d95] block mb-1">B2B Meetings</span>
                <span className="text-lg font-bold font-mono text-white block">{meetings.length} Scheduled</span>
                <span className="text-[10px] font-mono text-[#c86142]">Exhibitor Appointments</span>
              </div>
            </div>

            {/* Keynote Resources & Downloads Box */}
            <div className="rounded-2xl bg-[#181a1e] border border-[#30343a] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold font-display text-white">Event Materials & Floor Plan</h3>
                <Link to="/floor-plan" className="text-[11px] font-mono text-[#0ea5e9] hover:underline flex items-center gap-1">
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3" />
                  <span>Open 2D Vector Floor Plan</span>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      'Official-Keynote-Deck-2026.txt',
                      'World Robotics 2026 Keynote Presentation Notes & Technical Abstracts'
                    )
                  }
                  className="p-3 rounded-xl bg-[#141517] hover:bg-[#222428] border border-[#30343a] text-left transition-colors cursor-pointer group"
                >
                  <FontAwesomeIcon icon={faFilePdf} className="text-[#c86142] mb-1.5 block" />
                  <span className="text-xs font-semibold text-white block group-hover:text-[#c86142] transition-colors truncate">
                    Keynote Slides Pack
                  </span>
                  <span className="text-[10px] font-mono text-[#a19d95]">Full Technical Brief</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      'Moscone-North-Concourse-Map.txt',
                      'Moscone Level 1-3 Vector Wayfinding Coordinates & Hall A/B Booth Index'
                    )
                  }
                  className="p-3 rounded-xl bg-[#141517] hover:bg-[#222428] border border-[#30343a] text-left transition-colors cursor-pointer group"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-[#0ea5e9] mb-1.5 block" />
                  <span className="text-xs font-semibold text-white block group-hover:text-[#0ea5e9] transition-colors truncate">
                    Concourse Vector Map
                  </span>
                  <span className="text-[10px] font-mono text-[#a19d95]">1:50 Scale • Level 1-3</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      'VAT-Invoice-VIP-Pass-8492.txt',
                      'Official VIP Platinum Delegate Pass Receipt ($1,499 USD)'
                    )
                  }
                  className="p-3 rounded-xl bg-[#141517] hover:bg-[#222428] border border-[#30343a] text-left transition-colors cursor-pointer group"
                >
                  <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] mb-1.5 block" />
                  <span className="text-xs font-semibold text-white block group-hover:text-[#16a34a] transition-colors truncate">
                    Tax / VAT Invoice
                  </span>
                  <span className="text-[10px] font-mono text-[#a19d95]">Receipt #INV-8492</span>
                </button>
              </div>
            </div>

            {/* Confirmed & Requested B2B Exhibitor Appointments Card */}
            <div className="rounded-2xl bg-[#181a1e] border border-[#30343a] p-5">
              <h3 className="text-sm font-bold font-display text-white mb-3">
                Exhibitor Appointments & Inquiries
              </h3>
              <div className="space-y-2.5 max-h-48 overflow-y-auto no-scrollbar">
                {meetings.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#141517] border border-[#30343a] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{m.company}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-semibold ${
                            m.status === 'requested'
                              ? 'bg-[#f59e0b]/15 text-[#f59e0b]'
                              : 'bg-[#16a34a]/15 text-[#16a34a]'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#a19d95] block">{m.topic}</span>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between text-[10px] font-mono text-[#c86142]">
                      <span>{m.booth}</span>
                      <span className="text-[#a19d95]">{m.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Bookmarked Schedule & Open Workshop Registration */}
      {showSection('schedule') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Personalized Bookmarked Sessions with Reminder Toggle */}
          <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold font-display text-white">
                  My Bookmarked Sessions & Reminders
                </h2>
                <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                  Toggle push reminders per keynote or remove from agenda
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0ea5e9]/15 border border-[#0ea5e9]/30 text-xs font-mono text-[#0ea5e9]">
                {sessions.length} Saved
              </span>
            </div>

            {sessions.length === 0 ? (
              <div className="text-center py-8 text-[#a19d95] font-mono text-xs">
                No saved sessions. Register for a workshop or keynote on the right!
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="p-4 rounded-2xl bg-[#141517] border border-[#30343a] flex flex-col gap-3 hover:border-[#c86142]/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#c86142]/20 text-[#c86142] font-semibold">
                            {sess.track}
                          </span>
                          <span className="text-xs font-mono text-[#a19d95]">{sess.day}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-white">{sess.title}</h3>
                      </div>

                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#222428] text-[#16a34a] font-semibold shrink-0">
                        {sess.startsIn}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#30343a]/50">
                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#a19d95]">
                        <span className="flex items-center gap-1 text-white">
                          <FontAwesomeIcon icon={faClock} className="text-[#0ea5e9]" />
                          {sess.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <FontAwesomeIcon icon={faLocationDot} className="text-[#c86142]" />
                          {sess.stage}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleReminder(sess.id)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1 ${
                            sess.reminder
                              ? 'bg-[#0ea5e9]/20 border-[#0ea5e9] text-[#0ea5e9] font-semibold'
                              : 'bg-[#222428] border-[#30343a] text-[#a19d95]'
                          }`}
                        >
                          <FontAwesomeIcon icon={faBell} />
                          <span>{sess.reminder ? 'Reminder ON' : 'Mute'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSession(sess.id)}
                          title="Remove from agenda"
                          className="p-1.5 rounded-lg bg-[#222428] hover:bg-[#dc2626]/20 text-[#a19d95] hover:text-[#dc2626] border border-[#30343a] transition-colors cursor-pointer text-xs"
                        >
                          <FontAwesomeIcon icon={faTrashCan} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open Workshops & Sessions Registration Catalog */}
          <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold font-display text-white">
                  Browse & Register for Workshops
                </h2>
                <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                  Reserve open seats directly from your delegate portal
                </p>
              </div>
              <Link to="/schedule" className="text-xs font-mono text-[#c86142] hover:underline">
                Full Schedule →
              </Link>
            </div>

            <div className="space-y-3">
              {workshopsCatalog.map((workshop) => {
                const isRegistered = sessions.some((s) => s.id === workshop.id);
                return (
                  <div
                    key={workshop.id}
                    className="p-4 rounded-2xl bg-[#141517] border border-[#30343a] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-[#0ea5e9] font-semibold">{workshop.track}</span>
                        <span className="text-[#a19d95]">
                          {workshop.day} • {workshop.time}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold font-display text-white">{workshop.title}</h3>
                      <p className="text-xs font-mono text-[#a19d95] mt-1">
                        Speaker: <span className="text-[#f4f1eb]">{workshop.speaker}</span> • {workshop.stage}
                      </p>
                    </div>

                    <div className="flex items-center justify-end pt-2 border-t border-[#30343a]/50">
                      <button
                        type="button"
                        disabled={isRegistered}
                        onClick={() => handleRegisterSession(workshop)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
                          isRegistered
                            ? 'bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30 cursor-default'
                            : 'bg-[#c86142] hover:bg-[#b05337] text-white cursor-pointer'
                        }`}
                      >
                        <FontAwesomeIcon icon={isRegistered ? faCircleCheck : faPlus} />
                        <span>{isRegistered ? 'Registered in Agenda' : 'Register & Bookmark'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Exhibitor Discovery, Floor Locator & Inquiry Modal Trigger */}
      {showSection('exhibitors') && (
        <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 mb-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <FontAwesomeIcon icon={faStore} className="text-[#c86142]" />
                <span>Exhibitor Search & Appointment Requests</span>
              </h2>
              <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                Filter exhibitors by category or hardware rig, locate booths, and message booth hosts
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a19d95] text-xs"
                />
                <input
                  type="text"
                  placeholder="Search company or product..."
                  value={exhibitorQuery}
                  onChange={(e) => setExhibitorQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs font-mono text-white placeholder-[#706b63] focus:outline-none focus:border-[#0ea5e9]"
                />
              </div>

              <select
                value={exhibitorCategory}
                onChange={(e) => setExhibitorCategory(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs font-mono text-white focus:outline-none focus:border-[#0ea5e9]"
              >
                {exhibitorCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExhibitors.map((ex) => (
              <div
                key={ex.id}
                className="p-4 rounded-2xl bg-[#141517] border border-[#30343a] hover:border-[#0ea5e9]/50 transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                    <span className="text-[#c86142]">{ex.category}</span>
                    <Link to="/floor-plan" className="text-[#0ea5e9] hover:underline">
                      {ex.booth}
                    </Link>
                  </div>
                  <h3 className="text-sm font-bold font-display text-white">{ex.name}</h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {ex.products.map((prod, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-[#222428] text-[10px] font-mono text-[#f4f1eb]"
                      >
                        {prod}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#30343a]/50">
                  <span className="text-[10px] font-mono text-[#a19d95]">Rep: {ex.rep}</span>
                  <button
                    type="button"
                    onClick={() => handleOpenInquiry(ex)}
                    className="px-3 py-1 rounded-lg bg-[#0ea5e9] hover:bg-[#0284c7] text-white text-[11px] font-mono font-semibold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faHandshake} />
                    <span>Message / Meet</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Feedback & Support Mechanism */}
      {showSection('feedback') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
            <h2 className="text-lg font-bold font-display text-white flex items-center gap-2 mb-1">
              <FontAwesomeIcon icon={faCommentDots} className="text-[#0ea5e9]" />
              <span>Submit Summit Feedback or Support Issue</span>
            </h2>
            <p className="text-xs text-[#a19d95] font-mono mb-4">
              Rate sessions, suggest improvements, or report venue operational issues directly to Organizers
            </p>

            <form onSubmit={handleFeedbackSubmit} className="space-y-3.5 text-xs font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a19d95] mb-1">Topic / Category</label>
                  <select
                    value={feedbackCategory}
                    onChange={(e) => setFeedbackCategory(e.target.value)}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3 py-2 text-white focus:border-[#0ea5e9] focus:outline-none"
                  >
                    <option value="General Experience">General Summit Experience</option>
                    <option value="Session & Speaker Review">Session & Speaker Review</option>
                    <option value="Turnstile / Badge Support">Turnstile / Badge Support</option>
                    <option value="Venue Logistics Issue">Venue Logistics Issue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#a19d95] mb-1">Rating Score</label>
                  <div className="flex items-center gap-1.5 py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFeedbackRating(star)}
                        className={`text-sm cursor-pointer transition-colors ${
                          star <= feedbackRating ? 'text-[#f59e0b]' : 'text-[#30343a]'
                        }`}
                      >
                        <FontAwesomeIcon icon={faStar} />
                      </button>
                    ))}
                    <span className="ml-2 text-[#a19d95]">{feedbackRating}/5</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[#a19d95] mb-1">Your Message or Issue Report</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share feedback on speakers, hall wayfinding, or technical issues..."
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#0ea5e9] focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold transition-colors cursor-pointer flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faPaperPlane} />
                <span>Submit to Operations Desk</span>
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
            <h3 className="text-base font-bold font-display text-white mb-1">My Submitted Feedback & Issues</h3>
            <p className="text-xs text-[#a19d95] font-mono mb-4">
              Tracked in real time by Organizer Command Center
            </p>

            <div className="space-y-3">
              {submittedTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl bg-[#141517] border border-[#30343a] text-xs font-mono"
                >
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="text-[#0ea5e9] font-semibold">{t.category}</span>
                    <span className="text-[#f59e0b]">★ {t.rating}/5 • {t.time}</span>
                  </div>
                  <p className="text-white">{t.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Exhibitor Appointment & Inquiry */}
      {inquiryExhibitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 sm:p-8 shadow-2xl relative">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold font-display text-white">
                  Message {inquiryExhibitor.name}
                </h3>
                <p className="text-[11px] font-mono text-[#c86142]">
                  {inquiryExhibitor.booth} • Rep: {inquiryExhibitor.rep}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryExhibitor(null)}
                className="p-2 rounded-xl text-[#a19d95] hover:text-white cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitInquiry} className="space-y-3.5 text-xs font-mono">
              <div>
                <label className="block text-[#a19d95] mb-1">Requested Meeting Slot</label>
                <select
                  value={inquiryForm.time}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, time: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3 py-2 text-white focus:border-[#0ea5e9] focus:outline-none"
                >
                  <option value="Today • 04:00 PM - 04:30 PM">Today • 04:00 PM - 04:30 PM</option>
                  <option value="Tomorrow • 01:30 PM - 02:00 PM">Tomorrow • 01:30 PM - 02:00 PM</option>
                  <option value="Day 3 • 10:30 AM - 11:00 AM">Day 3 • 10:30 AM - 11:00 AM</option>
                </select>
              </div>

              <div>
                <label className="block text-[#a19d95] mb-1">Inquiry / Meeting Topic</label>
                <textarea
                  rows={3}
                  required
                  value={inquiryForm.topic}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, topic: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white focus:border-[#0ea5e9] focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#30343a]/70">
                <button
                  type="button"
                  onClick={() => setInquiryExhibitor(null)}
                  className="px-4 py-2 rounded-xl bg-[#222428] text-[#a19d95] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-semibold cursor-pointer flex items-center gap-1.5"
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                  <span>Send Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
