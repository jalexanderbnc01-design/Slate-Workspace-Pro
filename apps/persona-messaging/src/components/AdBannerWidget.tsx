import React, { useState } from 'react';
import { SponsoredAdData } from '../types';
import {
  Zap,
  ExternalLink,
  ShieldCheck,
  Tag,
  Gift,
  ChevronRight,
  Info,
  X
} from 'lucide-react';

interface AdBannerWidgetProps {
  onOpenAdClaim?: (sponsorData: SponsoredAdData) => void;
  className?: string;
}

export const sampleAds: SponsoredAdData[] = [
  {
    sponsorName: 'NVIDIA Omniverse Cloud',
    sponsorLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
    tagline: 'RTX 4090 Spatial Cloud Workstations for Slate OS Developers',
    callToAction: 'CLAIM $500 GPU CREDITS',
    targetUrl: 'https://nvidia.com/omniverse',
    badgeText: 'PROMOTED // SPONSOR',
    promoCode: 'SLATE_RTX_2026',
    campaignId: 'NV-2026-SLATE-CAD',
    impressions: 148200,
    clicks: 8420,
    discountPercentage: '$500 FREE CREDIT',
    category: 'CLOUD GPU INFRASTRUCTURE'
  },
  {
    sponsorName: 'Leica Geosystems BLK360',
    sponsorLogo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=250&q=80',
    tagline: 'Sub-Millimeter 3D Point Cloud Scanning Systems for Drone & Mobile Surveyors',
    callToAction: 'REQUEST FREE DEMO KIT',
    targetUrl: 'https://leica-geosystems.com/blk360',
    badgeText: 'PROMOTED // SPONSOR',
    promoCode: 'LEICA_SLATE_SCAN',
    campaignId: 'LEICA-BLK-2026',
    impressions: 92400,
    clicks: 5210,
    discountPercentage: '15% OFF HARDWARE',
    category: 'SURVEYING HARDWARE'
  },
  {
    sponsorName: 'Autodesk Quantum BIM Engine',
    sponsorLogo: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=250&q=80',
    tagline: 'AI Finite Element Stress & Finite Mesh Compiler for CAD Projects',
    callToAction: 'START 30-DAY CLOUD TRIAL',
    targetUrl: 'https://autodesk.com',
    badgeText: 'PROMOTED // SPONSOR',
    promoCode: 'AUTODESK_SLATE_BIM',
    campaignId: 'ADSK-BIM-2026',
    impressions: 112000,
    clicks: 6800,
    discountPercentage: '30 DAYS FREE',
    category: 'CAD / BIM SOFTWARE'
  }
];

export const AdBannerWidget: React.FC<AdBannerWidgetProps> = ({
  onOpenAdClaim,
  className = ''
}) => {
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const currentAd = sampleAds[currentAdIndex];

  const handleNextAd = () => {
    setCurrentAdIndex((prev) => (prev + 1) % sampleAds.length);
  };

  return (
    <div className={`bg-[#0A0A0B] border-2 border-[#00F0FF]/60 p-3.5 rounded-[8px] font-mono shadow-[0_0_20px_rgba(0,240,255,0.15)] relative overflow-hidden ${className}`}>
      
      {/* BACKGROUND GRID HUD */}
      <div className="absolute top-0 right-0 p-1 text-[8px] text-[#00F0FF]/20 font-mono select-none">
        SPONSOR_NODE // AD_SYS
      </div>

      {/* HEADER BADGE */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#2A2A2E]">
        <div className="flex items-center space-x-1.5">
          <Zap className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
          <span className="text-[10px] font-bold text-[#00F0FF] uppercase tracking-wider">
            {currentAd.badgeText}
          </span>
        </div>
        
        <div className="flex items-center space-x-1.5">
          <button
            onClick={handleNextAd}
            className="text-[9px] text-[#6A6A72] hover:text-[#00F0FF] transition flex items-center gap-0.5"
            title="Next Ad"
          >
            <span>NEXT</span>
            <ChevronRight className="w-3 h-3" />
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="text-[#6A6A72] hover:text-white transition p-0.5"
            title="Dismiss Ad"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SPONSOR CONTENT BODY */}
      <div className="flex items-start gap-3">
        {currentAd.sponsorLogo && (
          <img
            src={currentAd.sponsorLogo}
            alt={currentAd.sponsorName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 object-cover rounded-[6px] border border-[#00F0FF] shrink-0"
          />
        )}
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h4 className="text-xs font-bold text-white truncate">{currentAd.sponsorName}</h4>
            <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />
          </div>
          <p className="text-[10px] text-[#D1D1D1] leading-tight line-clamp-2">{currentAd.tagline}</p>
        </div>
      </div>

      {/* CALL TO ACTION BUTTON */}
      <div className="mt-3 pt-2 border-t border-[#2A2A2E] flex items-center justify-between gap-2">
        {currentAd.discountPercentage && (
          <span className="px-2 py-0.5 bg-[#00F0FF]/20 border border-[#00F0FF] text-[#00F0FF] font-bold text-[9px] rounded-[4px] shrink-0">
            {currentAd.discountPercentage}
          </span>
        )}

        <button
          onClick={() => onOpenAdClaim && onOpenAdClaim(currentAd)}
          className="flex-1 py-1.5 px-3 bg-[#00F0FF] text-[#0A0A0B] font-bold text-[11px] hover:bg-cyan-300 transition flex items-center justify-center gap-1 rounded-[6px]"
        >
          <span>{currentAd.callToAction}</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
