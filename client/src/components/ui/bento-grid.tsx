import React from "react";
import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4 max-w-7xl mx-auto auto-rows-[14rem] sm:auto-rows-[15rem] md:auto-rows-[16rem]",
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
  onClick,
  isSelected,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  isSelected?: boolean;
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "row-span-1 rounded-xl group/bento hover:shadow-2xl transition-all duration-200 shadow-input dark:shadow-none p-3.5 sm:p-4 bg-[#16181b]/70 border border-white/[0.08] justify-between flex flex-col space-y-3 cursor-pointer select-none relative overflow-hidden backdrop-blur-xl",
        isSelected
          ? "ring-2 ring-[#c86142] shadow-xl shadow-[#c86142]/25 scale-[1.01] border-[#c86142]/60 bg-[#1c1d22]/90"
          : "hover:border-white/[0.18] hover:bg-[#1a1c20]/80 hover:scale-[1.008]",
        className
      )}
    >
      {header}
      <div className="transition duration-200 group-hover/bento:translate-x-1 z-10">
        <div className="flex items-center justify-between mb-1.5">
          {icon}
        </div>
        <div className="font-sans font-bold text-[#f4f1eb] tracking-tight text-xs sm:text-sm mb-1">
          {title}
        </div>
        <div className="font-sans text-[11px] sm:text-xs font-normal text-[#a19d95] leading-relaxed">
          {description}
        </div>
      </div>
    </div>
  );
};
