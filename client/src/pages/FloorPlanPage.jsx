import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuthSession } from '../lib/auth';
import { useRequestModalMachine } from '../lib/stateMachines';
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
import { usePageSkeleton } from '../lib/skeleton';
import { FloorPlanPageSkeleton } from '../components/skeletons/PageSkeletons';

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
  { icon: faMicrophone, name: 'Keynote Stage A', desc: 'Main Theater & AV Truss', color: 'var(--color-primary)' },
  { icon: faTruck, name: 'Freight Docks 01-08', desc: 'Direct Marshalling Ramp', color: 'var(--color-sage)' },
  { icon: faMugHot, name: 'VIP Lounge', desc: 'Hosted Barista & Meeting Pods', color: 'var(--color-camel)' },
  { icon: faRestroom, name: 'Restroom Concourse', desc: 'North & South Clusters', color: 'var(--text-secondary)' },
  { icon: faUtensils, name: 'Food Court Pavilion', desc: 'Executive Catering Bar', color: 'var(--status-available)' },
  { icon: faHeartPulse, name: 'Paramedic Station', desc: '24/7 First Aid Post', color: 'var(--status-danger)' },
  { icon: faElevator, name: 'Heavy Freight Lifts', desc: '5,000kg Capacity', color: 'var(--text-secondary)' },
  { icon: faShieldHalved, name: 'Enclave Turnstiles', desc: 'DESFire EV3 Gates', color: 'var(--status-available)' },
];

const UTILITY_ADDONS = [
  { id: 'power-100a', name: '100A 3-Phase Power Drop', price: 1850, default: false },
  { id: 'fiber-1g', name: '1Gbps Dedicated Fiber + IP', price: 950, default: true },
  { id: 'truss-rig', name: 'Overhead Truss Rigging', price: 2400, default: false },
  { id: 'lead-scanner', name: 'NFC Lead Scanners (2x)', price: 450, default: true },
  { id: 'furniture-pack', name: 'Executive Furniture Pack', price: 1200, default: false },
];

const MOVE_IN_SCHEDULE = [
  { phase: 'Heavy Machinery & Rigs', time: 'Day -3 (06:00 - 20:00)', rules: 'Crane & forklift marshalling' },
  { phase: 'Island Stand Builders', time: 'Day -2 (08:00 - 22:00)', rules: 'Contractor badge check' },
  { phase: 'In-Line Booth Setup', time: 'Day -1 (08:00 - 18:00)', rules: 'Final stand inspection' },
  { phase: 'Safety Sign-off', time: 'Day -1 (19:00)', rules: 'Required before opening' },
];

export default function FloorPlanPage() {
  const [activeHall, setActiveHall] = useState('Hall A (Robotics)');
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [selectedBooth, setSelectedBooth] = useState(INITIAL_BOOTHS[0]);
  const [filterType, setFilterType] = useState('all');
  const bookingModal = useRequestModalMachine();
  const bookingTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [showMoveIn, setShowMoveIn] = useState(false);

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
      } finally {
        if (isMounted) setDataLoaded(true);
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

  const navigate = useNavigate();
  const { authenticated, user } = useAuthSession();
  const activeCompanyName = user?.company || user?.name || 'Your Company';

  const handleHoldBooth = async (booth) => {
    if (booth.status !== 'available') return;
    if (!authenticated) {
      showToast('Sign in as an Exhibitor or Organizer to hold a booth.');
      navigate('/login', { state: { from: '/floor-plan' } });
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

    const socket = getSocket();
    socket.emit('request_booth_hold', {
      boothNumber: booth.number || booth.id,
      company: activeCompanyName,
      holdDurationSeconds: 600,
    });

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
    showToast(`10-Minute Mutex Lock engaged on Booth ${booth.number}!`);
  };

  const handleConfirmReservation = async () => {
    if (!authenticated) {
      bookingModal.close();
      showToast('Sign in as an Exhibitor or Organizer to confirm booth reservations.');
      navigate('/login', { state: { from: '/floor-plan' } });
      return;
    }
    if (bookingSubmitting || bookedSuccess) return;
    bookingModal.submit();

    try {
      const res = await api.booths.reserve(selectedBooth.backendId || selectedBooth.id, {
        company: activeCompanyName,
        hall: activeHall,
      });
      if (!res?.success) {
        bookingModal.fail(res?.message || 'Unable to confirm booth reservation.');
        showToast(res?.message || 'Unable to confirm booth reservation.');
        return;
      }
    } catch {
      bookingModal.fail('Reservation failed. Please verify connection.');
      showToast('Reservation failed. Please verify connection.');
      return;
    }

    bookingModal.succeed();

    const socket = getSocket();
    socket.emit('confirm_booth_booking', {
      boothNumber: selectedBooth.number || selectedBooth.id,
      company: activeCompanyName,
    });

    setBooths((prev) =>
      prev.map((b) =>
        b.id === selectedBooth.id
          ? { ...b, status: 'booked', bookedCompany: activeCompanyName, holdRemainingSeconds: 0 }
          : b
      )
    );

    const confirmedNumber = selectedBooth.number;
    bookingTimerRef.current = setTimeout(() => {
      bookingModal.close();
      setSelectedBooth((prev) => ({
        ...prev,
        status: 'booked',
        bookedCompany: activeCompanyName,
        holdRemainingSeconds: 0,
      }));
      showToast(`Booth ${confirmedNumber} successfully confirmed and allocated!`);
    }, 1500);
  };

  // Filter booths
  const filteredBooths = booths.filter((b) => {
    if (filterType === 'available') return b.status === 'available';
    if (filterType === 'island') return b.type.includes('Island');
    if (filterType === 'corner') return b.type.includes('Corner');
    if (filterType === 'inline') return b.type.includes('Inline');
    return true;
  });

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
              <span>Floor Plan Simulator • 10-Min Lock</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-ink-primary">
              {activeHall}
            </h1>
            <p className="text-sm text-ink-secondary mt-1 font-sans">
              Moscone Center North • Level 2 Concourse
            </p>
          </div>

          {/* Hall Switcher Tabs */}
          <div className="flex items-center gap-2 bg-sidebar p-1.5 rounded-xl border border-subtle">
            {['Hall A (Robotics)', 'Hall B (AI Cloud)', 'Hall C (Biotech)'].map((hall) => (
              <button
                key={hall}
                onClick={() => setActiveHall(hall)}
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
        </div>

        {/* 1. Compact Venue Landmarks Strip */}
        <div className="mb-5 p-3 rounded-2xl bg-sidebar/90 border border-subtle/70 shadow-lg backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-sans font-semibold text-ink-primary px-1">
            Hall Landmarks:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {HALL_AMENITIES.map((amenity, idx) => (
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
              { id: 'all', label: 'All 48' },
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
                  Main Stage & Keynote Arena (North)
                </span>
                <span className="font-mono">{filteredBooths.length} Booths</span>
              </div>

              {/* Stage Rig Bar */}
              <div className="w-full h-8 rounded-lg bg-gradient-to-r from-surface via-surface-hover to-surface border border-subtle/75 flex items-center justify-center text-[11px] font-sans font-semibold tracking-wider uppercase text-ink-secondary mb-6 select-none">
                ▲ Main Stage & Keynote Auditorium ▲
              </div>

              {/* Booths Matrix (6 rows x 8 cols) */}
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-3 select-none">
                {filteredBooths.map((booth) => {
                  const isSelected = selectedBooth?.id === booth.id;
                  let bgClass = 'bg-status-available/15 border-status-available/40 text-brand-deep hover:border-status-available';
                  if (booth.status === 'held') {
                    bgClass = 'bg-status-pending/20 border-status-pending/60 text-coral-ink hover:border-status-pending animate-pulse';
                  } else if (booth.status === 'booked') {
                    bgClass = 'bg-surface border-subtle text-ink-muted cursor-not-allowed';
                  }

                  if (isSelected) {
                    bgClass += ' ring-2 ring-brand ring-offset-2 ring-offset-surface-deep';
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
              ▼ Freight Dock 02 & Main Turnstiles ▼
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

                <div className="text-right">
                  <span className="text-xl font-bold font-mono text-brand-deep">
                    ${selectedBooth.price.toLocaleString()}
                  </span>
                  <span className="block text-[11px] font-sans text-ink-secondary">Base fee</span>
                </div>
              </div>

              {/* Status Pill */}
              <div className="mb-4">
                {selectedBooth.status === 'available' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-status-available/15 text-brand-deep text-xs font-sans font-semibold border border-status-available/30">
                    <FontAwesomeIcon icon={faCircleCheck} />
                    <span>Available</span>
                  </div>
                )}
                {selectedBooth.status === 'held' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-status-pending/15 text-coral-ink text-xs font-sans font-semibold border border-status-pending/30">
                    <FontAwesomeIcon icon={faClock} />
                    <span>
                      Held (<span className="font-mono">{Math.floor(selectedBooth.holdRemainingSeconds / 60)}:
                      {(selectedBooth.holdRemainingSeconds % 60).toString().padStart(2, '0')}</span> left)
                    </span>
                  </div>
                )}
                {selectedBooth.status === 'booked' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface text-ink-secondary text-xs font-sans border border-subtle">
                    <FontAwesomeIcon icon={faLock} />
                    <span>Booked by {selectedBooth.bookedCompany}</span>
                  </div>
                )}
              </div>

              {/* Base Specifications */}
              <div className="space-y-2 text-xs font-sans pb-4 border-b border-subtle/50 mb-4">
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Category</span>
                  <span className="text-ink-primary font-medium">{selectedBooth.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Size</span>
                  <span className="text-ink-primary font-mono font-medium">{selectedBooth.dimensions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Floor Load</span>
                  <span className="text-brand-deep font-mono font-medium">350 lbs/sq ft</span>
                </div>
              </div>

              {/* 4. Technical Utility Add-On Configurator */}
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
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              {selectedBooth.status === 'available' && (
                <>
                  <button
                    onClick={() => handleHoldBooth(selectedBooth)}
                    className="w-full py-2.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans text-ink-primary font-semibold transition-all cursor-pointer"
                  >
                    Hold for 10 Min
                  </button>
                  <button
                    onClick={() => bookingModal.open(selectedBooth)}
                    className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans font-semibold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    Reserve {selectedBooth.number} (${calculatedTotal.toLocaleString()}) →
                  </button>
                </>
              )}

              {selectedBooth.status === 'held' && (
                <button
                  onClick={() => bookingModal.open(selectedBooth)}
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
                  Booth Reserved
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 5. Move-in Schedule (Collapsible for clean viewport) */}
        <div className="rounded-2xl bg-sidebar border border-subtle p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold font-display text-ink-primary">
                Freight & Move-in Schedule
              </h2>
              <p className="text-xs text-ink-secondary font-sans mt-0.5">
                Max floor load: <span className="font-mono text-ink-primary font-medium">350 lbs/sq ft</span> • Marshalling via <span className="text-bronze-ink font-medium">Gate 04</span>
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
              {MOVE_IN_SCHEDULE.map((item, idx) => (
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
                      defaultValue="Tesla Robotics Division"
                      className="w-full px-3 py-2 rounded-lg bg-app border border-subtle text-ink-primary focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-ink-secondary font-medium mb-1">Contact Email</label>
                    <input
                      type="email"
                      defaultValue="expo-lead@tesla.com"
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
    </div>
  );
}
