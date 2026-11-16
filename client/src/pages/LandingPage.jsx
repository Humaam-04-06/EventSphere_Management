import React from "react";
import TimedCardsHero from "../components/landing/TimedCardsHero";
import ImpactLedger from "../components/landing/ImpactLedger";
import FloorPlanSpotlight from "../components/landing/FloorPlanSpotlight";
import PortalsGrid from "../components/landing/PortalsGrid";
import AgendaPreview from "../components/landing/AgendaPreview";
import ExhibitorDirectoryPreview from "../components/landing/ExhibitorDirectoryPreview";
import SecurityCommitments from "../components/landing/SecurityCommitments";
import AsciiFooter from "../components/landing/AsciiFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f0e0d] text-[#f5f2ed] selection:bg-[#c25e3e] selection:text-[#f5f2ed]">
      {/* 1. Cinematic Timed Cards Opening Hero Section (Adapted to Option C & Expos) */}
      <TimedCardsHero />

      {/* 2. Operational Impact Ledger (Tabular Key Metrics) */}
      <ImpactLedger />

      {/* 3. Interactive 2D Floor Plan Live Engine (Visual Highlight) */}
      <FloorPlanSpotlight />

      {/* 4. Three Dedicated Role Portals Breakdown */}
      <PortalsGrid />

      {/* 5. Multi-Track Keynotes & Stage Schedule Showcase */}
      <AgendaPreview />

      {/* 6. Verified Trade Exhibitors Showcase */}
      <ExhibitorDirectoryPreview />

      {/* 7. Enterprise Security Architecture & Technical Guarantees */}
      <SecurityCommitments />

      {/* 8. Interactive ASCII Hover Footer (vietnh1009/ASCII-generator) */}
      <AsciiFooter />
    </div>
  );
}
