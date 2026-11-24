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
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import { onTurnstileIngress, onBoothLocked } from '../lib/socket';

const LOG_ENTRIES = [
  { time: '15:32:01.482', event: 'TURNSTILE_INGRESS_OK', gate: 'Gate-04 (North Concourse)', passId: '0x9E7F4A2B', ms: 14, status: 'AUTHORIZED' },
  { time: '15:32:01.610', event: 'MUTEX_BOOTH_HOLD', booth: 'A-14 (Island Rig)', user: 'Tesla Robotics', ms: 8, status: 'LOCKED_10MIN' },
  { time: '15:32:02.102', event: 'REVOLVING_TOKEN_ROTATE', attendee: 'Elena Vance (VIP)', hash: '0x3F88B1CA', ms: 2, status: 'ROTATED' },
  { time: '15:32:02.441', event: 'TURNSTILE_INGRESS_OK', gate: 'Gate-02 (VIP FastTrack)', passId: '0x1C9955E4', ms: 11, status: 'AUTHORIZED' },
  { time: '15:32:03.018', event: 'ANTI_PASSBACK_BLOCK', gate: 'Gate-04', passId: '0x4A8188F2', reason: 'Cooldown in progress (84s remaining)', ms: 6, status: 'DENIED' },
];

export default function SecurityPage() {
  const [logs, setLogs] = useState(LOG_ENTRIES);
  const [serverHealth, setServerHealth] = useState({ status: 'checking...', uptime: '0s' });

  // Query Backend Server Health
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
          setServerHealth({ status: 'offline', fallback: true });
        }
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Listen for live Turnstile and Mutex events via WebSocket
  useEffect(() => {
    const unsubTurnstile = onTurnstileIngress((data) => {
      const newLog = {
        time: data.time || new Date().toLocaleTimeString(),
        event: 'TURNSTILE_INGRESS_OK',
        gate: data.gate || 'Gate-Edge',
        passId: data.passId || '0x7C9A4B',
        ms: data.latencyMs || 12,
        status: 'AUTHORIZED',
      };
      setLogs((prev) => [newLog, ...prev.slice(0, 14)]);
    });

    const unsubBooth = onBoothLocked((data) => {
      const newLog = {
        time: new Date().toLocaleTimeString(),
        event: 'MUTEX_BOOTH_HOLD',
        booth: data.boothNumber,
        user: data.heldBy,
        ms: 7,
        status: 'LOCKED_10MIN',
      };
      setLogs((prev) => [newLog, ...prev.slice(0, 14)]);
    });

    return () => {
      unsubTurnstile();
      unsubBooth();
    };
  }, []);

  // Live streaming log simulation
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);
      const isIngress = Math.random() > 0.3;
      const newLog = isIngress
        ? {
            time: timeStr,
            event: 'TURNSTILE_INGRESS_OK',
            gate: `Gate-0${Math.floor(Math.random() * 6 + 1)}`,
            passId: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
            ms: Math.floor(Math.random() * 15 + 8),
            status: 'AUTHORIZED',
          }
        : {
            time: timeStr,
            event: 'REVOLVING_TOKEN_ROTATE',
            attendee: 'Automated Seed Generator',
            hash: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
            ms: Math.floor(Math.random() * 4 + 1),
            status: 'ROTATED',
          };

      setLogs((prev) => [newLog, ...prev.slice(0, 14)]);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428] border border-[#30343a] backdrop-blur-md shadow-lg shadow-black/40">
              <FontAwesomeIcon icon={faShieldHalved} className="w-3.5 h-3.5 text-[#16a34a]" />
              <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
                Hardware Security Enclave • AES-256 Distributed Mesh
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181a1e] border border-[#30343a] backdrop-blur-md shadow-lg shadow-black/40">
              <span className={`w-2 h-2 rounded-full ${serverHealth.status === 'online' ? 'bg-[#16a34a] animate-pulse' : 'bg-[#eab308]'}`} />
              <span className="text-xs font-mono text-[#f4f1eb]">
                Backend Node Gateway:{' '}
                <span className={serverHealth.status === 'online' ? 'text-[#16a34a] font-semibold' : 'text-[#eab308]'}>
                  {serverHealth.status === 'online' ? `ONLINE (Port 5000 • Uptime ${serverHealth.uptime})` : 'STANDALONE SIMULATION'}
                </span>
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight">
            Zero-Trust Event OS &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Edge Telemetry
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
            Real-time audit trails, anti-passback turnstile enforcement, and sub-180ms credential validation across distributed venue edge clusters.
          </p>
        </div>

        {/* Telemetry Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
            <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
              <span>Edge P99 Latency</span>
              <FontAwesomeIcon icon={faBolt} className="text-[#16a34a]" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">12.4 ms</span>
            <span className="block text-[10px] font-mono text-[#16a34a] mt-1">Verified Sub-180ms Target</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
            <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
              <span>Active Mutex Locks</span>
              <FontAwesomeIcon icon={faLock} className="text-[#c86142]" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">4 Held</span>
            <span className="block text-[10px] font-mono text-[#a19d95] mt-1">0 Double-Booking Conflicts</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
            <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
              <span>Turnstiles Online</span>
              <FontAwesomeIcon icon={faServer} className="text-[#0ea5e9]" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white">24 / 24</span>
            <span className="block text-[10px] font-mono text-[#16a34a] mt-1">All Edge Nodes Synced</span>
          </div>

          <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] shadow-lg">
            <div className="flex items-center justify-between text-[#a19d95] text-xs font-mono mb-2">
              <span>Compliance Status</span>
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-[#16a34a]">SOC 2</span>
            <span className="block text-[10px] font-mono text-[#a19d95] mt-1">Type II + ISO 27001 Certified</span>
          </div>
        </div>

        {/* Live Streaming Security Terminal */}
        <div className="rounded-2xl bg-[#0e0f12] border border-[#30343a] shadow-2xl p-6 font-mono">
          <div className="flex items-center justify-between pb-4 border-b border-[#30343a]/50 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono text-[#a19d95]">
              <FontAwesomeIcon icon={faTerminal} className="text-[#c86142]" />
              <span>LIVE EDGE AUDIT STREAM • WEBSOCKET PROTOCOL</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-[#16a34a]">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
              <span>STREAMING LIVE</span>
            </div>
          </div>

          {/* Logs Output */}
          <div className="space-y-2 text-xs overflow-x-auto max-h-96">
            {logs.map((log, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-[#141517] border border-white/[0.04] text-[11px] sm:text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#a19d95] shrink-0">{log.time}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      log.status === 'AUTHORIZED'
                        ? 'bg-[#16a34a]/20 text-[#16a34a]'
                        : log.status === 'DENIED'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-[#c86142]/20 text-[#c86142]'
                    }`}
                  >
                    {log.event}
                  </span>
                  <span className="text-white truncate max-w-xs sm:max-w-md">
                    {log.gate || log.booth || log.attendee} {log.reason ? `(${log.reason})` : ''}
                  </span>
                </div>
                <span className="text-[#a19d95] text-[10px] shrink-0 font-mono">{log.ms}ms</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
