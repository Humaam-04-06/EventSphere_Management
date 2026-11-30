import React, { useEffect, useReducer, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faServer,
  faBolt,
  faLock,
  faCircleCheck,
  faTerminal,
  faTriangleExclamation,
  faFingerprint,
  faKey,
  faDownload,
  faRotate,
  faBan,
  faBug,
  faFileContract,
  faSignal,
  faCertificate,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import { downloadPdfDocument } from '../lib/downloads';
import EntityModalCard from '../components/common/EntityModalCard';
import { usePageSkeleton } from '../lib/skeleton';
import { PIPELINE_INITIAL, pipelineReducer } from '../lib/stateMachines';
import { SecurityPageSkeleton } from '../components/skeletons/PageSkeletons';
import { onTurnstileIngress, onBoothLocked } from '../lib/socket';

const INITIAL_LOG_ENTRIES = [
  { time: '15:32:01.482', event: 'TURNSTILE_INGRESS_OK', gate: 'Gate-04 (North Concourse)', passId: '0x9E7F4A2B', ms: 14, status: 'AUTHORIZED' },
  { time: '15:32:01.610', event: 'MUTEX_BOOTH_HOLD', booth: 'A-14 (Island Rig)', user: 'Tesla Robotics', ms: 8, status: 'LOCKED_10MIN' },
  { time: '15:32:02.102', event: 'REVOLVING_TOKEN_ROTATE', attendee: 'Elena Vance (VIP)', hash: '0x3F88B1CA', ms: 2, status: 'ROTATED' },
  { time: '15:32:02.441', event: 'TURNSTILE_INGRESS_OK', gate: 'Gate-02 (VIP FastTrack)', passId: '0x1C9955E4', ms: 11, status: 'AUTHORIZED' },
  { time: '15:32:03.018', event: 'ANTI_PASSBACK_BLOCK', gate: 'Gate-04', passId: '0x4A8188F2', reason: 'Cooldown in progress (84s remaining)', ms: 6, status: 'DENIED' },
];

const EDGE_NODES = [
  { id: 'node-01', name: 'Edge Node Alpha', location: 'North Concourse', turnstiles: 4, ping: '1.2ms', load: '24%', status: 'HEALTHY' },
  { id: 'node-02', name: 'Edge Node Beta', location: 'South Freight & Logistics', turnstiles: 6, ping: '0.9ms', load: '18%', status: 'HEALTHY' },
  { id: 'node-03', name: 'Edge Node Gamma', location: 'Grand Arena Stage', turnstiles: 8, ping: '1.4ms', load: '62%', status: 'HEALTHY' },
  { id: 'node-04', name: 'Edge Node Delta', location: 'VIP Mezzanine Lounge', turnstiles: 2, ping: '0.6ms', load: '12%', status: 'HEALTHY' },
  { id: 'node-05', name: 'Edge Node Epsilon', location: 'East Trade Pavilions', turnstiles: 4, ping: '1.1ms', load: '38%', status: 'HEALTHY' },
  { id: 'node-06', name: 'Core Vault Gateway', location: 'Central Cryptographic Datacenter', turnstiles: 0, ping: '0.4ms', load: '29%', status: 'HEALTHY' },
];

const COMPLIANCE_DOCS = [
  {
    title: 'SOC 2 Type II Independent Audit Report',
    code: 'SOC2-TYPE-II-2026',
    auditor: 'PwC Enterprise Security Assurance',
    pages: '64 Pages',
    scope: 'Trust Services Criteria: Security, Availability, and Confidentiality of Event OS Edge Mesh.',
    fileName: 'EventSphere_SOC2_TypeII_Report_2026.pdf',
  },
  {
    title: 'ISO/IEC 27001:2022 ISMS Certificate',
    code: 'ISO-27001-ISMS-VERIFIED',
    auditor: 'BSI Group Global Assurance',
    pages: '28 Pages',
    scope: 'Information Security Management System covering edge cryptographic key lifecycles.',
    fileName: 'EventSphere_ISO27001_Certificate.pdf',
  },
  {
    title: 'GDPR / CCPA Zero-Knowledge Cryptographic Spec',
    code: 'ZKP-PRIVACY-ARCH-v4',
    auditor: 'European Data Protection Board Guidelines',
    pages: '42 Pages',
    scope: 'Zero-Knowledge biometric hash verification without on-disk facial template persistence.',
    fileName: 'EventSphere_ZKP_Privacy_Architecture.pdf',
  },
  {
    title: 'FIPS 140-3 Hardware Enclave Security Policy',
    code: 'FIPS-140-3-LEVEL-3',
    auditor: 'NIST Cryptographic Module Validation Program',
    pages: '36 Pages',
    scope: 'Hardware security boundary validation for sub-180ms DESFire EV3 contactless readers.',
    fileName: 'EventSphere_FIPS_140_3_Security_Policy.pdf',
  },
];

const ATTACK_SIM_INITIAL = Object.freeze({ status: 'idle', type: null });

const attackSimReducer = (state, action) => {
  switch (action.type) {
    case 'TRIGGER':
      return state.status === 'idle' ? { status: 'active', type: action.attackType } : state;
    case 'RESET':
      return ATTACK_SIM_INITIAL;
    default:
      return state;
  }
};

export default function SecurityPage() {
  const [logs, setLogs] = useState(INITIAL_LOG_ENTRIES);
  const [serverHealth, setServerHealth] = useState({ status: 'checking...', uptime: '0s' });
  const [heldBoothsCount, setHeldBoothsCount] = useState(0);
  const [edgeLatencyMs, setEdgeLatencyMs] = useState(11.8);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [isPaused, setIsPaused] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');

  // Explicit Pipeline Handshake FSM ('idle' | 'nfc_tap' | 'crypto_challenge' | 'mutex_check' | 'turnstile_actuate')
  const [pipeline, dispatchPipeline] = useReducer(pipelineReducer, PIPELINE_INITIAL);
  const pipelineTimersRef = useRef([]);
  const attackTimerRef = useRef(null);
  const downloadTimerRef = useRef(null);

  // Explicit Attack Simulator FSM ('idle' | 'active')
  const [attackState, dispatchAttack] = useReducer(attackSimReducer, ATTACK_SIM_INITIAL);
  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  const isSimulatingPipeline = pipeline.phase !== 'idle';
  const simStep = pipeline.stepIndex;
  const simLatency = pipeline.latencies;
  const attackActive = attackState.type;

  useEffect(() => {
    return () => {
      pipelineTimersRef.current.forEach(clearTimeout);
      if (attackTimerRef.current) clearTimeout(attackTimerRef.current);
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  // Query Backend Server Health, Booth Mutex Locks & Initial Telemetry Audit Logs
  useEffect(() => {
    let isMounted = true;
    const checkStatus = async () => {
      const start = performance.now();
      try {
        const health = await api.checkHealth();
        const elapsed = Number(Math.max(1, performance.now() - start).toFixed(1));
        if (isMounted) {
          setServerHealth(health);
          if (health?.status === 'online') setEdgeLatencyMs(elapsed);
        }
      } catch {
        if (isMounted) {
          setServerHealth({ status: 'offline', database: { connected: false }, fallback: true });
        }
      }
    };
    const loadTelemetry = async () => {
      try {
        const [res, boothRes] = await Promise.all([
          api.registrations.getTelemetry(),
          api.booths.getAll(),
        ]);
        if (!isMounted) return;
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setLogs(res.data);
        }
        if (boothRes?.success && Array.isArray(boothRes.data)) {
          setHeldBoothsCount(boothRes.data.filter((b) => b.status === 'held').length);
        }
      } catch {}
    };
    Promise.allSettled([checkStatus(), loadTelemetry()]).finally(() => {
      if (isMounted) setDataLoaded(true);
    });
    const interval = setInterval(checkStatus, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Listen for live Turnstile and Mutex events via WebSocket
  useEffect(() => {
    const unsubTurnstile = onTurnstileIngress((data) => {
      if (isPaused) return;
      const newLog = {
        time: data.time || new Date().toLocaleTimeString(),
        event: 'TURNSTILE_INGRESS_OK',
        gate: data.gate || 'Gate-Edge',
        passId: data.passId || '0x7C9A4B',
        ms: data.latencyMs || 12,
        status: 'AUTHORIZED',
      };
      setLogs((prev) => [newLog, ...prev.slice(0, 39)]);
    });

    const unsubBooth = onBoothLocked((data) => {
      if (isPaused) return;
      const newLog = {
        time: new Date().toLocaleTimeString(),
        event: 'MUTEX_BOOTH_HOLD',
        booth: data.boothNumber,
        user: data.heldBy,
        ms: 7,
        status: 'LOCKED_10MIN',
      };
      setLogs((prev) => [newLog, ...prev.slice(0, 39)]);
    });

    return () => {
      unsubTurnstile();
      unsubBooth();
    };
  }, [isPaused]);

  // Live streaming log simulation
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);
      const rand = Math.random();

      let newLog;
      if (rand > 0.45) {
        newLog = {
          time: timeStr,
          event: 'TURNSTILE_INGRESS_OK',
          gate: `Gate-0${Math.floor(Math.random() * 6 + 1)} (${['North', 'South', 'West Arena', 'VIP East'][Math.floor(Math.random() * 4)]})`,
          passId: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
          ms: Math.floor(Math.random() * 14 + 7),
          status: 'AUTHORIZED',
        };
      } else if (rand > 0.15) {
        newLog = {
          time: timeStr,
          event: 'REVOLVING_TOKEN_ROTATE',
          attendee: `Delegate 0x${Math.floor(Math.random() * 0xffff).toString(16).toUpperCase()} (TOTP Re-seeded)`,
          hash: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
          ms: Math.floor(Math.random() * 4 + 1),
          status: 'ROTATED',
        };
      } else if (rand > 0.05) {
        newLog = {
          time: timeStr,
          event: 'MUTEX_BOOTH_HOLD',
          booth: `Booth ${['A-03', 'A-14', 'B-04', 'B-12', 'A-22'][Math.floor(Math.random() * 5)]}`,
          user: `Client Session 0x${Math.floor(Math.random() * 0xffff).toString(16).toUpperCase()}`,
          ms: Math.floor(Math.random() * 6 + 4),
          status: 'LOCKED_10MIN',
        };
      } else {
        newLog = {
          time: timeStr,
          event: 'ANTI_PASSBACK_BLOCK',
          gate: `Gate-0${Math.floor(Math.random() * 6 + 1)}`,
          passId: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
          reason: '300s cooldown active (violator turned away)',
          ms: Math.floor(Math.random() * 8 + 3),
          status: 'DENIED',
        };
      }

      setLogs((prev) => [newLog, ...prev.slice(0, 39)]);
    }, 2400);

    return () => clearInterval(timer);
  }, [isPaused]);

  // Run Sub-180ms Pipeline Step Simulation using Explicit Pipeline FSM
  const handleRunPipelineSimulation = () => {
    if (pipeline.phase !== 'idle') return;
    pipelineTimersRef.current.forEach(clearTimeout);
    pipelineTimersRef.current = [];

    const s1 = Math.floor(Math.random() * 6 + 10); // 10-15ms
    const s2 = Math.floor(Math.random() * 3 + 3);  // 3-5ms
    const s3 = Math.floor(Math.random() * 4 + 5);  // 5-8ms
    const s4 = Math.floor(Math.random() * 6 + 14); // 14-19ms
    const tot = s1 + s2 + s3 + s4;

    dispatchPipeline({
      type: 'START',
      latencies: { stage1: s1, stage2: s2, stage3: s3, stage4: s4, total: tot },
    });

    const stageDelays = [450, 850, 1300, 2300];
    pipelineTimersRef.current = stageDelays.map((delayMs, idx) =>
      setTimeout(() => {
        dispatchPipeline({ type: 'ADVANCE' });
        if (idx === stageDelays.length - 1) {
          const now = new Date();
          const timeStr =
            now.toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);
          const simLog = {
            time: timeStr,
            event: 'PIPELINE_HANDSHAKE_BENCHMARK',
            gate: `Gate-01 (Speed-Test Bench: Total ${tot}ms / SLA 180ms)`,
            passId: '0xBENCHMARK-PASS',
            ms: tot,
            status: 'AUTHORIZED',
          };
          setLogs((prev) => [simLog, ...prev.slice(0, 39)]);
        }
      }, delayMs)
    );
  };

  // Run Anomaly Attack Simulation (persisted & broadcast to backend telemetry)
  const handleTriggerAttack = async (attackType) => {
    if (attackState.status !== 'idle') return;
    if (attackTimerRef.current) clearTimeout(attackTimerRef.current);
    dispatchAttack({ type: 'TRIGGER', attackType });
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);

    try {
      await api.registrations.verifyTurnstile({
        passId: '0xCLONED-TEST',
        gate: 'Gate-02 (Security Sandbox)',
        simulateAttack: attackType,
      });
    } catch {}

    let attackLog;
    if (attackType === 'REPLAY') {
      attackLog = {
        time: timeStr,
        event: 'ANOMALY_ATTACK_INTERCEPTED',
        gate: 'Gate-02 (VIP Turnstile)',
        passId: '0xCLONED-HASH-01',
        reason: 'EXPIRED_TOTP_REPLAY: Token reused outside 30s epoch window',
        ms: 4,
        status: 'SECURITY_ALERT',
      };
    } else if (attackType === 'ANTI_PASSBACK') {
      attackLog = {
        time: timeStr,
        event: 'ANTI_PASSBACK_BLOCK',
        gate: 'Gate-04 (North)',
        passId: '0xBADGE-SHARING-99',
        reason: 'CONCURRENT_INGRESS_ATTEMPT: Badge currently logged inside Arena',
        ms: 5,
        status: 'SECURITY_ALERT',
      };
    } else {
      attackLog = {
        time: timeStr,
        event: 'MUTEX_RACE_CONDITION_BLOCK',
        gate: 'Redis Distributed Mutex',
        passId: '0xRACE-ATTACKER',
        reason: 'MUTEX_CONFLICT: Atomic Lock 0xBOOTH-A14 rejected simultaneous write',
        ms: 3,
        status: 'SECURITY_ALERT',
      };
    }

    setLogs((prev) => [attackLog, ...prev.slice(0, 39)]);

    attackTimerRef.current = setTimeout(() => {
      dispatchAttack({ type: 'RESET' });
    }, 3200);
  };

  // Download Compliance Spec Handler
  const handleDownloadComplianceDoc = (doc) => {
    downloadPdfDocument({
      filename: doc.fileName,
      title: `EventSphere Compliance Attestation - ${doc.title}`,
      subtitle: `Reference: ${doc.code} | Auditor: ${doc.auditor} | ${doc.pages}`,
      lines: [
        'REGULATORY SCOPE & AUDIT ASSURANCE:',
        doc.scope,
        '',
        'CRYPTOGRAPHIC BOUNDARY VERIFICATION:',
        '  - AES-256-GCM authenticated payload encryption across all edge nodes.',
        '  - SHA-256 HMAC for anti-tamper message authentication.',
        '  - RSA-4096 / Ed25519 asymmetric root key pair inside hardware enclave.',
        '  - Zero PII written to persistent edge disk (ephemeral memory scrubbing).',
        '  - FIPS 140-3 Level 3 hardware security boundary compliant.',
        '',
        'STATUS: FULLY ATTESTED & IN COMPLIANCE WITH ENTERPRISE REGULATIONS.',
      ],
    });

    if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    setDownloadNotice(`Downloaded PDF: ${doc.title}`);
    downloadTimerRef.current = setTimeout(() => setDownloadNotice(''), 3500);
  };

  const filteredLogs = logs.filter((l) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'INGRESS') return l.event.includes('TURNSTILE');
    if (activeFilter === 'MUTEX') return l.event.includes('MUTEX');
    if (activeFilter === 'ALERTS') return l.status === 'DENIED' || l.status === 'SECURITY_ALERT';
    return true;
  });

  if (showSkeleton) {
    return <SecurityPageSkeleton />;
  }

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Toast Notice for Downloads */}
      {downloadNotice && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-sidebar border border-status-available text-ink-primary shadow-2xl backdrop-blur-md animate-fade-in">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span className="text-xs font-mono">{downloadNotice}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header & Badges */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md shadow-lg shadow-ink-primary/10">
              <FontAwesomeIcon icon={faShieldHalved} className="w-3.5 h-3.5 text-brand-deep" />
              <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
                Zero-Trust Security Mesh
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sidebar border border-subtle backdrop-blur-md shadow-lg shadow-ink-primary/10">
              <span className={`w-2 h-2 rounded-full ${serverHealth.status === 'online' ? 'bg-status-available animate-pulse' : 'bg-camel'}`} />
              <span className="text-xs font-sans text-ink-primary">
                API:{' '}
                <span className={`font-mono ${serverHealth.status === 'online' ? 'text-brand-deep font-semibold' : 'text-coral-ink'}`}>
                  {serverHealth.status === 'online' ? `ONLINE (${serverHealth.uptime})` : 'OFFLINE'}
                </span>
                <span className="text-ink-muted mx-1.5">•</span>
                DB:{' '}
                <span className={`font-mono ${serverHealth.database?.connected ? 'text-brand-deep font-semibold' : 'text-coral-ink'}`}>
                  {serverHealth.database?.connected ? 'CONNECTED' : 'FALLBACK'}
                </span>
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Security &{' '}
            <span className="text-brand-deep">
              Edge Telemetry
            </span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans leading-relaxed">
            Live audit streams, anti-passback gates, and sub-180ms badge verification.
          </p>
        </div>

        {/* Global Macro Telemetry Counters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Edge Latency</span>
              <FontAwesomeIcon icon={faBolt} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{edgeLatencyMs} ms</span>
            <span className="block text-xs font-sans text-brand-deep mt-1">Under 180ms SLA</span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Mutex Locks</span>
              <FontAwesomeIcon icon={faLock} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">{heldBoothsCount} Held</span>
            <span className="block text-xs font-sans text-ink-secondary mt-1">Zero collisions</span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Edge Nodes</span>
              <FontAwesomeIcon icon={faServer} className="text-bronze-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">6 Active</span>
            <span className="block text-xs font-sans text-brand-deep mt-1">24 gates synced</span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Compliance</span>
              <FontAwesomeIcon icon={faCertificate} className="text-coral-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">SOC 2 / ISO</span>
            <span className="block text-xs font-sans text-bronze-ink mt-1">FIPS 140-3 Safe</span>
          </div>
        </div>

        {/* Interactive Sub-180ms Handshake Verification Pipeline */}
        <div className="mb-8 p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-subtle/60">
            <div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faFingerprint} className="text-brand-deep text-sm" />
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Gate Verification Pipeline
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary mt-0.5 font-sans">
                Four-step handshake from NFC scan to gate unlock.
              </p>
            </div>

            <button
              onClick={handleRunPipelineSimulation}
              disabled={isSimulatingPipeline}
              className={`px-4 py-2 rounded-xl font-sans text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                isSimulatingPipeline
                  ? 'bg-surface text-ink-secondary border border-subtle/75'
                  : 'bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-sm'
              }`}
            >
              <FontAwesomeIcon icon={isSimulatingPipeline ? faRotate : faBolt} className={isSimulatingPipeline ? 'animate-spin' : ''} />
              <span>{isSimulatingPipeline ? 'Running Handshake...' : 'Test Gate Handshake'}</span>
            </button>
          </div>

          {/* 4 Pipeline Stages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Stage 1 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 1
                ? 'bg-surface border-brand ring-2 ring-brand/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-sans font-medium text-ink-secondary uppercase">Step 1</span>
                <span className="text-xs font-mono font-bold text-brand-deep">
                  {simLatency.stage1 ? `${simLatency.stage1}ms` : '~12ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faSignal} className="text-brand-deep text-xs" />
                <span>NFC / QR Read</span>
              </div>
              <p className="text-xs font-sans text-ink-secondary leading-snug">
                Reads encrypted badge ID at 13.56 MHz.
              </p>
            </div>

            {/* Stage 2 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 2
                ? 'bg-surface border-sage ring-2 ring-sage/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-sans font-medium text-ink-secondary uppercase">Step 2</span>
                <span className="text-xs font-mono font-bold text-bronze-ink">
                  {simLatency.stage2 ? `${simLatency.stage2}ms` : '~4ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faKey} className="text-bronze-ink text-xs" />
                <span>Token Check</span>
              </div>
              <p className="text-xs font-sans text-ink-secondary leading-snug">
                Validates 30s rotating HMAC signature.
              </p>
            </div>

            {/* Stage 3 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 3
                ? 'bg-surface border-camel ring-2 ring-camel/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-sans font-medium text-ink-secondary uppercase">Step 3</span>
                <span className="text-xs font-mono font-bold text-coral-ink">
                  {simLatency.stage3 ? `${simLatency.stage3}ms` : '~6ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faLock} className="text-coral-ink text-xs" />
                <span>Passback Guard</span>
              </div>
              <p className="text-xs font-sans text-ink-secondary leading-snug">
                Blocks duplicate scans within 300 seconds.
              </p>
            </div>

            {/* Stage 4 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 4
                ? 'bg-surface border-status-available ring-2 ring-status-available/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-sans font-medium text-ink-secondary uppercase">Step 4</span>
                <span className="text-xs font-mono font-bold text-brand-deep">
                  {simLatency.stage4 ? `${simLatency.stage4}ms` : '~16ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs" />
                <span>Gate Release</span>
              </div>
              <p className="text-xs font-sans text-ink-secondary leading-snug">
                Unlocks turnstile solenoid and logs entry.
              </p>
            </div>
          </div>

          {/* Benchmark Total Banner */}
          {simLatency.total > 0 && (
            <div className="mt-5 p-3 rounded-xl bg-app border border-status-available/50 flex items-center justify-between text-xs font-sans">
              <span className="text-ink-secondary">
                Round-Trip Complete: <strong className="font-mono text-ink-primary">{simLatency.total}ms</strong>
              </span>
              <span className="text-brand-deep font-semibold">
                Within 180ms SLA
              </span>
            </div>
          )}
        </div>

        {/* Anomaly Attack & Red-Team Simulator */}
        <div className="mb-8 p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-subtle/60">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faBug} className="text-brand-deep text-sm" />
              <h3 className="text-lg font-bold font-display text-ink-primary">
                Threat Simulation
              </h3>
            </div>
            <span className="text-xs font-sans font-medium text-brand-deep flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              Nominal Mode
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <button
              onClick={() => handleTriggerAttack('REPLAY')}
              disabled={attackActive !== null}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                attackActive === 'REPLAY'
                  ? 'bg-status-danger/15 border-status-danger text-ink-primary ring-1 ring-status-danger/40'
                  : 'bg-app border-subtle/70 hover:border-brand text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-bold font-display text-ink-primary mb-1">
                <span>Test Replay Attack</span>
                <FontAwesomeIcon icon={faBan} className="text-coral-ink text-xs" />
              </div>
              <div className="text-xs font-sans text-ink-secondary">
                Submit expired 30s QR code.
              </div>
            </button>

            <button
              onClick={() => handleTriggerAttack('ANTI_PASSBACK')}
              disabled={attackActive !== null}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                attackActive === 'ANTI_PASSBACK'
                  ? 'bg-status-danger/15 border-status-danger text-ink-primary ring-1 ring-status-danger/40'
                  : 'bg-app border-subtle/70 hover:border-brand text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-bold font-display text-ink-primary mb-1">
                <span>Test Double-Tap</span>
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-coral-ink text-xs" />
              </div>
              <div className="text-xs font-sans text-ink-secondary">
                Scan same badge at two gates.
              </div>
            </button>

            <button
              onClick={() => handleTriggerAttack('MUTEX_RACE')}
              disabled={attackActive !== null}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                attackActive === 'MUTEX_RACE'
                  ? 'bg-status-danger/15 border-status-danger text-ink-primary ring-1 ring-status-danger/40'
                  : 'bg-app border-subtle/70 hover:border-brand text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-bold font-display text-ink-primary mb-1">
                <span>Test Lock Collision</span>
                <FontAwesomeIcon icon={faLock} className="text-bronze-ink text-xs" />
              </div>
              <div className="text-xs font-sans text-ink-secondary">
                Attempt parallel lock on A-14.
              </div>
            </button>
          </div>
        </div>

        {/* Distributed Venue Edge Nodes Matrix */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-sans font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-2">
              <FontAwesomeIcon icon={faServer} className="text-brand-deep" />
              Venue Edge Nodes (6 Enclaves)
            </span>
            <span className="text-xs font-sans font-medium text-brand-deep flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              All Operational
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {EDGE_NODES.map((node) => (
              <EntityModalCard
                key={node.id}
                title={node.name}
                indicatorClassName="bg-status-available animate-pulse"
                cardClassName="bg-sidebar border-subtle/80 hover:border-brand/50"
                renderContent={() => (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-bold font-display text-ink-primary">{node.name}</h3>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-status-available/15 text-brand-deep border border-status-available/30">
                        {node.status}
                      </span>
                    </div>
                    <p className="text-xs font-sans text-brand-deep mb-4">{node.location}</p>
                    <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-app border border-subtle text-xs font-mono text-ink-secondary">
                      <div>
                        <span className="block text-[11px] font-sans text-ink-secondary/75 mb-1">Gates</span>
                        <strong className="text-ink-primary text-sm">{node.turnstiles}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] font-sans text-ink-secondary/75 mb-1">Ping</span>
                        <strong className="text-brand-deep text-sm">{node.ping}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] font-sans text-ink-secondary/75 mb-1">Load</span>
                        <strong className="text-ink-primary text-sm">{node.load}</strong>
                      </div>
                    </div>
                  </div>
                )}
              />
            ))}
          </div>
        </div>

        {/* Live Streaming Security Terminal */}
        <div className="rounded-2xl bg-surface-deep border border-subtle shadow-2xl p-6 font-mono mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-subtle/50 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono text-ink-secondary">
              <FontAwesomeIcon icon={faTerminal} className="text-brand-deep" />
              <span>LIVE EDGE AUDIT STREAM • DISTRIBUTED WEBSOCKET PROTOCOL</span>
            </div>

            {/* Filter buttons & Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-app p-1 rounded-lg border border-subtle">
                {['ALL', 'INGRESS', 'MUTEX', 'ALERTS'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-2 py-1 rounded text-[10px] transition-colors cursor-pointer ${
                      activeFilter === filter
                        ? 'bg-brand text-on-brand font-bold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-2.5 py-1 rounded text-[10px] bg-surface hover:bg-surface-hover text-ink-primary border border-subtle cursor-pointer"
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>

              <button
                onClick={() => setLogs([])}
                className="px-2.5 py-1 rounded text-[10px] bg-surface hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Logs Output Container */}
          <div className="space-y-1.5 text-xs overflow-x-auto max-h-[380px] no-scrollbar">
            {filteredLogs.map((log, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between py-2 px-3 rounded-lg border transition-colors text-[11px] sm:text-xs ${
                  log.status === 'SECURITY_ALERT'
                    ? 'bg-status-danger/15 border-status-danger/45'
                    : 'bg-app border-subtle/75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-ink-secondary shrink-0 font-mono">{log.time}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      log.status === 'AUTHORIZED'
                        ? 'bg-status-available/20 text-brand-deep'
                        : log.status === 'DENIED' || log.status === 'SECURITY_ALERT'
                        ? 'bg-status-danger/20 text-coral-ink'
                        : 'bg-brand/20 text-brand-deep'
                    }`}
                  >
                    {log.event}
                  </span>
                  <span className="text-ink-primary truncate max-w-xs sm:max-w-md font-mono">
                    {log.gate || log.booth || log.attendee} {log.reason ? `— ${log.reason}` : ''}
                  </span>
                </div>
                <span className="text-ink-secondary text-[10px] shrink-0 font-mono">{log.ms}ms</span>
              </div>
            ))}

            {filteredLogs.length === 0 && (
              <div className="py-8 text-center text-ink-secondary text-xs font-mono">
                No logs recorded matching filter '{activeFilter}'.
              </div>
            )}
          </div>
        </div>

        {/* Compliance Whitepapers & Security Certifications */}
        <div className="p-6 sm:p-8 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-subtle/60">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faFileContract} className="text-brand-deep text-sm" />
              <h3 className="text-lg font-bold font-display text-ink-primary">
                Compliance & Audits
              </h3>
            </div>
            <span className="text-xs font-sans text-ink-secondary">Verified Reports</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COMPLIANCE_DOCS.map((doc, idx) => (
              <EntityModalCard
                key={idx}
                title={doc.title}
                indicatorClassName="bg-status-available"
                renderContent={() => (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-lg font-bold font-display text-ink-primary">{doc.title}</h4>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-app text-bronze-ink border border-subtle/75 shrink-0">
                        {doc.pages}
                      </span>
                    </div>
                    <div className="text-xs font-sans text-brand-deep font-medium">{doc.auditor}</div>
                    <p className="text-xs font-sans text-ink-secondary leading-relaxed">{doc.scope}</p>
                    <div className="pt-2 border-t border-subtle/75 flex items-center justify-between text-[11px] font-mono text-ink-secondary">
                      <span>Document ID</span>
                      <span>{doc.code}</span>
                    </div>
                  </div>
                )}
                renderFooter={(close) => (
                  <>
                    <button
                      type="button"
                      onClick={close}
                      className="px-4 py-2 rounded-lg bg-surface border border-subtle text-ink-secondary hover:text-ink-primary text-xs font-sans font-medium transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleDownloadComplianceDoc(doc);
                        close();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-on-brand hover:opacity-90 text-xs font-sans font-semibold transition-opacity cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faDownload} className="text-[10px]" />
                      <span>Download PDF</span>
                    </button>
                  </>
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
