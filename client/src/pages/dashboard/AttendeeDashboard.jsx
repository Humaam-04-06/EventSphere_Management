import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock,
  faLocationDot,
  faDownload,
  faFilePdf,
  faStore,
  faCircleCheck,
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
  faShieldHalved,
  faTriangleExclamation,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import EntityModalCard from '../../components/common/EntityModalCard';
import PortalModal from '../../components/common/PortalModal';
import TokenCountdownBar from '../../components/common/TokenCountdownBar';
import { UserAvatarBadge } from '../../components/common/UserAvatarMenu';
import { buildQrMatrix, downloadPdfDocument } from '../../lib/downloads';
import { bootstrapAuthSession, useAuthSession } from '../../lib/auth';
import { usePageSkeleton } from '../../lib/skeleton';
import { DashboardPageSkeleton } from '../../components/skeletons/PageSkeletons';
import api from '../../lib/api';
import {
  onExhibitorChanged,
  onScheduleChanged,
  onTicketChanged,
  onTurnstileIngress,
} from '../../lib/socket';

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
  const navigate = useNavigate();
  const { user } = useAuthSession();
  const [myExhibitorApp, setMyExhibitorApp] = useState(null);
  const attendeeEmail = user?.email || 'elena.vance@deeptech.io';
  const attendeeName = user?.name || 'Registered Delegate';
  const attendeeCompany = user?.company || 'Independent Delegate';
  const isDemoAttendee = attendeeEmail.toLowerCase() === 'elena.vance@deeptech.io';

  const [activeTab, setActiveTab] = useState('overview');
  const [sessions, setSessions] = useState(isDemoAttendee ? INITIAL_BOOKMARKED_SESSIONS : []);
  const [workshopsCatalog, setWorkshopsCatalog] = useState(OPEN_WORKSHOPS_CATALOG);
  const [directoryExhibitors, setDirectoryExhibitors] = useState(DIRECTORY_EXHIBITORS);
  const [meetings, setMeetings] = useState(isDemoAttendee ? INITIAL_MEETINGS : []);
  const [qrToken, setQrToken] = useState(user?.badgePassId || '0x9E7F4A2B7C1D88E3');
  const qrCells = useMemo(() => buildQrMatrix(qrToken, 7), [qrToken]);
  const [activePassTier, setActivePassTier] = useState(isDemoAttendee ? 'VIP Platinum' : 'Summit Delegate');
  const [primaryRegistration, setPrimaryRegistration] = useState(null);
  const [verifyingPass, setVerifyingPass] = useState(false);
  const [claimingPass, setClaimingPass] = useState(false);
  const [lastGateCheck, setLastGateCheck] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Live notification banner (triggered by reminder or socket)
  const [liveAlert, setLiveAlert] = useState(
    isDemoAttendee
      ? 'REMINDER: Opening Keynote ("Physical Embodiment of Foundation Models") starts in 2h 14m at Grand Arena Stage (Hall A).'
      : `Welcome ${attendeeName}! Browse sessions or search exhibitors below to customize your expo agenda.`
  );

  // Exhibitor discovery & inquiry modal
  const [exhibitorQuery, setExhibitorQuery] = useState('');
  const [exhibitorCategory, setExhibitorCategory] = useState('All');
  const [inquiryExhibitor, setInquiryExhibitor] = useState(null);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    time: 'Tomorrow • 01:30 PM - 02:00 PM',
    topic: '',
  });

  // Feedback & Support state
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackCategory, setFeedbackCategory] = useState('General Experience');
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [submittedTickets, setSubmittedTickets] = useState(
    isDemoAttendee
      ? [
          {
            id: 'fb-01',
            category: 'Keynote Audio Feedback',
            rating: 5,
            message: 'Sub-10ms live captioning screen at Grand Arena Hall A is super crisp.',
            time: 'Today • 10:05 AM',
          },
        ]
      : []
  );

  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);
  const toastTimerRef = useRef(null);
  const submittingActionsRef = useRef(new Set());

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Fetch real Schedules, Exhibitors, Registrations, Meetings & Feedback Tickets on mount & socket sync
  useEffect(() => {
    let mounted = true;
    const loadAttendeePortalData = async () => {
      try {
        const [schedRes, exhRes, regRes, meetRes, tktRes, mineAppRes] = await Promise.all([
          api.schedules.getAll(),
          api.exhibitors.getAll(),
          api.registrations.getAll(),
          api.meetings.getAll(),
          api.tickets.getAll(),
          api.exhibitors.getMine().catch(() => null),
        ]);

        if (!mounted) return;

        if (mineAppRes?.success) {
          setMyExhibitorApp(mineAppRes.data || null);
        }

        if (regRes?.success && Array.isArray(regRes.data) && regRes.data.length > 0) {
          const primaryReg = regRes.data[0];
          setPrimaryRegistration(primaryReg);
          if (primaryReg.passTierName) setActivePassTier(primaryReg.passTierName);
          if (primaryReg.dynamicQrSeed) setQrToken(primaryReg.dynamicQrSeed);
        } else if (user?.badgePassId) {
          setPrimaryRegistration(null);
          setQrToken((prev) => (prev === '0x9E7F4A2B7C1D88E3' ? user.badgePassId : prev));
        }

        if (schedRes?.success && Array.isArray(schedRes.data) && schedRes.data.length > 0) {
          const emailLower = attendeeEmail.toLowerCase();
          const mapped = schedRes.data.map((s) => {
            const muted =
              Array.isArray(s.mutedReminderAttendees) &&
              s.mutedReminderAttendees.some((e) => String(e).toLowerCase() === emailLower);
            return {
              id: s._id || s.id,
              day: s.day,
              time: s.time || `${s.startTime || '09:00 AM'} - ${s.endTime || '10:00 AM'}`,
              stage: s.stage,
              title: s.title,
              speaker:
                typeof s.speaker === 'object'
                  ? `${s.speaker.name}${s.speaker.company ? ` (${s.speaker.company})` : ''}`
                  : s.speaker,
              track: s.track,
              startsIn: s.day.includes('Day 1') ? 'Today' : s.day.includes('Day 2') ? 'Tomorrow' : 'Day 3',
              reminder: !muted,
              registeredAttendees: s.registeredAttendees || [],
            };
          });
          const mine = mapped.filter((s) =>
            s.registeredAttendees.some((e) => String(e).toLowerCase() === emailLower)
          );
          const remaining = mapped.filter(
            (s) => !s.registeredAttendees.some((e) => String(e).toLowerCase() === emailLower)
          );
          const nextArmed = (mine.length > 0 ? mine : isDemoAttendee ? mapped.slice(0, 3) : []).find(
            (s) => s.reminder
          );
          if (nextArmed) {
            setLiveAlert((prev) =>
              !prev || prev.startsWith('Welcome ') || prev.includes('starts in 2h 14m')
                ? `REMINDER ARMED: "${nextArmed.title}" (${nextArmed.day} • ${nextArmed.time}) at ${nextArmed.stage}.`
                : prev
            );
          } else {
            setLiveAlert((prev) =>
              prev && prev.includes('starts in 2h 14m')
                ? `Welcome ${attendeeName}! Browse sessions or search exhibitors below to customize your expo agenda.`
                : prev
            );
          }
          if (mine.length > 0) {
            setSessions(mine);
            setWorkshopsCatalog(remaining);
          } else if (isDemoAttendee) {
            setSessions(mapped.slice(0, 3));
            setWorkshopsCatalog(mapped.slice(3));
          } else {
            setSessions([]);
            setWorkshopsCatalog(mapped);
          }
        }

        if (exhRes?.success && Array.isArray(exhRes.data) && exhRes.data.length > 0) {
          setDirectoryExhibitors(
            exhRes.data
              .filter((ex) => ex.status !== 'rejected')
              .map((ex) => ({
                id: ex._id || ex.id,
                name: ex.company || ex.name,
                category: ex.category,
                booth: ex.booth,
                products: ex.products || [],
                rep: (ex.contact || 'Exhibitor Lead').split(' (')[0],
              }))
          );
        }

        if (meetRes?.success && Array.isArray(meetRes.data)) {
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

        if (tktRes?.success && Array.isArray(tktRes.data)) {
          const feedbackRows = tktRes.data.map((t) => ({
            id: t._id || t.id,
            category: t.category || 'Support Ticket',
            rating: t.rating || null,
            message: t.subject,
            reply: t.reply || '',
            status: t.status || 'open',
            time: t.time || 'Recent',
          }));
          setSubmittedTickets(feedbackRows);
        }
      } catch {
      } finally {
        if (mounted) setDataLoaded(true);
      }
    };

    loadAttendeePortalData();

    const unsubIngress = onTurnstileIngress((data) => {
      if (data?.gate === 'EMERGENCY_BROADCAST') {
        setLiveAlert(
          data.message
            ? `LIVE ORGANIZER ALERT: ${data.message}`
            : 'LIVE ORGANIZER ALERT: Keynote Hall A VIP FastTrack doors now open.'
        );
      }
    });
    const unsubSchedule = onScheduleChanged(() => loadAttendeePortalData());
    const unsubExhibitor = onExhibitorChanged(() => loadAttendeePortalData());
    const unsubTicket = onTicketChanged(() => loadAttendeePortalData());

    return () => {
      mounted = false;
      unsubIngress();
      unsubSchedule();
      unsubExhibitor();
      unsubTicket();
    };
  }, [attendeeEmail, attendeeName, isDemoAttendee]);

  const handleRotateToken = useCallback(() => {
    setQrToken(
      '0x' +
        Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase() +
        Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase()
    );
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  };

  const showSection = (sectionId) => activeTab === 'overview' || activeTab === sectionId;

  const handleToggleReminder = async (id) => {
    const lockKey = `rem_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    const target = sessions.find((s) => s.id === id);
    const enabling = target ? !target.reminder : true;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, reminder: enabling } : s))
    );

    try {
      const res = await api.schedules.setReminder(id, enabling);
      if (res && res.success === false) {
        setSessions((prev) =>
          prev.map((s) => (s.id === id ? { ...s, reminder: !enabling } : s))
        );
        showToast(res.message || 'Unable to update session reminder.');
        return;
      }

      if (enabling && typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'default') {
          await Notification.requestPermission().catch(() => {});
        }
        if (Notification.permission === 'granted' && target) {
          new Notification('EventSphere Session Reminder Active', {
            body: `${target.title} (${target.day} • ${target.time})`,
          });
        }
      }
      showToast(
        enabling
          ? 'Push reminder armed and saved to your account.'
          : 'Session reminder muted and saved.'
      );
    } catch {
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, reminder: !enabling } : s))
      );
      showToast('Unable to reach server to save reminder preference.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleRegisterSession = async (workshop) => {
    if (sessions.some((s) => s.id === workshop.id)) {
      showToast('Already registered in your personal agenda.');
      return;
    }
    const lockKey = `reg_${workshop.id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    try {
      const res = await api.schedules.registerAttendee(workshop.id, attendeeEmail);
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to register for this session.');
        return;
      }
      setSessions((prev) => [{ ...workshop, reminder: true }, ...prev]);
      setWorkshopsCatalog((prev) => prev.filter((s) => s.id !== workshop.id));
      setLiveAlert(`REGISTERED: "${workshop.title}" added with reminder enabled (${workshop.stage}).`);
      showToast(`Registered & bookmarked "${workshop.title}"!`);
    } catch {
      showToast('Unable to reach server to register for session.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleRemoveSession = async (id) => {
    const lockKey = `unreg_${id}`;
    if (submittingActionsRef.current.has(lockKey)) return;
    submittingActionsRef.current.add(lockKey);

    const target = sessions.find((s) => s.id === id);
    try {
      const res = await api.schedules.unregisterAttendee(id);
      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to remove session registration.');
        return;
      }
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (target) {
        setWorkshopsCatalog((prev) => (prev.some((w) => w.id === id) ? prev : [target, ...prev]));
      }
      showToast('Session removed from personal agenda & database.');
    } catch {
      showToast('Unable to reach server to unregister from session.');
    } finally {
      submittingActionsRef.current.delete(lockKey);
    }
  };

  const handleVerifyGatePass = async () => {
    if (verifyingPass || submittingActionsRef.current.has('verify_pass')) return;
    submittingActionsRef.current.add('verify_pass');
    setVerifyingPass(true);
    try {
      const targetGate = /vip|platinum|executive/i.test(activePassTier)
        ? 'Gate-02 (VIP FastTrack)'
        : 'Gate-04 (North Entrance)';
      const res = await api.registrations.verifyTurnstile({
        passId: qrToken,
        gate: targetGate,
      });
      if (!res || res.success === false || !res.data) {
        showToast(res?.message || 'Unable to verify digital pass at turnstile.');
        return;
      }
      setLastGateCheck({
        gate: res.data.gate || targetGate,
        latency: res.data.latency || '12ms',
        clearance: res.data.clearance || 'Authorized',
      });
      showToast(res.message || `Pass authorized at ${targetGate}.`);
    } catch {
      showToast('Unable to reach turnstile verification service.');
    } finally {
      setVerifyingPass(false);
      submittingActionsRef.current.delete('verify_pass');
    }
  };

  const handleClaimPass = async () => {
    if (primaryRegistration || claimingPass || submittingActionsRef.current.has('claim_pass')) return;
    submittingActionsRef.current.add('claim_pass');
    setClaimingPass(true);
    try {
      const res = await api.registrations.register({
        expoId: 'expo-robotics-2026',
        passType: 'general',
        fullName: attendeeName,
        organization: attendeeCompany,
      });
      if (!res || res.success === false || !res.data) {
        showToast(res?.message || 'Unable to issue official digital pass.');
        return;
      }
      setPrimaryRegistration(res.data);
      if (res.data.passTierName) setActivePassTier(res.data.passTierName);
      if (res.data.dynamicQrSeed) setQrToken(res.data.dynamicQrSeed);
      showToast('Official expo digital pass issued and cryptographically signed!');
    } catch {
      showToast('Unable to reach registration service.');
    } finally {
      setClaimingPass(false);
      submittingActionsRef.current.delete('claim_pass');
    }
  };

  const handleDownloadFile = (fileName, titleOrConfig, lines = []) => {
    const config =
      titleOrConfig && typeof titleOrConfig === 'object'
        ? titleOrConfig
        : { title: titleOrConfig || 'EventSphere Delegate Document', lines };

    downloadPdfDocument({
      filename: fileName,
      title: config.title || 'EventSphere Delegate Document',
      subtitle:
        config.subtitle || `${attendeeName} (${activePassTier} | ${qrToken})`,
      category: config.category || 'DELEGATE CREDENTIAL',
      qrToken: config.qrToken !== undefined ? config.qrToken : qrToken,
      stats: config.stats || [],
      charts: config.charts || [],
      tables: config.tables || [],
      lines: [
        `Pass Holder: ${attendeeName}`,
        `Organization: ${attendeeCompany}`,
        `Email: ${attendeeEmail}`,
        `Pass Tier: ${activePassTier}`,
        `Dynamic Token / Pass ID: ${qrToken}`,
        `NFC Credential: ${primaryRegistration?.nfcTagId || user?.badgePassId || 'Pending Issuance'}`,
        '',
        ...(config.lines || []),
      ],
    });
    showToast(`Downloaded themed PDF "${fileName}".`);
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
    if (!inquiryExhibitor || inquirySubmitting) return;
    if (!inquiryForm.topic.trim()) {
      showToast('Please enter a meeting topic before sending your request.');
      return;
    }
    if (submittingActionsRef.current.has('inquiry')) return;
    submittingActionsRef.current.add('inquiry');
    setInquirySubmitting(true);

    try {
      const res = await api.meetings.create({
        exhibitorName: inquiryExhibitor.name,
        booth: inquiryExhibitor.booth,
        attendeeName,
        company: attendeeCompany,
        email: attendeeEmail,
        host: inquiryExhibitor.rep,
        time: inquiryForm.time,
        topic: inquiryForm.topic.trim(),
        type: 'inquiry',
        status: 'requested',
      });
      if (!res || res.success === false || !res.data) {
        showToast(res?.message || 'Unable to submit meeting request.');
        return;
      }

      const newMeeting = {
        id: res.data._id || res.data.id || `meet-${Date.now()}`,
        company: inquiryExhibitor.name,
        booth: inquiryExhibitor.booth,
        time: inquiryForm.time,
        host: inquiryExhibitor.rep,
        topic: inquiryForm.topic.trim(),
        status: res.data.status || 'requested',
      };
      setMeetings((prev) => [newMeeting, ...prev]);
      showToast(`Appointment & message sent to ${inquiryExhibitor.name}!`);
      setInquiryExhibitor(null);
    } catch {
      showToast('Unable to reach server to submit inquiry.');
    } finally {
      setInquirySubmitting(false);
      submittingActionsRef.current.delete('inquiry');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (feedbackSubmitting) return;
    if (!feedbackNotes.trim()) {
      showToast('Please enter a feedback message before submitting.');
      return;
    }
    if (submittingActionsRef.current.has('feedback')) return;
    submittingActionsRef.current.add('feedback');
    setFeedbackSubmitting(true);

    try {
      const res = await api.tickets.create({
        sender: `${attendeeName} (${attendeeEmail})`,
        target: 'Organizer Command',
        category: feedbackCategory,
        rating: feedbackRating,
        subject: feedbackNotes.trim(),
        status: 'open',
      });
      if (!res || res.success === false || !res.data) {
        showToast(res?.message || 'Unable to submit feedback ticket.');
        return;
      }
      const newFeedback = {
        id: res.data._id || res.data.id || `fb-${Date.now()}`,
        category: res.data.category || feedbackCategory,
        rating: res.data.rating || feedbackRating,
        message: res.data.subject || feedbackNotes.trim(),
        reply: res.data.reply || '',
        status: res.data.status || 'open',
        time: res.data.time || 'Just Now',
      };
      setSubmittedTickets((prev) => [newFeedback, ...prev]);
      setFeedbackNotes('');
      showToast('Feedback / issue ticket persisted to Operations Desk!');
    } catch {
      showToast('Unable to reach server to submit feedback.');
    } finally {
      setFeedbackSubmitting(false);
      submittingActionsRef.current.delete('feedback');
    }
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

  if (showSkeleton) {
    return <DashboardPageSkeleton activeRole="attendee" cardRows={3} />;
  }

  return (
    <DashboardLayout activeRole="attendee">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-sage text-ink-primary text-xs font-mono shadow-2xl backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-bronze-ink w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Real-time Notification & Reminder Banner */}
      {liveAlert && (
        <div className="mb-6 px-4 py-3 rounded-2xl bg-sage/10 border border-sage/35 flex items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2.5 text-ink-primary">
            <FontAwesomeIcon icon={faBell} className="text-bronze-ink animate-pulse shrink-0" />
            <span>{liveAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setLiveAlert('')}
            className="text-ink-secondary hover:text-ink-primary cursor-pointer shrink-0"
            title="Dismiss notification"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      )}

      {/* Exhibitor Onboarding Application Status Banner */}
      {myExhibitorApp && (
        <div
          className={`mb-6 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-sans ${
            myExhibitorApp.status === 'rejected'
              ? 'bg-status-danger/10 border-status-danger/40'
              : myExhibitorApp.status === 'approved'
              ? 'bg-status-available/10 border-status-available/40'
              : 'bg-sidebar border-subtle'
          }`}
        >
          <div className="flex items-start gap-3">
            <FontAwesomeIcon
              icon={
                myExhibitorApp.status === 'rejected'
                  ? faTriangleExclamation
                  : myExhibitorApp.status === 'approved'
                  ? faCircleCheck
                  : faClock
              }
              className={`w-4 h-4 mt-0.5 shrink-0 ${
                myExhibitorApp.status === 'rejected'
                  ? 'text-coral-ink'
                  : myExhibitorApp.status === 'approved'
                  ? 'text-brand-deep'
                  : 'text-bronze-ink'
              }`}
            />
            <div>
              <p className="font-bold text-ink-primary">
                {myExhibitorApp.status === 'approved'
                  ? `Exhibitor Request Approved (${myExhibitorApp.company})`
                  : myExhibitorApp.status === 'rejected'
                  ? `Exhibitor Application Declined (${myExhibitorApp.company})`
                  : `Exhibitor Application Pending Review (${myExhibitorApp.company})`}
              </p>
              <p className="text-ink-secondary mt-0.5 leading-relaxed">
                {myExhibitorApp.status === 'rejected'
                  ? `Reason: ${myExhibitorApp.rejectionReason || 'Please check details and resubmit.'}`
                  : myExhibitorApp.status === 'approved'
                  ? 'Your account has been upgraded to Exhibitor access. Open the Exhibitor Portal to manage your booth & leads.'
                  : `${myExhibitorApp.hall} • ${myExhibitorApp.tier} — Waiting on organizer approval.`}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {myExhibitorApp.status === 'approved' ? (
              <button
                type="button"
                onClick={async () => {
                  await bootstrapAuthSession({ force: true }).catch(() => {});
                  navigate('/dashboard/exhibitor');
                }}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open Exhibitor Portal</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </button>
            ) : (
              <Link
                to="/become-exhibitor"
                className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-ink-primary font-semibold inline-flex items-center gap-1.5"
              >
                <span>{myExhibitorApp.status === 'rejected' ? 'Revise & Resubmit' : 'View Application'}</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 text-brand-deep" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Workspace Sub-Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-sans font-medium whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-sage border-sage text-on-sage font-semibold shadow-md shadow-sage/25'
                : 'bg-sidebar border-subtle text-ink-secondary hover:text-ink-primary'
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
          <div className="lg:col-span-1 rounded-3xl bg-sidebar border border-subtle p-6 shadow-md relative overflow-hidden flex flex-col justify-between">

            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase font-sans font-semibold tracking-wider text-ink-secondary">
                  Digital Pass
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-brand/20 border border-brand/40 text-brand-deep text-[11px] font-sans font-bold uppercase tracking-wide">
                  {activePassTier}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <UserAvatarBadge user={user} size="lg" />
                <div className="min-w-0">
                  <h2 className="text-xl font-bold font-display text-ink-primary truncate">{attendeeName}</h2>
                  <p className="text-xs font-sans text-ink-secondary mt-0.5 truncate">
                    {attendeeCompany} • {attendeeEmail}
                  </p>
                </div>
              </div>
            </div>

            {/* Rotating TOTP QR Code Container */}
            <div className="my-6 flex flex-col items-center">
              <div className="relative p-3.5 rounded-2xl bg-white border-2 border-brand shadow-xl">
                <div className="w-36 h-36 grid grid-cols-7 grid-rows-7 gap-1 p-2 bg-[#1b1e15] rounded-xl select-none">
                  {qrCells.map((isLit, i) => (
                    <div
                      key={i}
                      className={`rounded-[2px] transition-colors duration-300 ${
                        isLit ? 'bg-white' : 'bg-[#343a26]'
                      }`}
                    />
                  ))}
                </div>
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-status-available border-2 border-app animate-ping" />
              </div>

              <div className="w-48 mt-4">
                <TokenCountdownBar initialSeconds={30} onRotate={handleRotateToken} />
                <span className="block text-[10px] font-mono text-center text-ink-muted mt-1.5 truncate">
                  {qrToken}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-subtle/60">
              <div className="flex items-center justify-between text-[11px] font-sans">
                <span className="text-ink-muted truncate max-w-[55%]">
                  {primaryRegistration?.nfcTagId || `Badge #${user?.badgePassId || 'UNISSUED'}`}
                </span>
                {lastGateCheck ? (
                  <span className="text-brand-deep font-mono font-semibold truncate">
                    ✓ {lastGateCheck.latency}
                  </span>
                ) : (
                  <span className="text-ink-secondary font-mono">
                    {primaryRegistration ? 'Pass Active' : 'Preview Pass'}
                  </span>
                )}
              </div>

              {lastGateCheck && (
                <div className="px-2.5 py-1.5 rounded-xl bg-status-available/15 border border-status-available/30 text-[11px] font-sans text-brand-deep flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faCircleCheck} className="w-3 h-3 shrink-0" />
                  <span className="truncate">Verified at {lastGateCheck.gate}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 font-sans">
                <button
                  type="button"
                  disabled={verifyingPass}
                  onClick={handleVerifyGatePass}
                  className="px-2.5 py-2 rounded-xl bg-app hover:bg-surface border border-subtle text-[11px] font-semibold text-ink-primary flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <FontAwesomeIcon icon={faShieldHalved} className="w-3 h-3 text-brand-deep" />
                  <span>{verifyingPass ? 'Verifying...' : 'Verify Gate'}</span>
                </button>

                {primaryRegistration ? (
                  <Link
                    to="/passports"
                    className="px-2.5 py-2 rounded-xl bg-brand/15 hover:bg-brand/25 border border-brand/40 text-[11px] font-semibold text-brand-deep flex items-center justify-center transition-colors"
                  >
                    Pass Details →
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={claimingPass}
                    onClick={handleClaimPass}
                    className="px-2.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[11px] font-semibold text-on-brand flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <FontAwesomeIcon icon={faBolt} className="w-3 h-3" />
                    <span>{claimingPass ? 'Issuing...' : 'Claim Pass'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right 2 Columns: Summit Telemetry, Materials & Exhibitor Meetings */}
          <div className="lg:col-span-2 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-sidebar border border-subtle">
                <span className="text-xs font-sans font-medium text-ink-secondary block mb-1">Access Level</span>
                <span className="text-lg font-bold font-display text-ink-primary block">
                  {/vip|platinum|executive/i.test(activePassTier) ? 'All Halls & VIP' : 'Main Expo & Stages'}
                </span>
                <span className="text-xs font-sans text-brand-deep">
                  {/vip|platinum|executive/i.test(activePassTier) ? 'Priority Seating' : activePassTier}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-sidebar border border-subtle">
                <span className="text-xs font-sans font-medium text-ink-secondary block mb-1">Saved Agenda</span>
                <span className="text-lg font-bold font-mono text-ink-primary block">{sessions.length} Sessions</span>
                <span className="text-xs font-sans text-bronze-ink">
                  <span className="font-mono">{sessions.filter((s) => s.reminder).length}</span> reminders
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-sidebar border border-subtle">
                <span className="text-xs font-sans font-medium text-ink-secondary block mb-1">B2B Meetings</span>
                <span className="text-lg font-bold font-mono text-ink-primary block">{meetings.length} Scheduled</span>
                <span className="text-xs font-sans text-brand-deep">1-on-1 booths</span>
              </div>
            </div>

            {/* Keynote Resources & Downloads Box */}
            <div className="rounded-2xl bg-sidebar border border-subtle p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold font-display text-ink-primary">Materials & Map</h3>
                <Link to="/floor-plan" className="text-xs font-sans font-medium text-bronze-ink hover:underline flex items-center gap-1">
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3" />
                  <span>Open Floor Plan</span>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    const allSessions = [...sessions, ...workshopsCatalog];
                    const trackCounts = allSessions.reduce((acc, s) => {
                      const key = s.track || 'General Track';
                      acc[key] = (acc[key] || 0) + 1;
                      return acc;
                    }, {});
                    handleDownloadFile('Official-Keynote-Deck-2026.pdf', {
                      title: 'World Robotics 2026 - Keynote Abstracts & Agenda',
                      category: 'KEYNOTE & AGENDA',
                      stats: [
                        { label: 'Pass Holder', value: attendeeName, sub: activePassTier, accent: 'lime' },
                        { label: 'Saved Agenda', value: String(sessions.length), sub: 'Bookmarked Sessions', accent: 'sage' },
                        { label: 'Workshops', value: String(workshopsCatalog.length), sub: 'Technical Tracks', accent: 'amber' },
                        { label: 'Badge Pass ID', value: primaryRegistration?.nfcTagId || user?.badgePassId || 'PASS-8492', sub: 'NFC Verified', accent: 'lime' },
                      ],
                      charts: [
                        {
                          title: 'Program Sessions by Technical Track',
                          subtitle: 'Distribution across saved delegate sessions and expo workshops',
                          type: 'bar',
                          items: Object.entries(trackCounts).map(([track, count], idx) => ({
                            label: track,
                            value: count,
                            displayValue: `${count} session${count === 1 ? '' : 's'}`,
                            color: ['#d2ff00', '#b2c73a', '#ff6b00', '#ff8a33'][idx % 4],
                          })),
                        },
                      ],
                      tables: [
                        {
                          title: 'Summit Sessions & Keynote Schedule',
                          headers: ['Day', 'Time', 'Session Title', 'Speaker', 'Stage'],
                          colFractions: [0.12, 0.16, 0.34, 0.2, 0.18],
                          rows: allSessions.slice(0, 12).map((s) => [
                            s.day || 'Day 1',
                            s.time || '09:00 AM',
                            s.title || 'Keynote Session',
                            s.speaker || 'Summit Panel',
                            s.stage || s.location || 'Main Stage',
                          ]),
                        },
                      ],
                    });
                  }}
                  className="p-3 rounded-xl bg-app hover:bg-surface border border-subtle text-left transition-colors cursor-pointer group"
                >
                  <FontAwesomeIcon icon={faFilePdf} className="text-brand-deep mb-1.5 block" />
                  <span className="text-xs font-semibold text-ink-primary block group-hover:text-brand-deep transition-colors truncate">
                    Keynote Slides
                  </span>
                  <span className="text-[11px] text-ink-secondary">PDF Abstracts</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const catCounts = directoryExhibitors.reduce((acc, ex) => {
                      const key = ex.category || 'Robotics';
                      acc[key] = (acc[key] || 0) + 1;
                      return acc;
                    }, {});
                    const clearanceLabel = /vip|platinum|executive/i.test(activePassTier)
                      ? 'All Halls & VIP Suites'
                      : 'Main Expo Concourse';
                    handleDownloadFile('Moscone-North-Concourse-Map.pdf', {
                      title: 'Moscone North Concourse - Venue Wayfinding & Exhibitor Index',
                      category: 'VENUE WAYFINDING',
                      stats: [
                        { label: 'Clearance Zone', value: clearanceLabel, sub: activePassTier, accent: 'lime' },
                        { label: 'Exhibitors', value: String(directoryExhibitors.length), sub: 'Verified Booths', accent: 'sage' },
                        { label: 'B2B Briefings', value: String(meetings.length), sub: 'Scheduled Meetings', accent: 'amber' },
                        { label: 'Check-In Gate', value: lastGateCheck?.gate || 'North Concourse', sub: lastGateCheck?.latency || 'Turnstile Ready', accent: 'lime' },
                      ],
                      charts: [
                        {
                          title: 'Exhibitor Footprint by Sector',
                          subtitle: 'Active hardware and software pavilions mapped on floor',
                          type: 'bar',
                          items: Object.entries(catCounts).map(([cat, count], idx) => ({
                            label: cat,
                            value: count,
                            displayValue: `${count} booth${count === 1 ? '' : 's'}`,
                            color: ['#d2ff00', '#b2c73a', '#ff6b00', '#ff8a33'][idx % 4],
                          })),
                        },
                      ],
                      tables: [
                        {
                          title: 'Exhibitor Booth Directory',
                          headers: ['Exhibitor', 'Booth', 'Sector', 'Partner Tier'],
                          colFractions: [0.3, 0.22, 0.3, 0.18],
                          rows: directoryExhibitors.slice(0, 14).map((ex) => [
                            ex.name,
                            ex.booth || 'Hall A',
                            ex.category || 'Robotics',
                            ex.tier || 'Exhibitor',
                          ]),
                        },
                      ],
                    });
                  }}
                  className="p-3 rounded-xl bg-app hover:bg-surface border border-subtle text-left transition-colors cursor-pointer group"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-bronze-ink mb-1.5 block" />
                  <span className="text-xs font-semibold text-ink-primary block group-hover:text-bronze-ink transition-colors truncate">
                    Venue Map
                  </span>
                  <span className="text-[11px] text-ink-secondary">PDF Wayfinding</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const zones = primaryRegistration?.clearanceZones?.length
                      ? primaryRegistration.clearanceZones
                      : ['Main Expo Concourse', 'Keynote Auditorium', 'Networking Lounge'];
                    handleDownloadFile('EventSphere-Delegate-Confirmation.pdf', {
                      title: 'Official EventSphere Delegate Pass Receipt',
                      category: 'OFFICIAL PASS RECEIPT',
                      stats: [
                        { label: 'Pass Tier', value: activePassTier, sub: primaryRegistration?.expoId || 'expo-robotics-2026', accent: 'lime' },
                        { label: 'Credential Status', value: primaryRegistration ? 'ACTIVE' : 'ISSUED', sub: 'HMAC Revolving QR', accent: 'sage' },
                        { label: 'Agenda Count', value: `${sessions.length} Sessions`, sub: `${meetings.length} B2B Meetings`, accent: 'amber' },
                        { label: 'Gate Check', value: lastGateCheck?.latency || '14ms SLA', sub: lastGateCheck?.gate || 'Concourse Ready', accent: 'lime' },
                      ],
                      tables: [
                        {
                          title: 'Authorized Access & Clearance Matrix',
                          headers: ['Clearance Zone / Perk', 'Verification Method', 'Access Status'],
                          colFractions: [0.48, 0.32, 0.2],
                          rows: zones.map((zone) => [zone, 'NFC DESFire + 30s QR', 'Verified']),
                        },
                      ],
                      lines: [
                        `Expo Reference: ${primaryRegistration?.expoId || 'expo-robotics-2026'}`,
                        `Last Gate Verification: ${
                          lastGateCheck
                            ? `${lastGateCheck.gate} (${lastGateCheck.latency})`
                            : 'Ready at Concourse Turnstiles'
                        }`,
                      ],
                    });
                  }}
                  className="p-3 rounded-xl bg-app hover:bg-surface border border-subtle text-left transition-colors cursor-pointer group"
                >
                  <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep mb-1.5 block" />
                  <span className="text-xs font-semibold text-ink-primary block group-hover:text-brand-deep transition-colors truncate">
                    Pass Receipt
                  </span>
                  <span className="text-[11px] font-mono text-ink-secondary">
                    #{user?.badgePassId || primaryRegistration?.nfcTagId || 'PASS-8492'}
                  </span>
                </button>
              </div>
            </div>

            {/* Confirmed & Requested B2B Exhibitor Appointments Card */}
            <div className="rounded-2xl bg-sidebar border border-subtle p-5">
              <h3 className="text-sm font-bold font-display text-ink-primary mb-3">
                Exhibitor Appointments
              </h3>
              {meetings.length === 0 ? (
                <div className="p-4 rounded-xl bg-app border border-subtle/80 text-xs font-sans text-ink-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>No B2B exhibitor meetings scheduled yet.</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('exhibitors')}
                    className="text-brand-deep font-semibold hover:underline cursor-pointer text-left"
                  >
                    Browse Exhibitors →
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto no-scrollbar font-sans">
                  {meetings.map((m) => (
                  <EntityModalCard
                    key={m.id}
                    title={m.company}
                    indicatorClassName={m.status === 'requested' ? 'bg-brand' : 'bg-status-available'}
                    cardClassName="p-3"
                    renderContent={() => (
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h3 className="text-lg font-bold font-display text-ink-primary">{m.company}</h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-sans font-semibold capitalize ${
                              m.status === 'requested'
                                ? 'bg-camel/15 text-coral-ink'
                                : 'bg-status-available/15 text-brand-deep'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <div className="space-y-2 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary">
                          <div className="flex justify-between">
                            <span>Booth</span>
                            <span className="font-mono font-semibold text-brand-deep">{m.booth}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Slot</span>
                            <span className="font-mono text-ink-primary">{m.time}</span>
                          </div>
                          <div className="pt-2 border-t border-subtle/60">
                            <span className="block text-[11px] text-ink-muted mb-1">Topic</span>
                            <p className="text-ink-primary">{m.topic}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  />
                ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Bookmarked Schedule & Open Workshop Registration */}
      {showSection('schedule') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Personalized Bookmarked Sessions with Reminder Toggle */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Saved Sessions
                </h2>
                <p className="text-xs text-ink-secondary font-sans mt-0.5">
                  Click any session for details and reminders
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-sage/15 border border-sage/30 text-xs font-mono text-bronze-ink">
                {sessions.length} Saved
              </span>
            </div>

            {sessions.length === 0 ? (
              <div className="text-center py-8 text-ink-secondary font-sans text-sm">
                No saved sessions yet. Register from the list on the right!
              </div>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((sess) => (
                  <EntityModalCard
                    key={sess.id}
                    title={sess.title}
                    indicatorClassName={sess.reminder ? 'bg-status-available' : 'bg-bronze-ink'}
                    renderContent={() => (
                      <div>
                        <div className="flex items-center gap-2 mb-3 text-xs font-sans">
                          <span className="px-2.5 py-0.5 rounded bg-brand/20 text-brand-deep font-semibold">
                            {sess.track}
                          </span>
                          <span className="text-ink-secondary">{sess.day}</span>
                          <span className="ml-auto font-mono text-brand-deep font-semibold">{sess.startsIn}</span>
                        </div>
                        <h3 className="text-lg font-bold font-display text-ink-primary mb-4">{sess.title}</h3>
                        <div className="space-y-2 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary">
                          <div className="flex items-center gap-2">
                            <FontAwesomeIcon icon={faClock} className="text-bronze-ink" />
                            <span className="font-mono text-ink-primary">{sess.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FontAwesomeIcon icon={faLocationDot} className="text-brand-deep" />
                            <span className="text-ink-primary">{sess.stage}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    renderFooter={(close) => (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleReminder(sess.id)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
                            sess.reminder
                              ? 'bg-sage/20 border-sage text-bronze-ink font-semibold'
                              : 'bg-surface border-subtle text-ink-secondary'
                          }`}
                        >
                          <FontAwesomeIcon icon={faBell} />
                          <span>{sess.reminder ? 'Reminder ON' : 'Mute'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            handleRemoveSession(sess.id);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-surface hover:bg-status-danger/20 text-ink-secondary hover:text-coral-ink border border-subtle transition-colors cursor-pointer text-xs font-sans flex items-center gap-1.5"
                        >
                          <FontAwesomeIcon icon={faTrashCan} />
                          <span>Remove</span>
                        </button>
                        <button
                          type="button"
                          onClick={close}
                          className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold cursor-pointer"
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

          {/* Open Workshops & Sessions Registration Catalog */}
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Open Workshops
                </h2>
                <p className="text-xs text-ink-secondary font-sans mt-0.5">
                  Click any workshop to view details or save a seat
                </p>
              </div>
              <Link to="/schedule" className="text-xs font-sans font-medium text-brand-deep hover:underline">
                Full Schedule →
              </Link>
            </div>

            {workshopsCatalog.length === 0 ? (
              <div className="text-center py-8 text-ink-secondary font-sans text-sm">
                All listed workshops and keynotes are already saved to your agenda.
              </div>
            ) : (
              <div className="space-y-2.5">
                {workshopsCatalog.map((workshop) => {
                const isRegistered = sessions.some((s) => s.id === workshop.id);
                return (
                  <EntityModalCard
                    key={workshop.id}
                    title={workshop.title}
                    indicatorClassName={isRegistered ? 'bg-status-available' : 'bg-brand'}
                    renderContent={() => (
                      <div>
                        <div className="flex items-center justify-between text-xs font-sans mb-2">
                          <span className="text-bronze-ink font-semibold">{workshop.track}</span>
                          <span className="font-mono text-ink-secondary">
                            {workshop.day} • {workshop.time}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold font-display text-ink-primary mb-4">{workshop.title}</h3>
                        <div className="space-y-2 p-4 rounded-2xl bg-app border border-subtle text-xs font-sans text-ink-secondary">
                          <div className="flex justify-between">
                            <span>Speaker</span>
                            <span className="text-ink-primary font-medium">{workshop.speaker}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Stage</span>
                            <span className="text-ink-primary">{workshop.stage}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    renderFooter={(close) => (
                      <>
                        <button
                          type="button"
                          disabled={isRegistered}
                          onClick={() => {
                            handleRegisterSession(workshop);
                            close();
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-sans font-semibold transition-all flex items-center gap-1.5 ${
                            isRegistered
                              ? 'bg-status-available/15 text-brand-deep border border-status-available/30 cursor-default'
                              : 'bg-brand hover:bg-brand-hover text-on-brand cursor-pointer'
                          }`}
                        >
                          <FontAwesomeIcon icon={isRegistered ? faCircleCheck : faPlus} />
                          <span>{isRegistered ? 'Saved' : 'Save Seat'}</span>
                        </button>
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
                );
              })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Exhibitor Discovery, Floor Locator & Inquiry Modal Trigger */}
      {showSection('exhibitors') && (
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 mb-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary flex items-center gap-2">
                <FontAwesomeIcon icon={faStore} className="text-brand-deep" />
                <span>Find Exhibitors</span>
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Select an exhibitor to inspect booth specs or book a meeting.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-sans">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary text-xs"
                />
                <input
                  type="text"
                  placeholder="Search company or product..."
                  value={exhibitorQuery}
                  onChange={(e) => setExhibitorQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-app border border-subtle text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-sage"
                />
              </div>

              <select
                value={exhibitorCategory}
                onChange={(e) => setExhibitorCategory(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-app border border-subtle text-xs text-ink-primary focus:outline-none focus:border-sage"
              >
                {exhibitorCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredExhibitors.length === 0 ? (
            <div className="rounded-2xl bg-app border border-subtle p-8 text-center font-sans">
              <p className="text-sm text-ink-secondary mb-3">
                No exhibitors match &ldquo;{exhibitorQuery || exhibitorCategory}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setExhibitorQuery('');
                  setExhibitorCategory('All');
                }}
                className="px-4 py-1.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-semibold text-ink-primary cursor-pointer"
              >
                Reset Exhibitor Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredExhibitors.map((ex) => (
              <EntityModalCard
                key={ex.id}
                title={ex.name}
                renderContent={() => (
                  <div>
                    <div className="flex items-center justify-between text-xs font-sans mb-2">
                      <span className="text-brand-deep font-semibold">{ex.category}</span>
                      <Link
                        to={`/floor-plan?hall=${encodeURIComponent(
                          /hall\s*b|B-\d+/i.test(ex.booth || '')
                            ? 'Hall B (Autonomous Mobility)'
                            : /hall\s*c|C-\d+/i.test(ex.booth || '')
                            ? 'Hall C (Edge AI)'
                            : 'Hall A (Robotics)'
                        )}`}
                        className="font-mono text-bronze-ink hover:underline"
                      >
                        {ex.booth} →
                      </Link>
                    </div>
                    <h3 className="text-xl font-bold font-display text-ink-primary mb-1">{ex.name}</h3>
                    <p className="text-xs font-sans text-ink-secondary mb-4">Representative: {ex.rep}</p>
                    <div className="p-4 rounded-2xl bg-app border border-subtle">
                      <span className="text-[11px] font-sans uppercase tracking-wider text-ink-secondary block mb-2">
                        Showcased Products
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {ex.products.map((prod, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-surface border border-subtle text-xs font-sans text-ink-primary"
                          >
                            {prod}
                          </span>
                        ))}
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
                        handleOpenInquiry(ex);
                      }}
                      className="px-4 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage text-xs font-sans font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <FontAwesomeIcon icon={faHandshake} />
                      <span>Book Meeting</span>
                    </button>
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
      )}

      {/* 4. Feedback & Support Mechanism */}
      {showSection('feedback') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <h2 className="text-lg font-bold font-display text-ink-primary flex items-center gap-2 mb-1">
              <FontAwesomeIcon icon={faCommentDots} className="text-bronze-ink" />
              <span>Summit Feedback</span>
            </h2>
            <p className="text-xs text-ink-secondary font-sans mb-4">
              Rate sessions or report venue issues to organizers.
            </p>

            <form onSubmit={handleFeedbackSubmit} className="space-y-3.5 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary mb-1">Category</label>
                  <select
                    value={feedbackCategory}
                    onChange={(e) => setFeedbackCategory(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-sage focus:outline-none"
                  >
                    <option value="General Experience">General Summit Experience</option>
                    <option value="Session & Speaker Review">Session & Speaker Review</option>
                    <option value="Turnstile / Badge Support">Turnstile / Badge Support</option>
                    <option value="Venue Logistics Issue">Venue Logistics Issue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-ink-secondary mb-1">Rating</label>
                  <div className="flex items-center gap-1.5 py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5`}
                        onClick={() => setFeedbackRating(star)}
                        className={`text-sm cursor-pointer transition-colors ${
                          star <= feedbackRating ? 'text-coral-ink' : 'text-subtle'
                        }`}
                      >
                        <FontAwesomeIcon icon={faStar} />
                      </button>
                    ))}
                    <span className="ml-2 font-mono text-ink-secondary">{feedbackRating}/5</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary mb-1">Message</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share feedback or report an issue..."
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-sm text-ink-primary placeholder-ink-muted focus:border-sage focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={feedbackSubmitting}
                className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-on-sage font-semibold transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faPaperPlane} />
                <span>{feedbackSubmitting ? 'Sending...' : 'Submit Feedback'}</span>
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-sidebar border border-subtle p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold font-display text-ink-primary mb-1">My Feedback</h3>
                <p className="text-xs text-ink-secondary font-sans">
                  Recent submissions and organizer replies
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-surface border border-subtle text-ink-secondary">
                  {submittedTickets.length} Logged
                </span>
                {submittedTickets.some((t) => t.reply) && (
                  <span className="px-2.5 py-1 rounded-full bg-status-available/15 border border-status-available/30 text-brand-deep font-semibold">
                    {submittedTickets.filter((t) => t.reply).length} Replied
                  </span>
                )}
              </div>
            </div>

            {submittedTickets.length === 0 ? (
              <div className="p-6 rounded-2xl bg-app border border-subtle text-center text-xs font-sans text-ink-secondary">
                No feedback or support tickets submitted yet. Use the form on the left to reach organizers.
              </div>
            ) : (
              <div className="space-y-3 font-sans max-h-72 overflow-y-auto no-scrollbar">
                {submittedTickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl bg-app border border-subtle text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                      <span className="text-bronze-ink font-semibold">{t.category}</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            t.status === 'resolved'
                              ? 'bg-status-available/15 text-brand-deep'
                              : t.status === 'answered'
                              ? 'bg-sage/20 text-bronze-ink'
                              : 'bg-camel/15 text-coral-ink'
                          }`}
                        >
                          {t.status || 'open'}
                        </span>
                        {t.rating && (
                          <span className="text-coral-ink font-mono">★ {t.rating}/5</span>
                        )}
                        <span className="text-ink-muted font-mono">{t.time}</span>
                      </div>
                    </div>
                    <p className="text-ink-primary">{t.message}</p>
                    {t.reply && (
                      <p className="text-[11px] text-brand-deep mt-2 pt-2 border-t border-subtle/60">
                        ↳ Organizer Reply: {t.reply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Exhibitor Appointment & Inquiry */}
      <PortalModal
        isOpen={Boolean(inquiryExhibitor)}
        onClose={() => {
          if (!inquirySubmitting) setInquiryExhibitor(null);
        }}
        maxWidthClass="max-w-md"
      >
        {inquiryExhibitor && (
          <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Message {inquiryExhibitor.name}
                </h3>
                <p className="text-xs font-sans text-brand-deep">
                  <span className="font-mono font-semibold">{inquiryExhibitor.booth}</span> • {inquiryExhibitor.rep}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setInquiryExhibitor(null)}
                className="p-2 rounded-xl text-ink-secondary hover:text-ink-primary cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitInquiry} className="space-y-3.5 text-xs font-sans">
              <div>
                <label className="block text-ink-secondary font-medium mb-1">Meeting Slot</label>
                <select
                  value={inquiryForm.time}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, time: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3 py-2 text-ink-primary focus:border-sage focus:outline-none"
                >
                  <option value="Today • 04:00 PM - 04:30 PM">Today • 04:00 PM - 04:30 PM</option>
                  <option value="Tomorrow • 01:30 PM - 02:00 PM">Tomorrow • 01:30 PM - 02:00 PM</option>
                  <option value="Day 3 • 10:30 AM - 11:00 AM">Day 3 • 10:30 AM - 11:00 AM</option>
                </select>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Meeting Topic</label>
                <textarea
                  rows={3}
                  required
                  value={inquiryForm.topic}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, topic: e.target.value })}
                  className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary focus:border-sage focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-subtle/70">
                <button
                  type="button"
                  onClick={() => setInquiryExhibitor(null)}
                  className="px-4 py-2 rounded-xl bg-surface text-ink-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inquirySubmitting}
                  className="px-5 py-2 rounded-xl bg-sage hover:bg-sage-hover text-on-sage font-semibold cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                  <span>{inquirySubmitting ? 'Sending...' : 'Send Request'}</span>
                </button>
              </div>
            </form>
          </>
        )}
      </PortalModal>
    </DashboardLayout>
  );
}
