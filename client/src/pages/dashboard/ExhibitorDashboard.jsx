import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStore,
  faUsers,
  faBolt,
  faDownload,
  faPlus,
  faCircleCheck,
  faQrcode,
  faCalendarCheck,
  faCheck,
  faXmark,
  faClock,
  faIdBadge,
  faWifi,
  faFileCsv,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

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

export default function ExhibitorDashboard() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [meetings, setMeetings] = useState(INITIAL_MEETINGS);
  const [filterScore, setFilterScore] = useState('all');
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // New Lead Form State
  const [newLead, setNewLead] = useState({
    name: '',
    role: '',
    company: '',
    email: '',
    score: 'Hot',
    notes: '',
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddLeadSubmit = (e) => {
    e.preventDefault();
    if (!newLead.name || !newLead.company) return;

    const leadObj = {
      id: `lead-0${leads.length + 1}`,
      ...newLead,
      badgeId: `WALK-0x${Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase()}`,
      scannedAt: 'Just Now',
    };

    setLeads([leadObj, ...leads]);
    setShowAddLeadModal(false);
    showToast(`Lead for ${newLead.name} (${newLead.company}) captured successfully!`);
    setNewLead({ name: '', role: '', company: '', email: '', score: 'Hot', notes: '' });
  };

  const handleExportCSV = () => {
    const headers = 'ID,Name,Role,Company,Email,BadgeID,Score,Notes,ScannedAt\n';
    const rows = leads
      .map(
        (l) =>
          `"${l.id}","${l.name}","${l.role}","${l.company}","${l.email}","${l.badgeId}","${l.score}","${l.notes}","${l.scannedAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nvidia-robotics-leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('Exported CSV of all captured leads.');
  };

  const handleConfirmMeeting = (id) => {
    setMeetings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'confirmed' } : m))
    );
    showToast('B2B Meeting Confirmed. Calendar invite sent to attendee.');
  };

  const filteredLeads =
    filterScore === 'all' ? leads : leads.filter((l) => l.score.toLowerCase() === filterScore.toLowerCase());

  return (
    <DashboardLayout activeRole="exhibitor">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#1c1a18] border border-[#16a34a] text-white text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero Header & Booth Rig Specs Capsule */}
      <div className="rounded-3xl bg-gradient-to-br from-[#181a1e] via-[#1c1a18] to-[#141517] border border-[#30343a] p-6 sm:p-8 mb-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16a34a]/15 border border-[#16a34a]/30 text-xs font-mono text-[#16a34a] mb-2">
              <FontAwesomeIcon icon={faStore} />
              <span>Verified Exhibitor Rig • Booth A-14 Live</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-display text-white">
              NVIDIA Robotics Labs
            </h1>
            <p className="text-xs sm:text-sm text-[#a19d95] font-mono mt-1">
              Hall A: Autonomous Systems & Humanoid AI • Island Pavilion (20ft × 20ft / 400 sq ft)
            </p>
          </div>

          {/* Technical Specs Pill Box */}
          <div className="flex flex-wrap items-center gap-3 bg-[#141517] p-3 rounded-2xl border border-[#30343a]">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#222428] text-xs font-mono text-[#f4f1eb]">
              <FontAwesomeIcon icon={faBolt} className="text-[#eab308]" />
              <span>100A 3-Phase Clean Drop</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#222428] text-xs font-mono text-[#f4f1eb]">
              <FontAwesomeIcon icon={faWifi} className="text-[#0ea5e9]" />
              <span>Dedicated 1Gbps Fiber Drop</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#16a34a]/20 border border-[#16a34a]/40 text-xs font-mono text-[#16a34a] font-semibold">
              <FontAwesomeIcon icon={faCircleCheck} />
              <span>Rig Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>Total Captured Leads</span>
            <FontAwesomeIcon icon={faUsers} className="text-[#16a34a]" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-white">{leads.length} Contacts</span>
          <span className="block text-[10px] font-mono text-[#16a34a] mt-2">+12 Scanned this hour</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>High-Value "Hot" Leads</span>
            <FontAwesomeIcon icon={faBolt} className="text-[#c86142]" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-white">
            {leads.filter((l) => l.score === 'Hot').length} Hot Opportunities
          </span>
          <span className="block text-[10px] font-mono text-[#c86142] mt-2">Executive & VP Level</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>Allocated Staff Passes</span>
            <FontAwesomeIcon icon={faIdBadge} className="text-[#0ea5e9]" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-white">3 / 6 Used</span>
          <span className="block text-[10px] font-mono text-[#a19d95] mt-2">3 Remaining Badges</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>B2B Meetings Booked</span>
            <FontAwesomeIcon icon={faCalendarCheck} className="text-[#0ea5e9]" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-white">{meetings.length} Sessions</span>
          <span className="block text-[10px] font-mono text-[#16a34a] mt-2">All Confirmed On-Rig</span>
        </div>
      </div>

      {/* 2. Live Lead Scanner & CRM Table */}
      <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 mb-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold font-display text-white">
              Real-Time Attendee Lead Scanner CRM
            </h2>
            <p className="text-xs text-[#a19d95] font-mono mt-0.5">
              Live scanned badges with NFC token extraction and direct CRM export
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-[#141517] p-1 rounded-xl border border-[#30343a]">
              {['all', 'hot', 'warm', 'cold'].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setFilterScore(score)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono capitalize transition-all cursor-pointer ${
                    filterScore === score
                      ? 'bg-[#222428] text-white border border-[#16a34a] font-semibold'
                      : 'text-[#a19d95] hover:text-white'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddLeadModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#16a34a]/20"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              <span>Add Walkup Lead</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-1.5 rounded-xl bg-[#222428] hover:bg-[#2b2e34] text-white border border-[#30343a] text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FontAwesomeIcon icon={faFileCsv} className="w-3 h-3 text-[#16a34a]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b border-[#30343a] text-[#a19d95] text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Attendee & Title</th>
                <th className="py-3 px-4">Organization</th>
                <th className="py-3 px-4">Badge ID</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Notes & Discussion</th>
                <th className="py-3 px-4 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30343a]/50">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-[#222428]/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-white block">{lead.name}</span>
                    <span className="text-[10px] text-[#a19d95] block">{lead.role}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#f4f1eb]">
                    <span>{lead.company}</span>
                    <span className="text-[10px] text-[#a19d95] block">{lead.email}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#a19d95]">{lead.badgeId}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        lead.score === 'Hot'
                          ? 'bg-[#c86142]/20 text-[#c86142] border border-[#c86142]/40'
                          : lead.score === 'Warm'
                          ? 'bg-[#eab308]/20 text-[#eab308] border border-[#eab308]/40'
                          : 'bg-[#94a3b8]/20 text-[#94a3b8] border border-[#94a3b8]/40'
                      }`}
                    >
                      {lead.score}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[#a19d95] max-w-xs truncate">{lead.notes}</td>
                  <td className="py-3.5 px-4 text-right text-[#a19d95]">{lead.scannedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Staff Badges & B2B Matchmaking Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Allocated Staff Badges */}
        <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold font-display text-white">Allocated Staff Badges</h3>
              <p className="text-xs text-[#a19d95] font-mono">
                Revolving TOTP exhibitor badges with all-access dock credentials
              </p>
            </div>
            <span className="text-xs font-mono text-[#16a34a]">3 of 6 active</span>
          </div>

          <div className="space-y-3">
            {staff.map((st) => (
              <div
                key={st.id}
                className="p-3.5 rounded-2xl bg-[#141517] border border-[#30343a] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center font-mono text-xs text-[#16a34a] font-bold">
                    {st.name[0]}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white block">{st.name}</span>
                    <span className="text-[10px] text-[#a19d95] font-mono">{st.role}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#a19d95]">{st.badgeId}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#16a34a]/15 text-[#16a34a] text-[10px] font-mono font-semibold">
                    {st.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* B2B Scheduled Meetings */}
        <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold font-display text-white">Scheduled B2B Meetings</h3>
              <p className="text-xs text-[#a19d95] font-mono">
                Confirmed buyer & investor appointments on Booth A-14
              </p>
            </div>
            <span className="text-xs font-mono text-[#0ea5e9]">{meetings.length} Booked</span>
          </div>

          <div className="space-y-3">
            {meetings.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-2xl bg-[#141517] border border-[#30343a] flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    {m.attendee} • <span className="text-[#a19d95]">{m.company}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold uppercase ${
                      m.status === 'confirmed'
                        ? 'bg-[#16a34a]/15 text-[#16a34a]'
                        : 'bg-[#f59e0b]/15 text-[#f59e0b]'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[#f4f1eb]">{m.topic}</p>
                <div className="flex items-center justify-between text-[10px] font-mono text-[#a19d95] pt-1 border-t border-[#30343a]/50">
                  <span className="flex items-center gap-1.5 text-[#0ea5e9]">
                    <FontAwesomeIcon icon={faClock} />
                    <span>{m.time}</span>
                  </span>
                  {m.status !== 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleConfirmMeeting(m.id)}
                      className="px-2 py-0.5 rounded bg-[#16a34a] hover:bg-[#15803d] text-white transition-colors cursor-pointer"
                    >
                      Confirm
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal: Add Walkup Lead */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 sm:p-8 shadow-2xl animate-fade-in relative">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold font-display text-white">Capture Attendee Lead</h3>
              <button
                type="button"
                onClick={() => setShowAddLeadModal(false)}
                className="p-2 rounded-xl text-[#a19d95] hover:text-white hover:bg-[#222428] transition-colors"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLeadSubmit} className="space-y-3.5 text-xs font-mono">
              <div>
                <label className="block text-[#a19d95] mb-1">Attendee Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Johnathan Mercer"
                  value={newLead.name}
                  onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#16a34a] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a19d95] mb-1">Title / Role</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Head of AI"
                    value={newLead.role}
                    onChange={(e) => setNewLead({ ...newLead, role: e.target.value })}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#16a34a] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#a19d95] mb-1">Lead Score</label>
                  <select
                    value={newLead.score}
                    onChange={(e) => setNewLead({ ...newLead, score: e.target.value })}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3 py-2.5 text-white focus:border-[#16a34a] focus:outline-none"
                  >
                    <option value="Hot">Hot (Immediate POC)</option>
                    <option value="Warm">Warm (Follow-up)</option>
                    <option value="Cold">Cold (Information)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#a19d95] mb-1">Company / Organization</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Boston Robotics Ventures"
                  value={newLead.company}
                  onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#16a34a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#a19d95] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. jmercer@bostonrobotics.com"
                  value={newLead.email}
                  onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#16a34a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#a19d95] mb-1">Discussion Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Evaluating 50x Jetson Orin modules for autonomous quadrupeds."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2 text-white placeholder-[#706b63] focus:border-[#16a34a] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#30343a]/70">
                <button
                  type="button"
                  onClick={() => setShowAddLeadModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#222428] text-[#a19d95] hover:text-white border border-[#30343a] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-medium shadow-lg shadow-[#16a34a]/30 transition-all cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
