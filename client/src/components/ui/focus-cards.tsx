"use client";
import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWifi,
  faQrcode,
  faCircleCheck,
  faShieldHalved,
  faArrowRight,
  faLock,
  faIdBadge,
} from "@fortawesome/free-solid-svg-icons";

export type FocusCardData = {
  id: string;
  title: string;
  role: string;
  holder: string;
  company: string;
  avatar: string;
  src: string;
  color: string;
  nfcEnclave: string;
  qrSeed: string;
  perks: string[];
  stats: { speed: string; clearances: number; quota: string };
};

export const FocusCard = React.memo(
  ({
    card,
    index,
    hovered,
    setHovered,
    isSelected,
    onSelect,
  }: {
    card: FocusCardData;
    index: number;
    hovered: number | null;
    setHovered: React.Dispatch<React.SetStateAction<number | null>>;
    isSelected?: boolean;
    onSelect?: () => void;
  }) => {
    const isHovered = hovered === index;
    const isOtherHovered = hovered !== null && !isHovered;

    return (
      <div
        onMouseEnter={() => setHovered(index)}
        onMouseLeave={() => setHovered(null)}
        onClick={onSelect}
        className={cn(
          "relative h-[480px] sm:h-[510px] rounded-3xl overflow-hidden transition-all duration-300 ease-out cursor-pointer select-none border border-subtle bg-sidebar/90 shadow-2xl flex flex-col justify-between p-6",
          isOtherHovered && "blur-[3px] opacity-40 scale-[0.98]",
          isHovered && "scale-[1.02] shadow-[0_24px_60px_rgb(var(--rgb-text-primary)/0.09)]",
          isSelected && "ring-2 ring-brand border-brand/60"
        )}
        style={{
          boxShadow: isHovered ? `0 20px 50px ${card.color}25` : undefined,
          borderColor: isHovered ? `${card.color}80` : undefined,
        }}
      >
        {/* Background Image with Dark Vignette Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={card.src}
            alt={card.title}
            loading="lazy"
            decoding="async"
            className={cn(
              "object-cover w-full h-full transition-transform duration-700 ease-out",
              isHovered ? "scale-110" : "scale-100"
            )}
          />
          {/* Deep dark gradient overlay so text remains 100% legible */}
          <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/90 to-surface-deep/75" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:16px_16px]" />
        </div>

        {/* Top Header: Brand OS + NFC Tag + Tier Badge */}
        <div className="relative z-10">
          <div className="flex items-center justify-between pb-3.5 border-b border-subtle/75">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: card.color }}
              />
              <span className="font-display font-bold text-xs tracking-tight text-ink-primary">
                EventSphere<span style={{ color: card.color }}>OS</span>
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface/90 backdrop-blur-md border border-subtle text-[10px] font-mono text-ink-secondary">
              <FontAwesomeIcon icon={faWifi} className="text-[9px]" style={{ color: card.color }} />
              <span>{card.nfcEnclave}</span>
            </div>
          </div>

          {/* Attendee Profile Section with Avatar */}
          <div className="flex items-center gap-3.5 mt-5">
            <div className="relative shrink-0">
              <img
                src={card.avatar}
                alt={card.holder}
                loading="lazy"
                decoding="async"
                className="w-12 h-12 rounded-2xl object-cover border-2 border-subtle shadow-xl"
              />
              <span
                className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border border-surface-deep flex items-center justify-center text-[7px] text-on-sage"
                style={{ backgroundColor: card.color }}
              >
                <FontAwesomeIcon icon={faCircleCheck} />
              </span>
            </div>

            <div className="overflow-hidden">
              <h4 className="text-sm sm:text-base font-bold font-display text-ink-primary truncate">
                {card.holder}
              </h4>
              <span className="block text-xs font-mono font-medium truncate" style={{ color: card.color }}>
                {card.title}
              </span>
              <span className="block text-[11px] text-ink-secondary font-mono truncate">
                {card.company}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Dynamic QR Cryptography Badge */}
        <div className="relative z-10 my-4 p-3.5 rounded-2xl bg-surface-deep/85 backdrop-blur-md border border-subtle/75 flex items-center justify-between gap-3">
          <div className="shrink-0 p-1.5 rounded-xl bg-white flex items-center justify-center shadow-lg">
            <FontAwesomeIcon icon={faQrcode} className="w-12 h-12 text-[#282c20]" />
          </div>

          <div className="flex flex-col justify-between text-left text-xs font-mono">
            <div className="flex items-center gap-1 text-[10px] text-ink-secondary">
              <FontAwesomeIcon icon={faLock} className="text-[9px]" style={{ color: card.color }} />
              <span>DYNAMIC TOKEN</span>
            </div>
            <span className="text-ink-primary font-bold text-xs truncate">
              {card.qrSeed}
            </span>
            <span className="text-[10px] text-brand-deep font-semibold mt-0.5">
              Revolving SHA-256
            </span>
          </div>
        </div>

        {/* Bottom: Zone Clearances & Turnstile Speed */}
        <div className="relative z-10">
          <div className="text-[10px] font-mono uppercase tracking-wider text-ink-secondary mb-2 font-semibold">
            Clearances:
          </div>
          <div className="space-y-1.5 text-[11px] font-mono">
            {card.perks.slice(0, 3).map((perk, i) => (
              <div key={i} className="flex items-center gap-2 text-ink-primary/90">
                <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-[10px] shrink-0" />
                <span className="truncate">{perk}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-subtle/75 flex items-center justify-between text-[10px] font-mono text-ink-secondary">
            <span className="tracking-widest">||| |||| | |||||</span>
            <span className="font-bold font-mono" style={{ color: card.color }}>
              {card.stats.speed} Verification
            </span>
          </div>
        </div>
      </div>
    );
  }
);

FocusCard.displayName = "FocusCard";

export function FocusCards({
  cards,
  activeId,
  onSelect,
}: {
  cards: FocusCardData[];
  activeId?: string;
  onSelect?: (card: FocusCardData) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto w-full">
      {cards.map((card, index) => (
        <FocusCard
          key={card.id}
          card={card}
          index={index}
          hovered={hovered}
          setHovered={setHovered}
          isSelected={activeId === card.id}
          onSelect={() => onSelect && onSelect(card)}
        />
      ))}
    </div>
  );
}
