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
          "flex flex-wrap sm:flex-nowrap items-center justify-center [perspective:1000px] relative max-w-full gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-2xl sm:rounded-full bg-sidebar/85 backdrop-blur-2xl border border-subtle shadow-2xl shadow-ink-primary/10 overflow-x-auto sm:overflow-visible no-scrollbar",
          containerClassName
        )}
      >
        {propTabs.map((tab, idx) => {
          const isSelected = active.value === tab.value;
          return (
            <button
              key={tab.value || tab.title}
              onClick={() => selectTab(idx)}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              className={cn(
                "relative px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer select-none whitespace-nowrap flex items-center justify-center gap-2",
                isSelected
                  ? "text-on-brand font-bold"
                  : "text-ink-secondary hover:text-ink-primary",
                tabClassName
              )}
              style={{
                transformStyle: "preserve-3d",
              }}
            >
              {isSelected && (
                <motion.div
                  layoutId="clickedbutton"
                  transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                  className={cn(
                    "absolute inset-0 bg-brand rounded-full shadow-lg shadow-brand/40",
                    activeTabClassName
                  )}
                />
              )}

              <span className="relative z-10 flex items-center gap-2">
                {tab.title}
                {tab.badge && (
                  <span
                    className={cn(
                      "text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold transition-colors ml-1",
                      isSelected
                        ? "bg-ink-primary/[0.09] text-ink-primary shadow-sm"
                        : "bg-ink-primary/[0.09] text-ink-secondary"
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
          className={cn("mt-10", contentClassName)}
        />
      )}
    </>
  );
};

export const FadeInDiv = ({
  className,
  tabs,
  active,
  hovering,
}: {
  className?: string;
  key?: string;
  tabs: Tab[];
  active: Tab;
  hovering?: boolean;
}) => {
  const isActive = (tab: Tab) => {
    return tab.value === active.value;
  };
  return (
    <div className="relative w-full h-full">
      {tabs.map((tab, idx) => (
        <motion.div
          key={tab.value}
          layoutId={tab.value}
          style={{
            scale: 1 - idx * 0.1,
            top: idx * 50,
            zIndex: -idx,
            opacity: idx < 3 ? 1 - idx * 0.1 : 0,
          }}
          animate={{
            y: isActive(tab) ? [0, 40, 0] : 0,
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={cn("absolute top-0 left-0 w-full h-full", className)}
        >
          {tab.content}
        </motion.div>
      ))}
    </div>
  );
};
