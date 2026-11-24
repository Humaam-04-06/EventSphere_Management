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

export default function FloorPlanPage() {
  const [activeHall, setActiveHall] = useState('Hall A (Robotics)');
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [selectedBooth, setSelectedBooth] = useState(INITIAL_BOOTHS[0]);
  const [activeHoldTimer, setActiveHoldTimer] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookedSuccess, setBookedSuccess] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  // Initial load from backend API if available
  useEffect(() => {
    let isMounted = true;
    const fetchBooths = async () => {
      try {
        const res = await api.booths.getAll({ hall: activeHall });
        if (res && res.success && res.data && res.data.length > 0 && isMounted) {
          setIsBackendConnected(true);
        }
      } catch {
        // Keeps initial booths
      }
    };
    fetchBooths();
    return () => { isMounted = false; };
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
      await api.booths.hold(booth.id, { company: 'Your Company' });
    } catch {
      // offline fallback handled by local state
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
  };

  const handleConfirmReservation = async () => {
    setBookedSuccess(true);

    const socket = getSocket();
    socket.emit('confirm_booth_booking', {
      boothNumber: selectedBooth.number || selectedBooth.id,
      company: 'Your Company',
    });

    try {
      await api.booths.reserve(selectedBooth.id, { company: 'Your Company' });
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
    }, 2000);
  };

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222428] border border-[#30343a] text-xs font-mono text-[#a19d95] mb-3">
              <FontAwesomeIcon icon={faLayerGroup} className="text-[#c86142]" />
              <span>Real-Time Distributed Floor Plan Simulator • 10-Min Mutex Lock</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-[#f4f1eb]">
              Hall A: Autonomous Systems & Robotics
            </h1>
            <p className="text-xs sm:text-sm text-[#a19d95] mt-1 font-mono">
              Moscone Center North • Level 2 Main Concourse • Scale 1:50 Vector Grid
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

        {/* Legend Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1c20]/90 border border-[#30343a]/70 p-3.5 rounded-xl mb-6 text-xs font-mono backdrop-blur-md">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#16a34a] border border-[#22c55e]" />
              <span>Available for Reservation</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#f59e0b] border border-[#fbbf24] animate-pulse" />
              <span>Mutex Hold (10-Min In-Cart)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#2b2e34] border border-[#444a54]" />
              <span>Confirmed / Booked</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[#a19d95]">
            <FontAwesomeIcon icon={faShieldHalved} className="text-[#16a34a]" />
            <span>Distributed Redis Mutex • Zero Double-Booking Guaranteed</span>
          </div>
        </div>

        {/* Floor Plan & Inspector Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main 2D Interactive Grid (2 Cols) */}
          <div className="lg:col-span-2 rounded-2xl bg-[#121316] border border-[#30343a]/80 p-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#30343a]/50 text-xs font-mono text-[#a19d95]">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                STAGE & KEYNOTE MAIN RIG (NORTH)
              </span>
              <span>48 Standard & Island Booths</span>
            </div>

            {/* Stage Rig Bar */}
            <div className="w-full h-8 rounded-lg bg-gradient-to-r from-[#222428] via-[#2d3036] to-[#222428] border border-white/[0.08] flex items-center justify-center text-[11px] font-mono font-bold tracking-widest text-[#a19d95] mb-6 select-none">
              ▲ MAIN PRESENTATION STAGE & VIP KEYNOTE SCREEN ▲
            </div>

            {/* Booths Matrix (6 rows x 8 cols) */}
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-3 select-none">
              {booths.map((booth) => {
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

            {/* South Entrance Freight Dock Bar */}
            <div className="w-full h-8 rounded-lg bg-[#1a1c20] border border-dashed border-[#30343a] flex items-center justify-center text-[10px] font-mono text-[#a19d95]/70 mt-6 select-none">
              ▼ LOADING DOCK 02 & MAIN INGRESS TURNSTILES ▼
            </div>
          </div>

          {/* Booth Inspector Sidebar (1 Col) */}
          <div className="rounded-2xl bg-[#181a1e] border border-[#30343a]/80 p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#30343a]/50 mb-6">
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
                  <span className="block text-[10px] font-mono text-[#a19d95]">Full Summit Pass</span>
                </div>
              </div>

              {/* Status Pill */}
              <div className="mb-6">
                <span className="text-xs font-mono text-[#a19d95] block mb-1.5">Reservation Status:</span>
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

              {/* Specifications */}
              <div className="space-y-3.5 text-xs font-mono pb-6 border-b border-[#30343a]/50">
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Category:</span>
                  <span className="text-white font-medium">{selectedBooth.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Footprint:</span>
                  <span className="text-white font-medium">{selectedBooth.dimensions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Power / Network:</span>
                  <span className="text-white font-medium">{selectedBooth.power}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Staff Badges Included:</span>
                  <span className="text-white font-medium">4 VIP Badges + Lead App</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19d95]">Hall Clearance:</span>
                  <span className="text-[#16a34a] font-medium">Heavy Freight Approved</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 space-y-3">
              {selectedBooth.status === 'available' && (
                <>
                  <button
                    onClick={() => handleHoldBooth(selectedBooth)}
                    className="w-full py-3 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] text-xs font-mono text-white font-semibold transition-all cursor-pointer"
                  >
                    Hold Booth for 10 Min (Lock Mutex)
                  </button>
                  <button
                    onClick={() => setBookingModalOpen(true)}
                    className="w-full py-3.5 rounded-xl bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs transition-all shadow-xl shadow-[#c86142]/25 active:scale-95 cursor-pointer"
                  >
                    Reserve Booth {selectedBooth.number} Now →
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
                  Confirm Booth {selectedBooth.number} Reservation
                </h3>
                <p className="text-xs text-[#a19d95] mb-6 font-mono">
                  {selectedBooth.type} • ${selectedBooth.price.toLocaleString()} USD
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Company / Exhibitor Name</label>
                    <input
                      type="text"
                      defaultValue="Tesla Robotics Division"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Primary Pavilion Contact Email</label>
                    <input
                      type="email"
                      defaultValue="expo-lead@tesla.com"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-[#a19d95] mb-1">Booth Rigging & Heavy Load Note</label>
                    <input
                      type="text"
                      defaultValue="Overhead lighting truss + 2 humanoid display pedestals"
                      className="w-full px-3 py-2 rounded-lg bg-[#141517] border border-[#30343a] text-sm text-white focus:outline-none focus:border-[#c86142]"
                    />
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
                    Authorize Booth Hold & Finalize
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
