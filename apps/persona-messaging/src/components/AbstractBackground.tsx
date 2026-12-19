import React from 'react';

export const AbstractBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-black">
      {/* 1. Pure Solid Black Base */}
      <div className="absolute inset-0 bg-black" />

      {/* 2. Very Subtle Monochrome Ambient Atmospheric Lighting */}
      <div className="absolute top-0 left-0 right-0 h-[400px] bg-gradient-to-b from-white/[0.04] via-white/[0.01] to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-[300px] bg-gradient-to-t from-white/[0.03] to-transparent" />

      {/* 3. Linear Grid Accent Lines (Pure White Monochrome) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.06] stroke-white fill-none" preserveAspectRatio="none">
        <path d="M-100,200 L2000,200" strokeWidth="1" strokeDasharray="6,8" />
        <path d="M-100,600 L2000,600" strokeWidth="1" strokeDasharray="6,8" />
        <path d="M400,-100 L400,2000" strokeWidth="1" strokeDasharray="4,8" />
        <path d="M1200,-100 L1200,2000" strokeWidth="1" strokeDasharray="4,8" />
      </svg>

      {/* 4. Fine Linear Grid Background Texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30" />

      {/* 5. Subtle Refractive Noise Texture */}
      <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay bg-repeat bg-[linear-gradient(to_right,#fff_1px,transparent_1px)] bg-[size:16px_16px]" />
    </div>
  );
};
