import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faLock,
  faCircleCheck,
  faClock,
  faBolt,
  faShieldHalved,
  faCheck,
  faXmark,
  faMaximize,
  faRotateRight,
  faEye,
  faRestroom,
  faTruck,
  faMugHot,
  faUtensils,
  faMicrophone,
  faHeartPulse,
  faElevator,
  faWifi,
  faSliders,
  faCalculator,
  faBoxesPacking,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import socketHelper, { getSocket, joinExpoFloor, onBoothLocked, onBoothReleased, onBoothBooked } from '../lib/socket';

// 48 Booth Grid per Hall with realistic dimensions, pricing, and live status
const INITIAL_BOOTHS = Array.from({ length: 48 }, (_, i) => {
  const num = i + 1;
  const isIsland = num === 14 || num === 15 || num === 34 || num === 35;
  const isCorner = num === 1 || num === 8 || num === 41 || num === 48;
  const isBooked = [3, 7, 12, 18, 22, 29, 31, 40, 44].includes(num);
  const isHeld = [5, 14, 27, 38].includes(num);

  return {
    id: `A-${num < 10 ? '0' + num : num}`,
    number: `A-${num < 10 ? '0' + num : num}`,
    type: isIsland ? 'Grand Island (20x20)' : isCorner ? 'Corner Pavilion (15x15)' : 'Standard Inline (10x10)',
    dimensions: isIsland ? '20ft × 20ft (400 sq ft)' : isCorner ? '15ft × 15ft (225 sq ft)' : '10ft × 10ft (100 sq ft)',
    power: isIsland ? '100A 3-Phase + Dedicated Fiber' : '30A 120V + Dual GigE Drops',
    price: isIsland ? 12500 : isCorner ? 6800 : 4200,
    status: isBooked ? 'booked' : isHeld ? 'held' : 'available',
    heldBy: isHeld ? (num === 14 ? 'Boston Dynamics' : 'Agility Robotics') : null,
    holdRemainingSeconds: isHeld ? 480 : 0,
    bookedCompany: isBooked ? (num === 3 ? 'Unitree Robotics' : num === 7 ? 'Figure AI' : 'Tesla Optimus Rig') : null,
  };
});

const HALL_AMENITIES = [
  { icon: faMicrophone, name: 'Keynote Stage A', desc: 'Main Theater & AV Truss', color: '#c86142' },
  { icon: faTruck, name: 'Freight Docks 01-08', desc: 'Direct Marshalling Ramp', color: '#0ea5e9' },
  { icon: faMugHot, name: 'VIP Lounge', desc: 'Hosted Barista & Meeting Pods', color: '#eab308' },
  { icon: faRestroom, name: 'Restroom Concourse', desc: 'North & South Clusters', color: '#a19d95' },
  { icon: faUtensils, name: 'Food Court Pavilion', desc: 'Executive Catering Bar', color: '#16a34a' },
  { icon: faHeartPulse, name: 'Paramedic Station', desc: '24/7 First Aid Post', color: '#dc2626' },
  { icon: faElevator, name: 'Heavy Freight Lifts', desc: '5,000kg Capacity', color: '#a19d95' },
  { icon: faShieldHalved, name: 'Enclave Turnstiles', desc: 'DESFire EV3 Gates', color: '#16a34a' },
];

const UTILITY_ADDONS = [
  { id: 'power-100a', name: '100A 3-Phase Industrial Power Drop', price: 1850, default: false },
  { id: 'fiber-1g', name: 'Dedicated 1Gbps Hardwired Fiber + Static IP', price: 950, default: true },
  { id: 'truss-rig', name: 'Overhead Ceiling Truss Rigging (1,000kg Load)', price: 2400, default: false },
  { id: 'lead-scanner', name: 'Handheld NFC Badge Lead Retrieval Scanner (2x)', price: 450, default: true },
  { id: 'furniture-pack', name: 'Modular Executive Furniture & Counter Rig', price: 1200, default: false },
];

const MOVE_IN_SCHEDULE = [
  { phase: 'Heavy Machinery & Humanoid Rigs', time: 'Day -3 (06:00 AM - 08:00 PM)', rules: 'Crane & forklift marshalling required' },
  { phase: 'Custom Island Stand Builders', time: 'Day -2 (08:00 AM - 10:00 PM)', rules: 'Union contractor badge verification' },
  { phase: 'Standard In-Line Exhibitor Setup', time: 'Day -1 (08:00 AM - 06:00 PM)', rules: 'Dressed stand inspection' },
  { phase: 'Fire Marshal & Structural Sign-off', time: 'Day -1 (07:00 PM)', rules: 'Mandatory before public concourse opening' },
];

export default function FloorPlanPage() {
  const [activeHall, setActiveHall] = useState('Hall A (Robotics)');
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [selectedBooth, setSelectedBooth] = useState(INITIAL_BOOTHS[0]);
  const [filterType, setFilterType] = useState('all');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookedSuccess, setBookedSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Utility Addons State
  const [selectedAddons, setSelectedAddons] = useState(['fiber-1g', 'lead-scanner']);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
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

  // Initial load from backend API (MongoDB / Shared Runtime Store)
  useEffect(() => {
    let isMounted = true;
    const fetchBooths = async () => {
      try {
        const res = await api.booths.getAll({ hall: activeHall });
        if (res && res.success && Array.isArray(res.data) && res.data.length > 0 && isMounted) {
          const mapped = res.data.map((b) => ({
            id: b.boothNumber,
            backendId: b._id,
            number: b.boothNumber,
            type:
              b.type === 'island'
                ? 'Grand Island (20x20)'
                : b.type === 'corner'
                ? 'Corner Pavilion (15x15)'
                : 'Standard Inline (10x10)',
            dimensions: b.dimensions,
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
          }));
          setBooths(mapped);
          setSelectedBooth((prev) => mapped.find((m) => m.id === prev?.id) || mapped[0]);
        }
      } catch {
        // Keeps initial fallback booths if backend unreachable
      }
    };
    fetchBooths();
    return () => {
      isMounted = false;
    };
  }, [activeHall]);

  // Connect to live WebSocket room for current hall
  useEffect(() => {
    joinExpoFloor('default', activeHall);

    const unsubLock = onBoothLocked((data) => {
      setBooths((prev) =>
        prev.map((b) =>
          b.number === data.boothNumber || b.id === data.boothNumber
            ? { ...b, status: 'held', heldBy: data.heldBy, holdRemainingSeconds: 600 }
            : b
        )
      );
    });

    const unsubRelease = onBoothReleased((data) => {
      setBooths((prev) =>
        prev.map((b) =>
          b.number === data.boothNumber || b.id === data.boothNumber
            ? { ...b, status: 'available', heldBy: null, holdRemainingSeconds: 0 }
            : b
        )
      );
    });

    const unsubBook = onBoothBooked((data) => {
      setBooths((prev) =>
        prev.map((b) =>
          b.number === data.boothNumber || b.id === data.boothNumber
            ? { ...b, status: 'booked', bookedCompany: data.bookedCompany, holdRemainingSeconds: 0 }
            : b
        )
      );
    });

    return () => {
      unsubLock();
      unsubRelease();
      unsubBook();
    };
  }, [activeHall]);

  // Live Mutex Hold Countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setBooths((prev) =>
        prev.map((b) => {
          if (b.status === 'held' && b.holdRemainingSeconds > 0) {
            return { ...b, holdRemainingSeconds: b.holdRemainingSeconds - 1 };
          }
          if (b.status === 'held' && b.holdRemainingSeconds <= 0) {
            return { ...b, status: 'available', heldBy: null, holdRemainingSeconds: 0 };
          }
          return b;
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleHoldBooth = async (booth) => {
    if (booth.status !== 'available') return;

    // Broadcast via Socket
    const socket = getSocket();
    socket.emit('request_booth_hold', {
      boothNumber: booth.number || booth.id,
      company: 'Your Company (Mutex Lock)',
      holdDurationSeconds: 600,
    });

    try {
      await api.booths.hold(booth.backendId || booth.id, {
        company: 'Your Company',
        hall: activeHall,
      });
    } catch {
      // offline fallback
    }

    setBooths((prev) =>
      prev.map((b) =>
        b.id === booth.id
          ? { ...b, status: 'held', heldBy: 'Your Session (Mutex Lock)', holdRemainingSeconds: 600 }
          : b
      )
    );
    setSelectedBooth((prev) => ({
      ...prev,
      status: 'held',
      heldBy: 'Your Session (Mutex Lock)',
      holdRemainingSeconds: 600,
    }));
    showToast(`10-Minute Mutex Lock engaged on Booth ${booth.number}!`);
  };

  const handleConfirmReservation = async () => {
    setBookedSuccess(true);

    const socket = getSocket();
    socket.emit('confirm_booth_booking', {
      boothNumber: selectedBooth.number || selectedBooth.id,
      company: 'Your Company',
    });

    try {
      await api.booths.reserve(selectedBooth.backendId || selectedBooth.id, {
        company: 'Your Company',
        hall: activeHall,
      });
    } catch {
      // offline fallback
    }

    setBooths((prev) =>
      prev.map((b) =>
        b.id === selectedBooth.id
          ? { ...b, status: 'booked', bookedCompany: 'Your Company', holdRemainingSeconds: 0 }
          : b
      )
    );

    setTimeout(() => {
      setBookingModalOpen(false);
      setBookedSuccess(false);
      setSelectedBooth((prev) => ({
        ...prev,
        status: 'booked',
        bookedCompany: 'Your Company',
        holdRemainingSeconds: 0,
      }));
      showToast(`Booth ${selectedBooth.number} successfully confirmed and allocated!`);
    }, 1800);
  };

  // Filter booths
  const filteredBooths = booths.filter((b) => {
    if (filterType === 'available') return b.status === 'available';
    if (filterType === 'island') return b.type.includes('Island');
    if (filterType === 'corner') return b.type.includes('Corner');
    if (filterType === 'inline') return b.type.includes('Inline');
    return true;
  });

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#1c1a18] border border-[#16a34a] text-white text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header Title & Hall Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222428] border border-[#30343a] text-xs font-mono text-[#a19d95] mb-3">
              <FontAwesomeIcon icon={faLayerGroup} className="text-[#c86142]" />
              <span>Real-Time Distributed Floor Plan Simulator • 10-Min Mutex Concurrency</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-[#f4f1eb]">
              {activeHall}
            </h1>
            <p className="text-xs sm:text-sm text-[#a19d95] mt-1 font-mono">
              Moscone Center North • Level 2 Main Concourse • Scale 1:50 High-Fidelity Vector Grid
            </p>
          </div>

          {/* Hall Switcher Tabs */}
          <div className="flex items-center gap-2 bg-[#1c1e22] p-1.5 rounded-xl border border-[#30343a]">
            {['Hall A (Robotics)', 'Hall B (AI Cloud)', 'Hall C (Biotech)'].map((hall) => (
              <button
                key={hall}
                onClick={() => setActiveHall(hall)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeHall === hall
                    ? 'bg-[#c86142] text-white shadow-md shadow-[#c86142]/30 font-semibold'
                    : 'text-[#a19d95] hover:text-white'
                }`}
              >
                {hall}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Amenities Infrastructure Ribbon */}
        <div className="mb-6 p-4 rounded-2xl bg-[#181a1e]/90 border border-[#30343a]/70 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#30343a]/50 text-xs font-mono text-[#a19d95]">
            <span className="font-semibold text-white">Concourse Infrastructure & Safety Points</span>
            <span>Hall Capacity: 18,000 Concurrent Delegates</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {HALL_AMENITIES.map((amenity, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-[#141517] border border-[#30343a] flex flex-col items-center text-center group hover:border-[#c86142]/60 transition-colors"
              >
                <FontAwesomeIcon icon={amenity.icon} style={{ color: amenity.color }} className="w-4 h-4 mb-1" />
                <span className="text-[11px] font-semibold text-white truncate max-w-full">
                  {amenity.name}
                </span>
                <span className="text-[9px] font-mono text-[#a19d95] truncate max-w-full">
                  {amenity.desc}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Legend & Booth Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1c20]/90 border border-[#30343a]/70 p-3.5 rounded-xl mb-6 text-xs font-mono backdrop-blur-md">
          {/* Status Indicators */}
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#16a34a] border border-[#22c55e]" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#f59e0b] border border-[#fbbf24] animate-pulse" />
              <span>10-Min Mutex Hold</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#2b2e34] border border-[#444a54]" />
              <span>Confirmed Booked</span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#141517] p-1 rounded-xl border border-[#30343a]">
            {[
              { id: 'all', label: 'All 48' },
              { id: 'available', label: 'Available Only' },
              { id: 'island', label: 'Grand Island' },
              { id: 'corner', label: 'Corner' },
              { id: 'inline', label: 'Inline' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                  filterType === f.id
                    ? 'bg-[#222428] text-white border border-[#c86142] font-semibold'
                    : 'text-[#a19d95] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Main Floor Plan & Inspector Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Main 2D Interactive Grid (2 Cols) */}
          <div className="lg:col-span-2 rounded-2xl bg-[#121316] border border-[#30343a]/80 p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#30343a]/50 text-xs font-mono text-[#a19d95]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                  NORTH PRESENTATION STAGE & VIP KEYNOTE SCREEN
                </span>
                <span>{filteredBooths.length} Matching Booths</span>
              </div>

              {/* Stage Rig Bar */}
              <div className="w-full h-8 rounded-lg bg-gradient-to-r from-[#222428] via-[#2d3036] to-[#222428] border border-white/[0.08] flex items-center justify-center text-[11px] font-mono font-bold tracking-widest text-[#a19d95] mb-6 select-none">
                ▲ MAIN STAGE & KEYNOTE AUDITORIUM ▲
              </div>

              {/* Booths Matrix (6 rows x 8 cols) */}
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-3 select-none">
                {filteredBooths.map((booth) => {
                  const isSelected = selectedBooth?.id === booth.id;
                  let bgClass = 'bg-[#16a34a]/15 border-[#16a34a]/40 text-[#22c55e] hover:border-[#16a34a]';
                  if (booth.status === 'held') {
                    bgClass = 'bg-[#f59e0b]/20 border-[#f59e0b]/60 text-[#f59e0b] hover:border-[#f59e0b] animate-pulse';
                  } else if (booth.status === 'booked') {
                    bgClass = 'bg-[#222428] border-[#30343a] text-[#6b7280] cursor-not-allowed';
                  }

                  if (isSelected) {
                    bgClass += ' ring-2 ring-[#c86142] ring-offset-2 ring-offset-[#121316]';
                  }

                  return (
                    <button
                      key={booth.id}
                      onClick={() => setSelectedBooth(booth)}
                      className={`h-16 sm:h-20 rounded-xl border flex flex-col items-center justify-center p-1 transition-all cursor-pointer relative ${bgClass}`}
                    >
                      <span className="text-xs sm:text-sm font-bold font-mono">{booth.number}</span>
                      <span className="text-[9px] font-mono opacity-80 truncate max-w-full">
                        {booth.status === 'booked' ? 'Booked' : booth.status === 'held' ? 'Held' : `$${booth.price / 1000}k`}
                      </span>
                      {booth.status === 'held' && (
                        <span className="absolute bottom-1 text-[8px] font-mono text-[#f59e0b]">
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
            <div className="w-full h-8 rounded-lg bg-[#1a1c20] border border-dashed border-[#30343a] flex items-center justify-center text-[10px] font-mono text-[#a19d95]/70 mt-6 select-none">
              ▼ FREIGHT DOCK 02 & MAIN INGRESS TURNSTILES ▼
            </div>
          </div>

          {/* Booth Inspector & Addon Configurator Sidebar (1 Col) */}
          <div className="rounded-2xl bg-[#181a1e] border border-[#30343a]/80 p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#30343a]/50 mb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#a19d95]">
                    Selected Booth Inspector
                  </span>
                  <h3 className="text-2xl font-bold font-display text-white mt-1">
                    Booth {selectedBooth.number}
                  </h3>
                </div>

                <div className="text-right">
                  <span className="text-xl font-bold font-mono text-[#c86142]">
                    ${selectedBooth.price.toLocaleString()}
                  </span>
                  <span className="block text-[10px] font-mono text-[#a19d95]">Base Space Fee</span>
                </div>
              </div>

              {/* Status Pill */}
              <div className="mb-4">
                <span className="text-[11px] font-mono text-[#a19d95] block mb-1">Reservation Status:</span>
                {selectedBooth.status === 'available' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#16a34a]/15 text-[#16a34a] text-xs font-mono font-semibold border border-[#16a34a]/30">
                    <FontAwesomeIcon icon={faCircleCheck} />
                    <span>Available • Zero Conflicts Detected</span>
                  </div>
                )}
                {selectedBooth.status === 'held' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f59e0b]/15 text-[#f59e0b] text-xs font-mono font-semibold border border-[#f59e0b]/30">
                    <FontAwesomeIcon icon={faClock} />
                    <span>
                      Mutex Hold ({Math.floor(selectedBooth.holdRemainingSeconds / 60)}:
                      {(selectedBooth.holdRemainingSeconds % 60).toString().padStart(2, '0')} remaining)
                    </span>
                  </div>
                )}
                {selectedBooth.status === 'booked' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#222428] text-[#a19d95] text-xs font-mono border border-[#30343a]">
                    <FontAwesomeIcon icon={faLock} />
                    <span>Occupied by {selectedBooth.bookedCompany}</span>
                  </div>
                )}
              </div>

              {/* Base Specifications */}
              <div className="space-y-2 text-xs font-mono pb-4 border-b border-[#30343a]/50 mb-4">
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Category:</span>
                  <span className="text-white font-medium">{selectedBooth.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Footprint:</span>
                  <span className="text-white font-medium">{selectedBooth.dimensions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Floor Clearance:</span>
                  <span className="text-[#16a34a] font-medium">350 lbs/sq ft Approved</span>
                </div>
              </div>

              {/* 4. Technical Utility Add-On Configurator */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faSliders} className="text-[#c86142]" />
                    <span>Technical Utilities & Add-ons</span>
                  </span>
                  <span className="text-[10px] font-mono text-[#a19d95]">Optional Rigs</span>
                </div>

                <div className="space-y-2">
                  {UTILITY_ADDONS.map((addon) => {
                    const isChecked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        onClick={() => toggleAddon(addon.id)}
                        className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-mono cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-[#222428] border-[#c86142] text-white'
                            : 'bg-[#141517] border-[#30343a] text-[#a19d95] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="accent-[#c86142]"
                          />
                          <span className="text-[11px] font-medium">{addon.name}</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#c86142]">
                          +${addon.price}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Investment Total */}
              <div className="mt-4 p-3 rounded-xl bg-[#141517] border border-[#30343a] flex items-center justify-between text-xs font-mono">
                <span className="text-[#a19d95]">Calculated Total Investment:</span>
                <span className="text-base font-bold text-white">${calculatedTotal.toLocaleString()} USD</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              {selectedBooth.status === 'available' && (
                <>
                  <button
                    onClick={() => handleHoldBooth(selectedBooth)}
                    className="w-full py-2.5 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] text-xs font-mono text-white font-semibold transition-all cursor-pointer"
                  >
                    Hold Booth for 10 Min (Lock Mutex)
                  </button>
                  <button
                    onClick={() => setBookingModalOpen(true)}
                    className="w-full py-3 rounded-xl bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs transition-all shadow-xl shadow-[#c86142]/25 active:scale-95 cursor-pointer"
                  >
                    Reserve Booth {selectedBooth.number} (${calculatedTotal.toLocaleString()}) →
                  </button>
                </>
              )}

              {selectedBooth.status === 'held' && (
                <button
                  onClick={() => setBookingModalOpen(true)}
                  className="w-full py-3.5 rounded-xl bg-[#f59e0b] hover:bg-[#f6a928] text-black font-semibold text-xs transition-all shadow-xl shadow-[#f59e0b]/25 active:scale-95 cursor-pointer"
                >
                  Checkout Held Booth ({selectedBooth.number}) →
                </button>
              )}

              {selectedBooth.status === 'booked' && (
                <button
                  disabled
                  className="w-full py-3 rounded-xl bg-[#222428] border border-[#30343a] text-xs font-mono text-[#6b7280] cursor-not-allowed"
                >
                  Booth Fully Reserved
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 5. Contractor Drayage & Move-in Logistics Guide */}
        <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold font-display text-white">
                Union Drayage, Freight & Move-in Protocols
              </h2>
              <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                Mandatory build schedules, floor load allowances, and heavy crane access windows
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30 text-xs font-mono font-semibold">
              Live Logistics Dispatch
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MOVE_IN_SCHEDULE.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#141517] border border-[#30343a]">
                <div className="flex items-center gap-2 text-xs font-mono text-[#c86142] mb-1.5 font-bold">
                  <FontAwesomeIcon icon={faClock} />
                  <span>{item.time}</span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{item.phase}</h3>
                <p className="text-xs font-mono text-[#a19d95]">{item.rules}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[#30343a]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-[#a19d95]">
            <span>Floor Load Limit: <strong className="text-white">350 lbs / sq ft (Heavy Bipedal Approved)</strong></span>
            <span>Marshalling Yard Gate: <strong className="text-[#0ea5e9]">Gate 04 • Howard Street Entrance</strong></span>
          </div>
        </div>
      </div>

      {/* Booking Checkout Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#1c1e22] border border-[#30343a] p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setBookingModalOpen(false)}
              className="absolute top-5 right-5 text-[#a19d95] hover:text-white cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
            </button>

            {bookedSuccess ? (
              <div className="py-8 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-[#16a34a]/20 border border-[#16a34a] flex items-center justify-center text-[#16a34a] mb-4 text-2xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h3 className="text-xl font-bold font-display text-white">Booth {selectedBooth.number} Confirmed!</h3>
                <p className="text-xs text-[#a19d95] mt-2 font-mono">
                  The floor plan mutex has permanently locked this footprint for your enterprise.
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold font-display text-white mb-2">
                  Confirm Booth {selectedBooth.number} Allocation
                </h3>
                <p className="text-xs text-[#a19d95] mb-4 font-mono">
                  {selectedBooth.type} • Total: ${calculatedTotal.toLocaleString()} USD (Includes Add-ons)
                </p>

                <div className="space-y-3.5 mb-6 text-xs font-mono">
                  <div>
                    <label className="block text-[#a19d95] mb-1">Company / Exhibitor Name</label>
                    <input
                      type="text"
                      defaultValue="Tesla Robotics Division"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#a19d95] mb-1">Primary Pavilion Contact Email</label>
                    <input
                      type="email"
                      defaultValue="expo-lead@tesla.com"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#a19d95] mb-1">Configured Add-on Packages</label>
                    <div className="p-2.5 rounded-lg bg-[#141517] border border-[#30343a] text-[11px] text-[#f4f1eb] space-y-1">
                      {selectedAddons.map((id) => {
                        const addon = UTILITY_ADDONS.find((a) => a.id === id);
                        return addon ? (
                          <div key={id} className="flex justify-between">
                            <span>• {addon.name}</span>
                            <span className="text-[#c86142]">+${addon.price}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#30343a]/50">
                  <button
                    onClick={() => setBookingModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-mono text-[#a19d95] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmReservation}
                    className="px-5 py-2.5 rounded-lg bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Authorize Reservation (${calculatedTotal.toLocaleString()})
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
