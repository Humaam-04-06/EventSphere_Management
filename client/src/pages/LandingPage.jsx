import React from "react";
import TimedCardsHero from "../components/landing/TimedCardsHero";
import ImpactLedger from "../components/landing/ImpactLedger";
import FloorPlanSpotlight from "../components/landing/FloorPlanSpotlight";
import PortalsGrid from "../components/landing/PortalsGrid";
import AgendaPreview from "../components/landing/AgendaPreview";
import ExhibitorDirectoryPreview from "../components/landing/ExhibitorDirectoryPreview";
import SecurityCommitments from "../components/landing/SecurityCommitments";
import AsciiFooter from "../components/landing/AsciiFooter";
import ExpandablePillMenu from "../components/landing/ExpandablePillMenu";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050000] text-[#ffffff] selection:bg-[#e8602e] selection:text-white relative">
      {/* 1. Cinematic Timed Cards Opening Hero Section (Sheryians Flame & Pitch Theme) */}
      <TimedCardsHero />

      {/* 2. Operational Impact Ledger (Sheryians Tabular Key Figures) */}
      <ImpactLedger />

      {/* 3. Interactive 2D Floor Plan Live Engine (Sheryians Inset Depth Card) */}
      <FloorPlanSpotlight />

      {/* 4. Three Dedicated Role Portals Breakdown (Sheryians Card Shimmer) */}
      <PortalsGrid />

      {/* 5. Multi-Track Keynotes & Stage Schedule Showcase */}
      <AgendaPreview />

      {/* 6. Verified Trade Exhibitors Showcase */}
      <ExhibitorDirectoryPreview />

      {/* 7. Enterprise Security Architecture & Technical Guarantees */}
      <SecurityCommitments />

      {/* 8. Interactive ASCII Hover Footer (vietnh1009/ASCII-generator) */}
      <AsciiFooter />

      {/* 9. Floating Expandable Segmented Pill Menu Dock (Sheryians Signature) */}
      <ExpandablePillMenu />
    </div>
  );
}
