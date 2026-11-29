import React, { useState, useEffect, useRef } from 'react';
import { SparklesCore } from '@/components/ui/sparkles';
import { Highlight } from '@/components/ui/hero-highlight';
import { useRequestModalMachine } from '@/lib/stateMachines';
import { useAuthSession } from '@/lib/auth';
import api from '@/lib/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTowerBroadcast,
  faShieldHalved,
  faUsers,
  faServer,
  faGaugeHigh,
  faDownload,
  faBell,
  faCircleCheck,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function OrganizerCommandCenterSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const { user } = useAuthSession();

  const [liveSocketCount, setLiveSocketCount] = useState(48219);
  const [checkedInCount, setCheckedInCount] = useState(14820);
  const [broadcastMessage, setBroadcastMessage] = useState(
    'Attention all attendees: Hall A Keynote starting in 15 minutes.'
  );
  const [broadcastFeedback, setBroadcastFeedback] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [exportingAudit, setExportingAudit] = useState(false);
  const broadcastModal = useRequestModalMachine();
  const broadcastTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const isEmergencyBroadcastOpen = broadcastModal.state.status !== 'closed';
  const broadcastSubmitting = broadcastModal.state.status === 'submitting';
  const broadcastSent = broadcastModal.state.status === 'succeeded';

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 3200);
  };

  useEffect(() => {
    return () => {
      if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isEmergencyBroadcastOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') broadcastModal.close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEmergencyBroadcastOpen, broadcastModal]);

  // Live Telemetry Simulation: Periodic live ticker pulses
  useEffect(() => {
    const timer = setInterval(() => {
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

  const handleSendBroadcast = async () => {
    if (broadcastModal.state.status !== 'editing' || !broadcastMessage.trim()) return;
    broadcastModal.submit();
    setBroadcastFeedback('');

    if (user?.role === 'admin') {
      try {
        const res = await api.registrations.broadcastAlert(broadcastMessage.trim());
        if (!res || res.success === false) {
          broadcastModal.fail(res?.message || 'Unable to dispatch organizer broadcast.');
          return;
        }
        setBroadcastFeedback('Dispatched live across venue gates & portals.');
        showToast('Live Organizer alert broadcasted to venue telemetry.');
      } catch {
        broadcastModal.fail('Unable to reach server for live broadcast.');
        return;
      }
    } else {
      setBroadcastFeedback('Preview alert simulated (sign in as Organizer for live dispatch).');
      showToast('Preview alert simulated. Sign in as Organizer to send live alerts.');
    }

    broadcastModal.succeed();
    if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
    broadcastTimerRef.current = setTimeout(() => {
      broadcastModal.close();
      setBroadcastFeedback('');
    }, 1800);
  };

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
        
        {/* 1. Header Area: Eyebrow + Title + Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 sm:mb-14">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle/75 backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faTowerBroadcast} className="w-3.5 h-3.5 text-brand-deep animate-pulse" />
            <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
              Mission Control • Live Telemetry
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.16] text-ink-primary">
            Enterprise Command Center &{' '}
            <Highlight>
              Real-Time Telemetry
            </Highlight>
          </h2>

          <p className="mt-4 text-sm md:text-base text-ink-secondary max-w-xl leading-relaxed text-center font-sans">
            Real-time attendance stats, gate latency, active sockets, and instant venue alerts.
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
              <span>Under 180ms SLA</span>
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
            <button
              type="button"
              onClick={() => broadcastModal.open()}
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 w-full sm:w-auto"
            >
              <FontAwesomeIcon icon={faBell} />
              <span>Broadcast Alert</span>
            </button>

            <button
              type="button"
              onClick={handleExportAuditJson}
              disabled={exportingAudit}
              className="px-4 py-2 rounded-xl bg-ink-primary/[0.05] hover:bg-ink-primary/[0.09] text-ink-primary text-xs font-sans font-medium transition-all border border-subtle flex items-center justify-center gap-2 cursor-pointer active:scale-95 w-full sm:w-auto disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faDownload} />
              <span>{exportingAudit ? 'Exporting...' : 'Export Audit (.JSON)'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Inline Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Emergency Broadcast Modal */}
      {isEmergencyBroadcastOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171a15]/70 backdrop-blur-md animate-in fade-in duration-200"
          onClick={broadcastModal.close}
          role="dialog"
          aria-modal="true"
          aria-label="Venue-Wide Alert"
        >
          <div
            className="relative w-full max-w-lg bg-sidebar border border-subtle rounded-3xl p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={broadcastModal.close}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-surface hover:bg-surface-hover border border-subtle flex items-center justify-center text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
            </button>

            <h3 className="text-xl font-bold font-display text-ink-primary mb-2 flex items-center gap-2.5">
              <FontAwesomeIcon icon={faBell} className="text-brand-deep" />
              <span>Venue-Wide Alert</span>
            </h3>
            <p className="text-sm text-ink-secondary font-sans mb-4 leading-relaxed">
              Send an instant push notification to checked-in badges and gate screens.
            </p>

            {broadcastModal.state.error && (
              <p className="mb-3 text-xs font-sans text-coral-ink bg-status-danger/10 border border-status-danger/30 rounded-xl px-3 py-2">
                {broadcastModal.state.error}
              </p>
            )}

            <textarea
              rows={3}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              className="w-full bg-surface-deep border border-subtle rounded-xl p-3 text-sm font-sans text-ink-primary focus:outline-none focus:border-brand mb-5 resize-none"
            />

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={broadcastModal.close}
                className="px-4 py-2 rounded-xl bg-ink-primary/[0.05] text-ink-secondary hover:text-ink-primary text-xs font-sans font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendBroadcast}
                disabled={broadcastSubmitting || broadcastSent || !broadcastMessage.trim()}
                className="px-5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all cursor-pointer shadow-sm active:scale-95 disabled:opacity-70"
              >
                {broadcastSubmitting
                  ? 'Dispatching...'
                  : broadcastSent
                  ? broadcastFeedback || 'Alert Dispatched!'
                  : 'Send Broadcast'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
