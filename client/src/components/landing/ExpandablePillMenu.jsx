import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Compass, Layers } from "lucide-react";

export default function ExpandablePillMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { label: "EXPOS", href: "#expos" },
    { label: "FLOOR PLAN", href: "#floorplan" },
    { label: "PORTALS", href: "#portals" },
    { label: "SCHEDULE", href: "#agenda" },
    { label: "EXHIBITORS", href: "#exhibitors" },
    { label: "SECURITY", href: "#security" },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      <motion.div
        layout
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="flex items-center rounded-full bg-[#0c0c0c]/90 backdrop-blur-md border border-[#302c2a] shadow-2xl p-1.5"
      >
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.button
              key="closed-pill"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold tracking-wider text-white uppercase cursor-pointer hover:text-[#e8602e] transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#e8602e]" />
              <span>EXPLORE</span>
              <span className="w-2 h-2 rounded-full bg-[#e8602e] animate-pulse shadow-[0_0_8px_#e8602e]" />
            </motion.button>
          ) : (
            <motion.div
              key="expanded-dock"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center gap-1 sm:gap-2 px-2"
            >
              {links.map((link, idx) => (
                <a
                  key={idx}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="px-2.5 py-1 text-[11px] font-mono font-semibold tracking-wider text-[#9b9999] hover:text-[#e8602e] transition-colors uppercase whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#140d0a] text-[#ffffff] text-[10px] font-mono uppercase font-bold hover:bg-[#210b06] border border-[#302c2a] transition-colors ml-1 cursor-pointer"
              >
                <span>CLOSE</span>
                <X className="w-3 h-3 text-[#e8602e]" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
