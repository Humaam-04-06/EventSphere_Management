import React from "react";
import { Shield, KeyRound, Lock, Server, FileCheck, CheckCircle2, AlertCircle } from "lucide-react";

export default function SecurityCommitments() {
  const securityItems = [
    {
      title: "Zero Auth Tokens in LocalStorage",
      desc: "Authentication tokens are strictly delivered via secure, HTTP-only, SameSite cookies, making token interception via client-side XSS impossible.",
      icon: Lock,
    },
    {
      title: "Two-Factor Authentication (TOTP 2FA)",
      desc: "Mandatory time-based one-time password verification via Google Authenticator or Authy for all Admin and Exhibitor accounts.",
      icon: KeyRound,
    },
    {
      title: "NoSQL & SQL Injection Defense",
      desc: "Strict Mongoose schema enforcement combined with mongo-sanitize middleware strips all mutating query operators from user payloads.",
      icon: Shield,
    },
    {
      title: "Broken Object Level Auth (BOLA) Protection",
      desc: "Every database mutation strictly enforces tenant ownership verification on the server. Client-provided IDs are never trusted blindly.",
      icon: FileCheck,
    },
    {
      title: "Strict CORS & Granular Rate Limiting",
      desc: "Multi-tier IP rate limiters on auth and mutation endpoints prevent brute force attacks, credential stuffing, and scraper overload.",
      icon: Server,
    },
    {
      title: "Production Source Maps Disabled & WCAG AA",
      desc: "Source maps are stripped from production client bundles to prevent internal code exposure, while the UI strictly meets WCAG AA standards.",
      icon: CheckCircle2,
    },
  ];

  return (
    <section className="py-24 border-b border-[#302c2a] bg-[#050000]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-16">
          <div className="relative w-fit inline-flex items-center gap-2 px-3.5 py-1 bg-[#e8602e21] border border-[#e8602e] text-xs font-mono text-[#e8602e] uppercase tracking-wider mb-3">
            <span className="corner-dot-tl"></span>
            <span className="corner-dot-tr"></span>
            <span className="corner-dot-bl"></span>
            <span className="corner-dot-br"></span>
            <Shield className="w-3.5 h-3.5" />
            <span>18-Point Security Architecture</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-display text-[#ffffff] tracking-tight">
            BUILT FOR ENTERPRISE INTEGRITY
          </h2>
          <p className="mt-3 text-sm md:text-base text-[#d7d7d7] leading-relaxed">
            Trade shows manage sensitive vendor IP, commercial contracts, and attendee credentials. Our platform guarantees hardened defenses at every layer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {securityItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#302c2a] bg-[#0c0c0c] p-6 hover:border-[#4e4a48] transition-colors sheryians-card shadow-lg"
              >
                <div className="w-10 h-10 rounded-xl bg-[#140d0a] border border-[#302c2a] flex items-center justify-center text-[#e8602e] mb-4 shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold font-display text-[#ffffff] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#d7d7d7] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
