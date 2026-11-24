import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faPlus,
  faCheck,
  faXmark,
  faRotateRight,
  faUsers,
  faCoins,
  faLock,
  faServer,
  faBuilding,
  faLayerGroup,
  faTriangleExclamation,
  faBullhorn,
  faCircleCheck,
  faDownload,
  faFilter,
  faEye,
} from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../lib/api';
import { getSocket } from '../../lib/socket';

const INITIAL_APPLICATIONS = [
  {
    id: 'app-01',
    company: 'Boston Dynamics',
    contact: 'Marc Raibert (VP Partnerships)',
    hall: 'Hall A (Robotics)',
    booth: 'A-14 (Island Pavilion - 20x20)',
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
    booth: 'A-05 (Corner Pavilion - 15x15)',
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
    booth: 'B-22 (Standard Inline - 10x10)',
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
    booth: 'A-34 (Grand Island - 20x20)',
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
    booth: 'C-08 (Corner Pavilion - 15x15)',
    power: '50A Clean Power Drop',
    depositPaid: false,
    amount: '$6,800',
    status: 'flagged',
    submittedAt: 'Yesterday',
  },
];

const GATES_DATA = [
  { name: 'Gate 01 • Main Concourse', scansPerHour: 3420, capacityPct: 82, status: 'NOMINAL', latencyMs: 12 },
  { name: 'Gate 02 • VIP FastTrack', scansPerHour: 1120, capacityPct: 45, status: 'NOMINAL', latencyMs: 9 },
  { name: 'Gate 03 • Exhibitor Dock & Rig', scansPerHour: 680, capacityPct: 30, status: 'NOMINAL', latencyMs: 14 },
  { name: 'Gate 04 • North Plaza Ingress', scansPerHour: 2890, capacityPct: 78, status: 'NOMINAL', latencyMs: 11 },
];

export default function OrganizerDashboard() {
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSent, setBroadcastSent] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Form State for new Expo
  const [newExpo, setNewExpo] = useState({
    title: '',
    industry: 'Robotics & AI',
    venue: '',
    city: '',
    startDate: '',
    endDate: '',
    totalBooths: 250,
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApprove = (id) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: 'approved' } : app))
    );
    showToast('Contract Approved! Notification & Invoice sent to Exhibitor.');
  };

  const handleReject = (id) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: 'rejected' } : app))
    );
    showToast('Application marked Rejected. Booth returned to inventory.');
  };

  const handleCreateExpoSubmit = (e) => {
    e.preventDefault();
    if (!newExpo.title || !newExpo.venue) return;

    showToast(`Expo "${newExpo.title}" successfully provisioned on EventSphere!`);
    setShowCreateModal(false);
    setNewExpo({
      title: '',
      industry: 'Robotics & AI',
      venue: '',
      city: '',
      startDate: '',
      endDate: '',
      totalBooths: 250,
    });
  };

  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    const socket = getSocket();
    socket.emit('turnstile_scan', {
      gate: 'EMERGENCY_BROADCAST',
      passId: 'ORGANIZER_ALERT',
      latencyMs: 4,
    });

    setBroadcastSent(true);
    showToast('Alert broadcasted instantaneously across all venue turnstiles and apps.');
    setTimeout(() => {
      setBroadcastSent(false);
      setBroadcastMessage('');
    }, 2000);
  };

  const filteredApps =
    filterStatus === 'all'
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  return (
    <DashboardLayout activeRole="organizer">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#1c1a18] border border-[#16a34a] text-white text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner / Hero Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222428] border border-[#30343a] text-xs font-mono text-[#a19d95] mb-2">
            <FontAwesomeIcon icon={faShieldHalved} className="text-[#c86142]" />
            <span>Master Organizer Command Center • Role: Root Executive</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-white">
            World Robotics & Autonomous Systems 2026
          </h1>
          <p className="text-xs sm:text-sm text-[#a19d95] font-mono mt-1">
            Moscone Convention Center • Concourse Level 1 & 2 • Live Operations
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#c86142] hover:bg-[#b05337] text-white font-medium text-xs font-mono transition-all flex items-center gap-2 shadow-lg shadow-[#c86142]/30 cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
            <span>Create New Expo</span>
          </button>
        </div>
      </div>

      {/* 1. Executive Telemetry Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>Venue Occupancy</span>
            <FontAwesomeIcon icon={faUsers} className="text-[#0ea5e9]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">38,420</span>
            <span className="text-xs font-mono text-[#a19d95]">/ 50,000</span>
          </div>
          <div className="w-full bg-[#222428] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#0ea5e9] h-full rounded-full" style={{ width: '76.8%' }} />
          </div>
          <span className="block text-[10px] font-mono text-[#16a34a] mt-2">
            76.8% Safe Concourse Density
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>Gross Contract Value</span>
            <FontAwesomeIcon icon={faCoins} className="text-[#16a34a]" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-white">$4,820,500</span>
          <span className="block text-[10px] font-mono text-[#16a34a] mt-2">
            +22.4% vs Projected Target
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>Active Mutex Holds</span>
            <FontAwesomeIcon icon={faLock} className="text-[#c86142]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">4 In-Cart</span>
            <span className="text-xs font-mono text-[#a19d95]">(10m expiry)</span>
          </div>
          <span className="block text-[10px] font-mono text-[#16a34a] mt-2">
            0 Double-Booking Collisions
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
          <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
            <span>Turnstile Ingress Edge</span>
            <FontAwesomeIcon icon={faServer} className="text-[#16a34a]" />
          </div>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-white">24 / 24 Online</span>
          <span className="block text-[10px] font-mono text-[#16a34a] mt-2">
            Sub-180ms DESFire EV3 Verification
          </span>
        </div>
      </div>

      {/* 2. Exhibitor Contract Applications & Approvals Table */}
      <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 mb-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold font-display text-white">
              Exhibitor Booth Contracts & Applications
            </h2>
            <p className="text-xs text-[#a19d95] font-mono mt-0.5">
              Review floor allocations, deposit status, and technical power requirements
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#141517] p-1 rounded-xl border border-[#30343a]">
            {['all', 'pending', 'approved', 'flagged'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-lg text-xs font-mono capitalize transition-all cursor-pointer ${
                  filterStatus === status
                    ? 'bg-[#222428] text-white border border-[#c86142] font-semibold'
                    : 'text-[#a19d95] hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b border-[#30343a] text-[#a19d95] text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Company & Representative</th>
                <th className="py-3 px-4">Requested Booth Rig</th>
                <th className="py-3 px-4">Power & Fiber</th>
                <th className="py-3 px-4">Contract Value</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30343a]/50">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-[#222428]/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-white block">{app.company}</span>
                    <span className="text-[10px] text-[#a19d95] block">{app.contact}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#f4f1eb]">
                    <span>{app.booth}</span>
                    <span className="block text-[10px] text-[#c86142]">{app.hall}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#a19d95]">{app.power}</td>
                  <td className="py-3.5 px-4 text-white font-semibold">{app.amount}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        app.status === 'approved'
                          ? 'bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30'
                          : app.status === 'pending'
                          ? 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
                          : 'bg-[#dc2626]/15 text-[#dc2626] border border-[#dc2626]/30'
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {app.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(app.id)}
                          className="px-2.5 py-1 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <FontAwesomeIcon icon={faCheck} className="w-2.5 h-2.5" />
                          <span>Approve</span>
                        </button>
                      )}
                      {app.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleReject(app.id)}
                          className="px-2.5 py-1 rounded-lg bg-[#222428] hover:bg-[#dc2626]/20 text-[#a19d95] hover:text-[#dc2626] border border-[#30343a] text-[11px] transition-colors cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faXmark} className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Live Turnstile Edge Gate Monitor & Emergency Broadcast Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gate Throughput Monitor */}
        <div className="lg:col-span-2 rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold font-display text-white">
                Live Turnstile Concourse Throughput
              </h3>
              <p className="text-xs text-[#a19d95] font-mono">
                Real-time scans per gate node with anti-passback enforcement
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30 text-[10px] font-mono font-semibold">
              Live Edge Synced
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {GATES_DATA.map((gate, i) => (
              <div key={i} className="p-4 rounded-2xl bg-[#141517] border border-[#30343a]">
                <div className="flex items-center justify-between text-xs font-mono text-[#a19d95] mb-1.5">
                  <span className="font-semibold text-white">{gate.name}</span>
                  <span className="text-[10px] text-[#16a34a]">{gate.latencyMs}ms P99</span>
                </div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-xl font-bold font-mono text-white">
                    {gate.scansPerHour}
                  </span>
                  <span className="text-xs font-mono text-[#a19d95]">scans / hour</span>
                </div>
                <div className="w-full bg-[#222428] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#c86142] h-full rounded-full"
                    style={{ width: `${gate.capacityPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-[#a19d95] mt-2">
                  <span>Capacity: {gate.capacityPct}%</span>
                  <span className="text-[#16a34a]">Anti-Passback OK</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Broadcast Console */}
        <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 text-[#c86142]">
              <FontAwesomeIcon icon={faBullhorn} className="w-4 h-4" />
              <h3 className="text-base font-bold font-display text-white">
                Emergency Alert Protocol
              </h3>
            </div>
            <p className="text-xs text-[#a19d95] font-mono mb-4">
              Push real-time critical notifications across all connected attendee digital passes and exhibitor booth tablets.
            </p>

            <form onSubmit={handleSendBroadcast} className="space-y-3">
              <textarea
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Type emergency alert message (e.g. Keynote Hall A doors opening in 10 minutes)..."
                rows={4}
                className="w-full rounded-xl bg-[#141517] border border-[#30343a] p-3 text-xs font-mono text-white placeholder-[#706b63] focus:border-[#c86142] focus:outline-none resize-none"
              />

              <button
                type="submit"
                disabled={broadcastSent}
                className={`w-full py-2.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                  broadcastSent
                    ? 'bg-[#16a34a] text-white shadow-[#16a34a]/30'
                    : 'bg-[#c86142] hover:bg-[#b05337] text-white shadow-[#c86142]/30'
                }`}
              >
                <FontAwesomeIcon icon={broadcastSent ? faCheck : faBullhorn} className="w-3 h-3" />
                <span>{broadcastSent ? 'Broadcast Dispatched!' : 'Broadcast to All Venues'}</span>
              </button>
            </form>
          </div>

          <div className="mt-4 pt-3 border-t border-[#30343a]/70 flex items-center justify-between text-[10px] font-mono text-[#a19d95]">
            <span>Audit Protocol: SOC 2 Level 3</span>
            <span className="text-[#16a34a]">Edge Encryption Active</span>
          </div>
        </div>
      </div>

      {/* Modal: Create New Expo */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 sm:p-8 shadow-2xl animate-fade-in relative">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#c86142]/20 border border-[#c86142]/40 flex items-center justify-center text-[#c86142]">
                  <FontAwesomeIcon icon={faPlus} className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-display text-white">Create New Trade Show</h3>
                  <span className="text-[10px] font-mono text-[#a19d95]">
                    Configure expo metadata, halls, and booth inventory
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-xl text-[#a19d95] hover:text-white hover:bg-[#222428] transition-colors"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateExpoSubmit} className="space-y-3.5 text-xs font-mono">
              <div>
                <label className="block text-[#a19d95] mb-1">Expo Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. World Quantum Computing Summit 2027"
                  value={newExpo.title}
                  onChange={(e) => setNewExpo({ ...newExpo, title: e.target.value })}
                  className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#c86142] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a19d95] mb-1">Industry Focus</label>
                  <select
                    value={newExpo.industry}
                    onChange={(e) => setNewExpo({ ...newExpo, industry: e.target.value })}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3 py-2.5 text-white focus:border-[#c86142] focus:outline-none"
                  >
                    <option value="Robotics & AI">Robotics & AI</option>
                    <option value="Frontier AI">Frontier AI</option>
                    <option value="BioTech & Health">BioTech & Health</option>
                    <option value="Clean Mobility">Clean Mobility</option>
                    <option value="Cyber Defense">Cyber Defense</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#a19d95] mb-1">Booth Capacity</label>
                  <input
                    type="number"
                    value={newExpo.totalBooths}
                    onChange={(e) => setNewExpo({ ...newExpo, totalBooths: Number(e.target.value) })}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white focus:border-[#c86142] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a19d95] mb-1">Venue Center</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Moscone North"
                    value={newExpo.venue}
                    onChange={(e) => setNewExpo({ ...newExpo, venue: e.target.value })}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#c86142] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#a19d95] mb-1">City, State</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. San Francisco, CA"
                    value={newExpo.city}
                    onChange={(e) => setNewExpo({ ...newExpo, city: e.target.value })}
                    className="w-full rounded-xl bg-[#141517] border border-[#30343a] px-3.5 py-2.5 text-white placeholder-[#706b63] focus:border-[#c86142] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#30343a]/70">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#222428] text-[#a19d95] hover:text-white border border-[#30343a] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#c86142] hover:bg-[#b05337] text-white font-medium shadow-lg shadow-[#c86142]/30 transition-all cursor-pointer"
                >
                  Publish Expo to Directory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
