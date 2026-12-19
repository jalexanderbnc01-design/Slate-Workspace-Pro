import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

interface SystemScanOverlayProps {
  onComplete: () => void;
  density: number;
  syncIndex: number;
  activeTab: string;
}

export default function SystemScanOverlay({
  onComplete,
  density,
  syncIndex,
  activeTab
}: SystemScanOverlayProps) {
  // Automatically close scan after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-50 pointer-events-none overflow-hidden select-none"
      >
        {/* Darkened sensory balance background overlay with custom scanning light */}
        <div className="absolute inset-0 bg-[#080809]/35 backdrop-blur-[1px]" />

        {/* Dynamic sweeping laser scanline beam */}
        <motion.div
          initial={{ y: "-10vh" }}
          animate={{ y: "110vh" }}
          transition={{ duration: 2.8, ease: "easeInOut" }}
          className="absolute left-0 right-0 h-[4px] bg-gradient-to-r from-transparent via-[#32CD32] to-transparent shadow-[0_0_25px_#32CD32,0_0_8px_#32CD32] z-10"
        />

        {/* Concentric expanding sweep circle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 4.5, opacity: [0, 0.5, 0] }}
            transition={{ duration: 2.8, ease: "easeOut" }}
            className="w-96 h-96 rounded-full border border-[#32CD32] shadow-[0_0_50px_rgba(50,205,50,0.15)]"
          />
        </div>

        {/* Technical Hud labels */}
        <div className="absolute inset-x-8 top-16 flex justify-between text-[10px] text-[#32CD32] font-mono tracking-widest uppercase z-20">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col gap-1 border-l-2 border-[#32CD32] pl-3 py-1 bg-[#080809]/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]"
          >
            <span className="font-bold">// MESH STABILITY COGNITION</span>
            <span className="text-white/60">ACTIVE_TAB: {activeTab.toUpperCase()}</span>
            <span className="text-[#666]">COORDS: 35.6895° N, 139.6917° E</span>
          </motion.div>

          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col gap-1 border-r-2 border-[#32CD32] pr-3 py-1 text-right bg-[#080809]/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]"
          >
            <span className="font-bold">// DENSITY ALIGNMENT INDEX</span>
            <span className="text-[#32CD32]">METRIC_DENSITY: {density}%</span>
            <span className="text-white/60">SYNC_INDEX: {syncIndex.toFixed(1)} Hz</span>
          </motion.div>
        </div>

        {/* Technical Bottom labels */}
        <div className="absolute inset-x-8 bottom-16 flex justify-between text-[10px] text-[#32CD32] font-mono tracking-widest uppercase z-20">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col gap-1 border-l-2 border-sky-400 pl-3 py-1 text-sky-400 bg-[#080809]/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]"
          >
            <span className="font-bold">// GEOMETRIC WIREFRAME MATRIX</span>
            <span className="text-white/60">INTEGRITY OVERLAY: NOMINAL</span>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col gap-1 border-r-2 border-[#32CD32] pr-3 py-1 text-right bg-[#080809]/80 backdrop-blur-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]"
          >
            <span className="font-bold text-[#32CD32]">// SYSTEM STATUS: NOMINAL</span>
            <span className="text-white/60">0xF3E8A0 // CALIBRATION: OK</span>
          </motion.div>
        </div>

        {/* Symmetrical Central Gauge Interface Overlay (SVG) */}
        <svg className="absolute inset-0 w-full h-full stroke-[#32CD32]/20 stroke-[1]" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          {/* Main Corner Framing brackets */}
          <path d="M 40,80 L 40,40 L 80,40" fill="none" className="stroke-[#32CD32]/60 stroke-2" />
          <path d="M 960,80 L 960,40 L 920,40" fill="none" className="stroke-[#32CD32]/60 stroke-2" />
          <path d="M 40,920 L 40,960 L 80,960" fill="none" className="stroke-[#32CD32]/60 stroke-2" />
          <path d="M 960,920 L 960,960 L 920,960" fill="none" className="stroke-[#32CD32]/60 stroke-2" />

          {/* Symmetrical crossed diagonal wireframe rays */}
          <line x1="100" y1="100" x2="900" y2="900" className="stroke-[#32CD32]/10" />
          <line x1="900" y1="100" x2="100" y2="900" className="stroke-[#32CD32]/10" />

          {/* Symmetrical dividing axis lines */}
          <line x1="500" y1="50" x2="500" y2="950" strokeDasharray="5,5" className="stroke-[#32CD32]/25" />
          <line x1="50" y1="500" x2="950" y2="500" strokeDasharray="5,5" className="stroke-[#32CD32]/25" />

          {/* Intricate concentric circles wireframes */}
          <circle cx="500" cy="500" r="100" fill="none" className="stroke-[#32CD32]/10" />
          <circle cx="500" cy="500" r="220" fill="none" className="stroke-[#32CD32]/15" />
          <circle cx="500" cy="500" r="350" fill="none" className="stroke-[#32CD32]/20 stroke-[1.5]" />
          <circle cx="500" cy="500" r="450" fill="none" strokeDasharray="8,4" className="stroke-[#32CD32]/25" />

          {/* Inner tick gauge marks on circle */}
          <g transform="translate(500,500)" className="stroke-[#32CD32]/30 text-[8px] fill-[#32CD32]/50 font-mono">
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = Math.cos(angle) * 350;
              const y1 = Math.sin(angle) * 350;
              const x2 = Math.cos(angle) * 370;
              const y2 = Math.sin(angle) * 370;
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} />
                  <text
                    x={Math.cos(angle) * 395}
                    y={Math.sin(angle) * 395 + 3}
                    textAnchor="middle"
                    className="stroke-none"
                  >
                    {i * 30}°
                  </text>
                </g>
              );
            })}
          </g>

          {/* Faint fine subdivision wireframe grid */}
          <g className="stroke-[#32CD32]/5">
            {Array.from({ length: 9 }).map((_, i) => {
              const pos = 100 + i * 100;
              return (
                <React.Fragment key={i}>
                  {/* Vertical line */}
                  <line x1={pos} y1="50" x2={pos} y2="950" />
                  {/* Horizontal line */}
                  <line x1="50" y1={pos} x2="950" y2={pos} />
                </React.Fragment>
              );
            })}
          </g>

          {/* Glowing node intersections */}
          <g className="fill-[#32CD32]">
            <circle cx="500" cy="100" r="3" className="animate-pulse" />
            <circle cx="500" cy="900" r="3" className="animate-pulse" />
            <circle cx="100" cy="500" r="3" className="animate-pulse" />
            <circle cx="900" cy="500" r="3" className="animate-pulse" />
            <circle cx="500" cy="500" r="4" />
          </g>
        </svg>

        {/* Center rotating hud scope overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="w-[500px] h-[500px] rounded-full border border-dashed border-[#32CD32]/10 flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="w-[300px] h-[300px] rounded-full border border-[#32CD32]/15 border-t-2 border-b-2"
            />
          </motion.div>
        </div>

        {/* Center calibrating text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#0C0C0D] border-2 border-[#32CD32] p-5 px-8 font-mono rounded shadow-[0_0_30px_rgba(50,205,50,0.3)] text-center max-w-sm"
          >
            <div className="flex items-center justify-center gap-3 text-[#32CD32] font-bold text-sm tracking-widest uppercase">
              <span className="w-2.5 h-2.5 bg-[#32CD32] rounded-full animate-ping" />
              SOLAR_GRID_SCANNING
            </div>
            <p className="text-[10px] text-white/70 mt-3 uppercase tracking-wider leading-relaxed">
              Analyzing geometric vector subdivisions...
            </p>
            <div className="mt-4 flex gap-1 h-1.5 bg-[#141415] rounded overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.8, ease: "easeInOut" }}
                className="bg-gradient-to-r from-sky-500 to-[#32CD32] h-full"
              />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
