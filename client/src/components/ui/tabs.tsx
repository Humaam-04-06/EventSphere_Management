"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export type Tab = {
  title: string;
  value: string;
  content?: string | React.ReactNode | any;
  badge?: string;
  icon?: any;
};

export const Tabs = ({
  tabs: propTabs,
  containerClassName,
  activeTabClassName,
  tabClassName,
  contentClassName,
  onTabChange,
}: {
  tabs: Tab[];
  containerClassName?: string;
  activeTabClassName?: string;
  tabClassName?: string;
  contentClassName?: string;
  onTabChange?: (tab: Tab) => void;
}) => {
  const [active, setActive] = useState<Tab>(propTabs[0]);
  const [tabs, setTabs] = useState<Tab[]>(propTabs);
  const [hovering, setHovering] = useState(false);

  const selectTab = (idx: number) => {
    const newTabs = [...propTabs];
    const selectedTab = newTabs.splice(idx, 1);
    newTabs.unshift(selectedTab[0]);
    setTabs(newTabs);
    setActive(selectedTab[0]);
    if (onTabChange) onTabChange(selectedTab[0]);
  };

  return (
    <>
      <div
        className={cn(
          "flex flex-wrap sm:flex-nowrap items-center justify-center relative max-w-full w-full gap-1.5 sm:gap-2 p-1.5 rounded-2xl sm:rounded-full bg-[#16181b]/70 backdrop-blur-2xl border border-white/[0.08] no-scrollbar overflow-hidden",
          containerClassName
        )}
      >
        {propTabs.map((tab, idx) => {
          const isSelected = active.value === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => selectTab(idx)}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              className={cn(
                "relative px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer select-none whitespace-nowrap flex items-center gap-1.5 sm:gap-2",
                isSelected
                  ? "text-[#f4f1eb]"
                  : "text-[#a19d95] hover:text-[#f4f1eb]",
                tabClassName
              )}
            >
              {isSelected && (
                <motion.div
                  layoutId="clickedbutton"
                  transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
                  className={cn(
                    "absolute inset-0 bg-[#c86142] rounded-full shadow-lg shadow-[#c86142]/30",
                    activeTabClassName
                  )}
                />
              )}

              <span className="relative z-10 flex items-center gap-2">
                {tab.title}
                {tab.badge && (
                  <span
                    className={cn(
                      "text-[10px] font-mono px-2 py-0.5 rounded-full",
                      isSelected
                        ? "bg-black/30 text-white"
                        : "bg-[#222428] text-[#a19d95]"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {active.content && (
        <FadeInDiv
          tabs={tabs}
          active={active}
          key={active.value}
          hovering={hovering}
          className={cn("mt-8", contentClassName)}
        />
      )}
    </>
  );
};

export const FadeInDiv = ({
  className,
  tabs,
}: {
  className?: string;
  tabs: Tab[];
  active: Tab;
  hovering?: boolean;
}) => {
  const activeTab = tabs[0];
  return (
    <motion.div
      key={activeTab.value}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("w-full", className)}
    >
      {activeTab.content}
    </motion.div>
  );
};
