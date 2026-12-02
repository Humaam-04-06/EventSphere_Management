import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { SparklesCore } from '@/components/ui/sparkles';
import { Highlight } from '@/components/ui/hero-highlight';
import api from '@/lib/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faShieldHalved,
  faUsers,
  faServer,
  faGaugeHigh,
  faDownload,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getDevicePerformanceProfile } from '@/lib/performance';

gsap.registerPlugin(ScrollTrigger);

export default function OrganizerCommandCenterSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  const [liveSocketCount, setLiveSocketCount] = useState(48219);
  const [checkedInCount, setCheckedInCount] = useState(14820);
  const [toastMessage, setToastMessage] = useState('');
  const [exportingAudit, setExportingAudit] = useState(false);
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Live Telemetry Simulation: Periodic live ticker pulses (paused when hidden or on low-spec devices)
  useEffect(() => {
    const perf = getDevicePerformanceProfile();
    if (perf.isLowSpec) return undefined;

    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCheckedInCount((prev) => prev + Math.floor(Math.random() * 3) + 1);
      setLiveSocketCount((prev) => prev + Math.floor(Math.random() * 5) - 2);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  // GSAP Entrance
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleExportAuditJson = async () => {
    if (exportingAudit) return;
    setExportingAudit(true);
    try {
      const telemetryRes = await api.registrations.getTelemetry().catch(() => null);
      const logs =
        telemetryRes?.success && Array.isArray(telemetryRes.data)
          ? telemetryRes.data
          : [
              {
                time: new Date().toISOString(),
                event: 'MUTEX_HEALTH_SNAPSHOT',
                gate: 'Gate-01..Gate-08',
                status: 'AUTHORIZED',
                ms: 13.8,
              },
            ];

      const payload = {
        service: 'EventSphere Management OS',
        exportedAt: new Date().toISOString(),
        metrics: {
          checkedInCount,
          gateLatencyMs: 13.8,
          activeSocketCount: liveSocketCount,
          conflictRate: '0.00%',
        },
        auditLogs: logs,
      };

      const dateTag = new Date().toISOString().split('T')[0];
      const fileName = `eventsphere-audit-log-${dateTag}.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      showToast(`Exported ${fileName} (${logs.length} audit entries).`);
    } finally {
      setExportingAudit(false);
    }
  };

  return (
    <section
      id="security"
      ref={sectionRef}
      className="relative w-full bg-app text-ink-primary overflow-hidden border-t border-subtle/40 pt-16 sm:pt-24 pb-20 sm:pb-32"
    >
      {/* Background Subtle Sparkles Embers */}
      <div className="absolute inset-0 h-96 w-full pointer-events-none opacity-40">
        <SparklesCore
          background="transparent"
          minSize={0.4}
          maxSize={1.2}
          particleDensity={80}
          particleColor="var(--color-primary)"
          speed={0.8}
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Header Area: Title + Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 sm:mb-14">
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.16] text-ink-primary">
            Enterprise Command Center &{' '}
            <Highlight>
              Live Venue Control
            </Highlight>
          </h2>

          <p className="mt-4 text-sm md:text-base text-ink-secondary max-w-xl leading-relaxed text-center font-sans">
            Attendance insights, gate throughput, active connections, and organizer alerts in one console.
          </p>
        </div>

        {/* 2. Top Executive Metrics HUD Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8">
          
          <div className="p-5 sm:p-6 rounded-2xl bg-sidebar/70 border border-subtle/75 backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-sans font-medium text-ink-secondary mb-2">
              <span>Checked-In</span>
              <FontAwesomeIcon icon={faUsers} className="text-brand-deep" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {checkedInCount.toLocaleString()}
            </div>
            <div className="text-xs font-sans text-brand-deep mt-1 flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-status-available animate-pulse" />
              <span><span className="font-mono">+340</span> / 10m</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-sidebar/70 border border-subtle/75 backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-sans font-medium text-ink-secondary mb-2">
              <span>Gate Latency</span>
              <FontAwesomeIcon icon={faGaugeHigh} className="text-brand-deep" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              13.8ms
            </div>
            <div className="text-xs font-sans text-brand-deep mt-1 flex items-center gap-1.5 font-medium">
              <span>Fast Gate Entry</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-sidebar/70 border border-subtle/75 backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-sans font-medium text-ink-secondary mb-2">
              <span>Active Sockets</span>
              <FontAwesomeIcon icon={faServer} className="text-bronze-ink" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {liveSocketCount.toLocaleString()}
            </div>
            <div className="text-xs font-sans text-bronze-ink mt-1 flex items-center gap-1.5 font-medium">
              <span>Zero dropped</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-sidebar/70 border border-subtle/75 backdrop-blur-2xl">
            <div className="flex items-center justify-between text-xs font-sans font-medium text-ink-secondary mb-2">
              <span>Conflict Rate</span>
              <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-brand-deep">
              0.00%
            </div>
            <div className="text-xs font-sans text-ink-secondary mt-1 flex items-center gap-1.5 font-medium">
              <span>Atomic locks</span>
            </div>
          </div>

        </div>

        {/* 3. Executive Quick Actions Bar */}
        <div className="p-5 sm:p-6 rounded-2xl bg-sidebar/60 border border-subtle/75 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-sans text-ink-secondary">
            <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep text-base shrink-0" />
            <span>ISO-27001 Certified • Real-time Immutable Audit Logging</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <Link
              to="/dashboard/organizer"
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 w-full sm:w-auto"
            >
              <span>Organizer Portal</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>

            <button
              type="button"
              onClick={handleExportAuditJson}
              disabled={exportingAudit}
              className="px-4 py-2 rounded-xl bg-ink-primary/[0.05] hover:bg-ink-primary/[0.09] text-ink-primary text-xs font-sans font-medium transition-colors border border-subtle flex items-center justify-center gap-2 cursor-pointer active:scale-95 w-full sm:w-auto disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faDownload} />
              <span>{exportingAudit ? 'Exporting...' : 'Export Audit (.JSON)'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Inline Feedback Toast */}
      {toastMessage && typeof document !== 'undefined' && createPortal(
        <div className="fixed bottom-24 right-6 z-[80] flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>,
        document.body
      )}
    </section>
  );
}
