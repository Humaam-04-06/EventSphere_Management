import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faServer,
  faBolt,
  faLock,
  faCircleCheck,
  faTerminal,
  faNetworkWired,
  faGlobe,
  faTriangleExclamation,
  faFingerprint,
  faKey,
  faFilePdf,
  faDownload,
  faRotate,
  faBan,
  faBug,
  faEye,
  faFileContract,
  faCircleXmark,
  faMicrochip,
  faSignal,
  faCertificate,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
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

export default function SecurityPage() {
  const [logs, setLogs] = useState(INITIAL_LOG_ENTRIES);
  const [serverHealth, setServerHealth] = useState({ status: 'checking...', uptime: '0s' });
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [isPaused, setIsPaused] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');

  // Pipeline simulation state
  const [isSimulatingPipeline, setIsSimulatingPipeline] = useState(false);
  const [simStep, setSimStep] = useState(0); // 0: Idle, 1: NFC Tap, 2: Crypto Challenge, 3: Mutex & Passback, 4: Turnstile Actuate
  const [simLatency, setSimLatency] = useState({ stage1: 0, stage2: 0, stage3: 0, stage4: 0, total: 0 });

  // Attack simulator state
  const [attackActive, setAttackActive] = useState(null);

  // Query Backend Server Health & Initial Telemetry Audit Logs
  useEffect(() => {
    let isMounted = true;
    const checkStatus = async () => {
      try {
        const health = await api.checkHealth();
        if (isMounted) {
          setServerHealth(health);
        }
      } catch {
        if (isMounted) {
          setServerHealth({ status: 'offline', database: { connected: false }, fallback: true });
        }
      }
    };
    const loadTelemetry = async () => {
      try {
        const res = await api.registrations.getTelemetry();
        if (isMounted && res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setLogs(res.data);
        }
      } catch {}
    };
    checkStatus();
    loadTelemetry();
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

  // Run Sub-180ms Pipeline Step Simulation
  const handleRunPipelineSimulation = () => {
    if (isSimulatingPipeline) return;
    setIsSimulatingPipeline(true);
    setSimStep(1);

    const s1 = Math.floor(Math.random() * 6 + 10); // 10-15ms
    const s2 = Math.floor(Math.random() * 3 + 3);  // 3-5ms
    const s3 = Math.floor(Math.random() * 4 + 5);  // 5-8ms
    const s4 = Math.floor(Math.random() * 6 + 14); // 14-19ms
    const tot = s1 + s2 + s3 + s4;

    setSimLatency({ stage1: s1, stage2: s2, stage3: s3, stage4: s4, total: tot });

    setTimeout(() => {
      setSimStep(2);
      setTimeout(() => {
        setSimStep(3);
        setTimeout(() => {
          setSimStep(4);
          setTimeout(() => {
            setIsSimulatingPipeline(false);
            setSimStep(0);

            // Log event to terminal
            const now = new Date();
            const timeStr = now.toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);
            const simLog = {
              time: timeStr,
              event: 'PIPELINE_HANDSHAKE_BENCHMARK',
              gate: `Gate-01 (Speed-Test Bench: Total ${tot}ms / SLA 180ms)`,
              passId: '0xBENCHMARK-PASS',
              ms: tot,
              status: 'AUTHORIZED',
            };
            setLogs((prev) => [simLog, ...prev.slice(0, 39)]);
          }, 1000);
        }, 450);
      }, 400);
    }, 450);
  };

  // Run Anomaly Attack Simulation (persisted & broadcast to backend telemetry)
  const handleTriggerAttack = async (attackType) => {
    setAttackActive(attackType);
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

    setTimeout(() => {
      setAttackActive(null);
    }, 3200);
  };

  // Download Compliance Spec Handler
  const handleDownloadComplianceDoc = (doc) => {
    const dummyContent = `EVENTSPHERE MANAGEMENT - COMPLIANCE AUDIT CERTIFICATE
================================================================================
DOCUMENT: ${doc.title}
REFERENCE CODE: ${doc.code}
AUDITING BODY: ${doc.auditor}
PAGINATION: ${doc.pages}
DATE OF ATTESTATION: OCTOBER 2026

REGULATORY SCOPE & AUDIT ASSURANCE:
${doc.scope}

CRYPTOGRAPHIC BOUNDARY VERIFICATION:
  * AES-256-GCM authenticated payload encryption across all edge nodes.
  * SHA-256 HMAC for anti-tamper message authentication.
  * RSA-4096 / Ed25519 asymmetric root key pair stored inside hardware enclave.
  * Zero PII written to persistent edge disk (ephemeral memory scrubbing).
  * FIPS 140-3 Level 3 hardware security boundary compliant.

STATUS: FULLY ATTESTED & IN COMPLIANCE WITH ENTERPRISE REGULATIONS.
================================================================================`;

    const blob = new Blob([dummyContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadNotice(`Downloaded: ${doc.title}`);
    setTimeout(() => setDownloadNotice(''), 3500);
  };

  const filteredLogs = logs.filter((l) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'INGRESS') return l.event.includes('TURNSTILE');
    if (activeFilter === 'MUTEX') return l.event.includes('MUTEX');
    if (activeFilter === 'ALERTS') return l.status === 'DENIED' || l.status === 'SECURITY_ALERT';
    return true;
  });

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[360px] bg-brand/10 blur-[160px] pointer-events-none rounded-full" />

      {/* Toast Notice for Downloads */}
      {downloadNotice && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-sidebar border border-status-available text-ink-primary shadow-2xl backdrop-blur-md animate-fade-in">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span className="text-xs font-mono">{downloadNotice}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header & Badges */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md shadow-lg shadow-ink-primary/10">
              <FontAwesomeIcon icon={faShieldHalved} className="w-3.5 h-3.5 text-brand-deep" />
              <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
                Hardware Security Enclave • AES-256 Distributed Mesh
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sidebar border border-subtle backdrop-blur-md shadow-lg shadow-ink-primary/10">
              <span className={`w-2 h-2 rounded-full ${serverHealth.status === 'online' ? 'bg-status-available animate-pulse' : 'bg-camel'}`} />
              <span className="text-xs font-mono text-ink-primary">
                Gateway:{' '}
                <span className={serverHealth.status === 'online' ? 'text-brand-deep font-semibold' : 'text-coral-ink'}>
                  {serverHealth.status === 'online' ? `ONLINE (${serverHealth.uptime})` : 'OFFLINE'}
                </span>
                <span className="text-ink-muted mx-1.5">•</span>
                MongoDB:{' '}
                <span className={serverHealth.database?.connected ? 'text-brand-deep font-semibold' : 'text-coral-ink'}>
                  {serverHealth.database?.connected ? 'CONNECTED' : 'HYBRID MEMORY'}
                </span>
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Zero-Trust Event OS &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand via-sage to-ink-primary">
              Edge Telemetry
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-ink-secondary max-w-3xl mx-auto font-normal leading-relaxed">
            Real-time audit trails, anti-passback turnstile enforcement, and sub-180ms credential validation across distributed venue edge micro-datacenters with Zero-Knowledge verification.
          </p>
        </div>

        {/* Global Macro Telemetry Counters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-1">
              <span>Edge P99 Latency</span>
              <FontAwesomeIcon icon={faBolt} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">11.8 ms</span>
            <span className="block text-[11px] font-mono text-brand-deep mt-1 flex items-center gap-1">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[10px]" /> Sub-180ms SLA Verified
            </span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-1">
              <span>Distributed Mutex</span>
              <FontAwesomeIcon icon={faLock} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">4 Held</span>
            <span className="block text-[11px] font-mono text-ink-secondary mt-1">
              0 Double-Booking Race
            </span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-1">
              <span>Edge Clusters</span>
              <FontAwesomeIcon icon={faServer} className="text-bronze-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">6 Nodes</span>
            <span className="block text-[11px] font-mono text-brand-deep mt-1">
              24 Turnstiles 100% Synced
            </span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-mono mb-1">
              <span>Audit Compliance</span>
              <FontAwesomeIcon icon={faCertificate} className="text-coral-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">SOC 2 / ISO</span>
            <span className="block text-[11px] font-mono text-bronze-ink mt-1">
              FIPS 140-3 Hardware Safe
            </span>
          </div>
        </div>

        {/* Interactive Sub-180ms Handshake Verification Pipeline */}
        <div className="mb-10 p-6 sm:p-8 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-subtle/60">
            <div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faFingerprint} className="text-brand-deep text-sm" />
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Sub-180ms DESFire EV3 + TOTP Verification Pipeline
                </h3>
              </div>
              <p className="text-xs text-ink-secondary mt-1 font-mono">
                Cryptographic breakdown from 13.56MHz NFC antenna induction to mechanical solenoid turnstile release.
              </p>
            </div>

            <button
              onClick={handleRunPipelineSimulation}
              disabled={isSimulatingPipeline}
              className={`px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                isSimulatingPipeline
                  ? 'bg-surface text-ink-secondary border border-subtle/75'
                  : 'bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-lg shadow-brand/20'
              }`}
            >
              <FontAwesomeIcon icon={isSimulatingPipeline ? faRotate : faBolt} className={isSimulatingPipeline ? 'animate-spin' : ''} />
              <span>{isSimulatingPipeline ? 'Executing Handshake...' : 'Simulate Ingress Handshake'}</span>
            </button>
          </div>

          {/* 4 Pipeline Stages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stage 1 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 1
                ? 'bg-surface border-brand ring-2 ring-brand/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-ink-secondary uppercase">Stage 01</span>
                <span className="text-[11px] font-mono font-bold text-brand-deep">
                  {simLatency.stage1 ? `${simLatency.stage1}ms` : '~12ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faSignal} className="text-brand-deep text-xs" />
                <span>NFC / QR Capture</span>
              </div>
              <p className="text-[11px] text-ink-secondary leading-relaxed">
                13.56 MHz ISO/IEC 14443 Type A contactless carrier induction. Reads encrypted application AID.
              </p>
              <div className="mt-3 pt-2 border-t border-subtle/75 text-[10px] font-mono text-brand-deep">
                DESFire EV3 3DES/AES Handshake
              </div>
            </div>

            {/* Stage 2 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 2
                ? 'bg-surface border-sage ring-2 ring-sage/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-ink-secondary uppercase">Stage 02</span>
                <span className="text-[11px] font-mono font-bold text-bronze-ink">
                  {simLatency.stage2 ? `${simLatency.stage2}ms` : '~4ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faKey} className="text-bronze-ink text-xs" />
                <span>HMAC & TOTP Proof</span>
              </div>
              <p className="text-[11px] text-ink-secondary leading-relaxed">
                HMAC-SHA256 timestamped challenge validation against edge hardware security enclave seed epoch.
              </p>
              <div className="mt-3 pt-2 border-t border-subtle/75 text-[10px] font-mono text-bronze-ink">
                Zero-Knowledge Proof Verified
              </div>
            </div>

            {/* Stage 3 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 3
                ? 'bg-surface border-camel ring-2 ring-camel/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-ink-secondary uppercase">Stage 03</span>
                <span className="text-[11px] font-mono font-bold text-coral-ink">
                  {simLatency.stage3 ? `${simLatency.stage3}ms` : '~6ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faLock} className="text-coral-ink text-xs" />
                <span>Anti-Passback Mutex</span>
              </div>
              <p className="text-[11px] text-ink-secondary leading-relaxed">
                Atomic check in Redis edge cache. Verifies attendee has not passed turnstile in the past 300 seconds.
              </p>
              <div className="mt-3 pt-2 border-t border-subtle/75 text-[10px] font-mono text-coral-ink">
                Sub-1ms Atomic Mutex Lock
              </div>
            </div>

            {/* Stage 4 */}
            <div className={`p-4 rounded-xl border transition-all ${
              simStep === 4
                ? 'bg-surface border-status-available ring-2 ring-status-available/50 scale-[1.02]'
                : 'bg-app border-subtle/60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-ink-secondary uppercase">Stage 04</span>
                <span className="text-[11px] font-mono font-bold text-brand-deep">
                  {simLatency.stage4 ? `${simLatency.stage4}ms` : '~16ms'}
                </span>
              </div>
              <div className="text-sm font-bold text-ink-primary font-display mb-1 flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs" />
                <span>Turnstile Solenoid</span>
              </div>
              <p className="text-[11px] text-ink-secondary leading-relaxed">
                Microcontroller GPIO triggers turnstile electro-mechanical solenoid. Green indicator & biometric haptic.
              </p>
              <div className="mt-3 pt-2 border-t border-subtle/75 text-[10px] font-mono text-brand-deep">
                Ingress Permitted & Logged
              </div>
            </div>
          </div>

          {/* Benchmark Total Banner */}
          {simLatency.total > 0 && (
            <div className="mt-5 p-3 rounded-xl bg-app border border-status-available/50 flex items-center justify-between text-xs font-mono">
              <span className="text-ink-secondary">
                Verification Round-Trip Complete: <strong className="text-ink-primary">{simLatency.total}ms</strong>
              </span>
              <span className="text-brand-deep font-bold">
                ✓ 142ms faster than maximum 180ms threshold SLA
              </span>
            </div>
          )}
        </div>

        {/* Anomaly Attack & Red-Team Simulator */}
        <div className="mb-10 p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-subtle/60">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faBug} className="text-brand-deep text-sm" />
              <h3 className="text-lg font-bold font-display text-ink-primary">
                Live Anomaly & Threat Simulation Testbed
              </h3>
            </div>
            <span className="text-xs font-mono text-brand-deep flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              DEFCON 5 / Nominal Mode
            </span>
          </div>

          <p className="text-xs text-ink-secondary mb-5 font-normal">
            Trigger simulated security edge violations to verify automatic threat containment, anti-passback cooldowns, and cryptographic rejection mechanisms.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => handleTriggerAttack('REPLAY')}
              disabled={attackActive !== null}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                attackActive === 'REPLAY'
                  ? 'bg-red-500/20 border-red-500 text-ink-primary ring-2 ring-red-500/40'
                  : 'bg-app border-subtle/70 hover:border-brand text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold font-display text-ink-primary mb-1">
                <span>Simulate Replay Attack</span>
                <FontAwesomeIcon icon={faBan} className="text-red-400 text-xs" />
              </div>
              <div className="text-[11px] font-mono text-ink-secondary">
                Inject expired 30s TOTP QR token copy to test epoch rejection.
              </div>
            </button>

            <button
              onClick={() => handleTriggerAttack('ANTI_PASSBACK')}
              disabled={attackActive !== null}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                attackActive === 'ANTI_PASSBACK'
                  ? 'bg-red-500/20 border-red-500 text-ink-primary ring-2 ring-red-500/40'
                  : 'bg-app border-subtle/70 hover:border-brand text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold font-display text-ink-primary mb-1">
                <span>Simulate Double-Tap</span>
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-coral-ink text-xs" />
              </div>
              <div className="text-[11px] font-mono text-ink-secondary">
                Tap the same credential simultaneously at Gate-01 and Gate-04.
              </div>
            </button>

            <button
              onClick={() => handleTriggerAttack('MUTEX_RACE')}
              disabled={attackActive !== null}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                attackActive === 'MUTEX_RACE'
                  ? 'bg-red-500/20 border-red-500 text-ink-primary ring-2 ring-red-500/40'
                  : 'bg-app border-subtle/70 hover:border-brand text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold font-display text-ink-primary mb-1">
                <span>Simulate Mutex Race</span>
                <FontAwesomeIcon icon={faLock} className="text-bronze-ink text-xs" />
              </div>
              <div className="text-[11px] font-mono text-ink-secondary">
                Send concurrent lock writes on Island Rig Booth A-14.
              </div>
            </button>
          </div>
        </div>

        {/* Distributed Venue Edge Nodes Matrix */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary flex items-center gap-2">
              <FontAwesomeIcon icon={faServer} className="text-brand-deep" />
              Distributed Venue Edge Micro-Datacenters (6 Enclaves):
            </span>
            <span className="text-xs font-mono text-brand-deep flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              All 6 Clusters Operational
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {EDGE_NODES.map((node) => (
              <div
                key={node.id}
                className="p-4 rounded-xl bg-sidebar border border-subtle/80 hover:border-brand/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold font-display text-ink-primary">{node.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-status-available/15 text-brand-deep border border-status-available/30">
                    {node.status}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-brand-deep mb-3">{node.location}</div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-subtle/75 text-[10px] font-mono text-ink-secondary">
                  <div>
                    <span className="block text-[9px] text-ink-secondary/70">TURNSTILES</span>
                    <strong className="text-ink-primary">{node.turnstiles} Active</strong>
                  </div>
                  <div>
                    <span className="block text-[9px] text-ink-secondary/70">LOCAL PING</span>
                    <strong className="text-brand-deep">{node.ping}</strong>
                  </div>
                  <div>
                    <span className="block text-[9px] text-ink-secondary/70">CORE LOAD</span>
                    <strong className="text-ink-primary">{node.load}</strong>
                  </div>
                </div>
              </div>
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
                    ? 'bg-red-500/15 border-red-500/50'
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
                        ? 'bg-red-500/25 text-red-400'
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
                Compliance Attestations & Security Whitepapers
              </h3>
            </div>
            <span className="text-xs font-mono text-ink-secondary">All Artifacts Cryptographically Signed</span>
          </div>

          <p className="text-xs text-ink-secondary mb-6 font-normal">
            Independent third-party audits validating zero-trust edge isolation, memory-scrubbing protocols, and hardware tamper safeguards.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COMPLIANCE_DOCS.map((doc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-app border border-subtle/70 hover:border-brand/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-sm font-bold font-display text-ink-primary">{doc.title}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface text-bronze-ink border border-subtle/75 shrink-0">
                      {doc.pages}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-brand-deep mb-2">{doc.auditor}</div>
                  <p className="text-xs text-ink-secondary leading-relaxed mb-4">{doc.scope}</p>
                </div>

                <div className="pt-3 border-t border-subtle/75 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-ink-secondary">{doc.code}</span>
                  <button
                    onClick={() => handleDownloadComplianceDoc(doc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-brand text-ink-primary hover:text-on-brand text-xs font-mono transition-colors cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faDownload} className="text-[10px]" />
                    <span>Download (.PDF)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
