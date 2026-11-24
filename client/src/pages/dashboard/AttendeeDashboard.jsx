import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faIdBadge,
  faQrcode,
  faRotateRight,
  faCalendarDays,
  faClock,
  faLocationDot,
  faDownload,
  faFilePdf,
  faStore,
  faCircleCheck,
  faBookmark,
  faTrashCan,
  faBolt,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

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
  },
];

const CONFIRMED_MEETINGS = [
  {
    id: 'meet-01',
    company: 'NVIDIA Robotics Labs',
    booth: 'Booth A-14 (Island Pavilion)',
    time: 'Today • 02:30 PM - 03:00 PM',
    host: 'Marcus Sterling (VP Silicon Infrastructure)',
    topic: 'Fleet Automation Seed Investment & GPU Allocation',
  },
  {
    id: 'meet-02',
    company: 'Boston Dynamics',
    booth: 'Booth A-34 (Grand Island)',
    time: 'Tomorrow • 11:30 AM - 12:00 PM',
    host: 'Marc Raibert (VP Partnerships)',
    topic: 'Warehouse Quadruped Evaluation & Pilot Program',
  },
];

export default function AttendeeDashboard() {
  const [sessions, setSessions] = useState(INITIAL_BOOKMARKED_SESSIONS);
  const [qrToken, setQrToken] = useState('0x9E7F4A2B7C1D88E3');
  const [countdown, setCountdown] = useState(30);
  const [toastMessage, setToastMessage] = useState(null);
  const [nfcTapped, setNfcTapped] = useState(false);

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
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRemoveSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    showToast('Session removed from personal agenda.');
  };

  const handleSimulateNfcTap = () => {
    setNfcTapped(true);
    showToast('Turnstile Access Granted! Ingress latency: 14.2ms (Anti-Passback OK)');
    setTimeout(() => setNfcTapped(false), 2500);
  };

  const handleDownloadFile = (fileName) => {
    showToast(`Downloading "${fileName}"...`);
  };

  return (
    <DashboardLayout activeRole="attendee">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#1c1a18] border border-[#0ea5e9] text-white text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-[#0ea5e9] w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero: Attendee Passport & Digital Badge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Pass Card with 30s Revolving TOTP QR */}
        <div className="lg:col-span-1 rounded-3xl bg-gradient-to-b from-[#222428] via-[#1a1c20] to-[#141517] border border-[#30343a] p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#c86142]/15 blur-3xl pointer-events-none" />

          {/* Badge Top Header */}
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
            <div className="relative p-4 rounded-2xl bg-white border-2 border-[#c86142] shadow-xl group">
              {/* Simulated SVG QR Matrix */}
              <div className="w-36 h-36 flex flex-col items-center justify-center bg-white text-black font-mono select-none">
                <FontAwesomeIcon icon={faQrcode} className="w-32 h-32 text-[#141517]" />
              </div>
              {/* Revolving ring indicator */}
              <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#16a34a] border-2 border-[#141517] animate-ping" />
            </div>

            {/* Countdown Progress Bar */}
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

          {/* NFC Tap Simulation Button */}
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

        {/* Right 2 Columns: Credentials & Conference Telemetry */}
        <div className="lg:col-span-2 flex flex-col justify-between gap-4">
          {/* Summit Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#181a1e] border border-[#30343a]">
              <span className="text-xs font-mono text-[#a19d95] block mb-1">Access Level</span>
              <span className="text-lg font-bold font-mono text-white block">All Halls & VIP</span>
              <span className="text-[10px] font-mono text-[#16a34a]">Keynote Priority Row 1-4</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#181a1e] border border-[#30343a]">
              <span className="text-xs font-mono text-[#a19d95] block mb-1">Bookmarked Agenda</span>
              <span className="text-lg font-bold font-mono text-white block">{sessions.length} Keynotes</span>
              <span className="text-[10px] font-mono text-[#0ea5e9]">Synchronized to Phone</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#181a1e] border border-[#30343a]">
              <span className="text-xs font-mono text-[#a19d95] block mb-1">B2B Meetings</span>
              <span className="text-lg font-bold font-mono text-white block">{CONFIRMED_MEETINGS.length} Sessions</span>
              <span className="text-[10px] font-mono text-[#c86142]">NVIDIA & Boston Dynamics</span>
            </div>
          </div>

          {/* Keynote Resources & Downloads Box */}
          <div className="rounded-2xl bg-[#181a1e] border border-[#30343a] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold font-display text-white">Event Materials & Downloads</h3>
              <span className="text-[10px] font-mono text-[#a19d95]">PDF Assets Available</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleDownloadFile('Official-Keynote-Deck-2026.pdf')}
                className="p-3 rounded-xl bg-[#141517] hover:bg-[#222428] border border-[#30343a] text-left transition-colors cursor-pointer group"
              >
                <FontAwesomeIcon icon={faFilePdf} className="text-[#c86142] mb-1.5 block" />
                <span className="text-xs font-semibold text-white block group-hover:text-[#c86142] transition-colors truncate">
                  Keynote Slides (PDF)
                </span>
                <span className="text-[10px] font-mono text-[#a19d95]">48 MB • Full Deck</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadFile('Moscone-North-Vector-Map.pdf')}
                className="p-3 rounded-xl bg-[#141517] hover:bg-[#222428] border border-[#30343a] text-left transition-colors cursor-pointer group"
              >
                <FontAwesomeIcon icon={faDownload} className="text-[#0ea5e9] mb-1.5 block" />
                <span className="text-xs font-semibold text-white block group-hover:text-[#0ea5e9] transition-colors truncate">
                  Vector Floor Plan Map
                </span>
                <span className="text-[10px] font-mono text-[#a19d95]">1:50 Scale • Level 1-3</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadFile('VAT-Invoice-VIP-Pass.pdf')}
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

          {/* Confirmed B2B Exhibitor Appointments Card */}
          <div className="rounded-2xl bg-[#181a1e] border border-[#30343a] p-5">
            <h3 className="text-sm font-bold font-display text-white mb-3">
              Confirmed Exhibitor Meetings
            </h3>
            <div className="space-y-2.5">
              {CONFIRMED_MEETINGS.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#141517] border border-[#30343a] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-xs font-bold text-white block">{m.company}</span>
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

      {/* 2. Personalized Bookmarked Conference Sessions */}
      <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold font-display text-white">
              My Bookmarked Keynotes & Sessions
            </h2>
            <p className="text-xs text-[#a19d95] font-mono mt-0.5">
              Synchronized timetable with countdown timers and hall locations
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#0ea5e9]/15 border border-[#0ea5e9]/30 text-xs font-mono text-[#0ea5e9]">
            {sessions.length} Saved Sessions
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-8 text-[#a19d95] font-mono text-xs">
            No saved sessions. Browse the conference schedule to bookmark keynotes.
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="p-4 rounded-2xl bg-[#141517] border border-[#30343a] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#c86142]/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#c86142]/20 text-[#c86142] font-semibold">
                      {sess.track}
                    </span>
                    <span className="text-xs font-mono text-[#a19d95]">{sess.day}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{sess.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#a19d95]">
                    <span className="flex items-center gap-1.5 text-white">
                      <FontAwesomeIcon icon={faClock} className="text-[#0ea5e9]" />
                      <span>{sess.time}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faLocationDot} className="text-[#c86142]" />
                      <span>{sess.stage}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-[#30343a]/50">
                  <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#222428] text-[#16a34a] font-semibold">
                    {sess.startsIn}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSession(sess.id)}
                    title="Remove from agenda"
                    className="p-2 rounded-lg bg-[#222428] hover:bg-[#dc2626]/20 text-[#a19d95] hover:text-[#dc2626] border border-[#30343a] transition-colors cursor-pointer text-xs"
                  >
                    <FontAwesomeIcon icon={faTrashCan} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
