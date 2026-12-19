import React, { useState } from 'react';
import { SponsoredAdData, Signal } from '../types';
import {
  Zap,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  X,
  ShieldCheck,
  Award,
  Clock,
  TrendingUp,
  Tag,
  Gift,
  Bookmark,
  CheckCircle2,
  Cpu
} from 'lucide-react';

interface AdClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  signal?: Signal | null;
  onSaveToVault?: (signal: Signal) => void;
}

export const AdClaimModal: React.FC<AdClaimModalProps> = ({
  isOpen,
  onClose,
  signal,
  onSaveToVault
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [claimed, setClaimed] = useState(false);

  if (!isOpen || !signal || !signal.metadata.sponsorData) return null;

  const sponsor = signal.metadata.sponsorData;

  const handleCopyCode = () => {
    if (sponsor.promoCode) {
      navigator.clipboard.writeText(sponsor.promoCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleClaimOffer = () => {
    setClaimed(true);
    if (onSaveToVault && signal) {
      onSaveToVault(signal);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0A0A0B]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto font-mono selection:bg-[#00F0FF] selection:text-[#0A0A0B]">
      <div className="bg-[#0F0F12] border-2 border-[#00F0FF] max-w-lg w-full p-4 sm:p-6 shadow-[0_0_35px_rgba(0,240,255,0.25)] text-xs text-[#D1D1D1] relative my-auto animate-fadeIn rounded-[10px] overflow-hidden">
        
        {/* TOP SPONSOR BADGE */}
        <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-3 mb-4">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1.5 bg-[#00F0FF]/15 border border-[#00F0FF] px-2.5 py-1 rounded-[4px]">
              <Zap className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
              <span className="text-[10px] font-bold text-[#00F0FF] uppercase tracking-widest">
                {sponsor.badgeText || 'PROMOTED // SPONSOR OFFER'}
              </span>
            </div>
            <span className="text-[9px] text-[#6A6A72] hidden sm:inline">// ID: {sponsor.campaignId || 'SP-2026'}</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[#6A6A72] hover:text-[#00F0FF] hover:bg-[#1A1A1E] transition rounded-[4px]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SPONSOR HERO HEADER */}
        <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 rounded-[8px] mb-4 relative overflow-hidden">
          <div className="flex items-start gap-3">
            {sponsor.sponsorLogo && (
              <img
                src={sponsor.sponsorLogo}
                alt={sponsor.sponsorName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-cover rounded-[6px] border border-[#00F0FF]/60 shrink-0"
              />
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-white uppercase">{sponsor.sponsorName}</h3>
                <ShieldCheck className="w-4 h-4 text-[#00F0FF]" />
              </div>
              <p className="text-[11px] text-[#00F0FF] font-bold">{sponsor.tagline}</p>
              {sponsor.category && (
                <span className="inline-block text-[9px] text-[#6A6A72] uppercase bg-[#1A1A1E] px-2 py-0.5 rounded-[4px]">
                  #{sponsor.category}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* OFFER TITLE & DESCRIPTION */}
        <div className="space-y-2 mb-4">
          <h2 className="text-base font-bold text-white leading-snug">{signal.title}</h2>
          <p className="text-xs text-[#D1D1D1] leading-relaxed">{signal.content}</p>
        </div>

        {/* PROMO CODE & DISCOUNT BOX */}
        <div className="bg-[#1A1A1E] border border-[#00F0FF]/50 p-3.5 rounded-[8px] mb-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#6A6A72] uppercase flex items-center gap-1">
              <Gift className="w-3.5 h-3.5 text-[#00F0FF]" />
              SPECIAL NETWORK BENEFIT
            </span>
            {sponsor.discountPercentage && (
              <span className="px-2 py-0.5 bg-[#00F0FF] text-[#0A0A0B] font-bold text-[10px] rounded-[4px]">
                {sponsor.discountPercentage}
              </span>
            )}
          </div>

          {sponsor.promoCode && (
            <div className="flex items-center justify-between bg-[#0A0A0B] border border-[#2A2A2E] p-2 rounded-[6px]">
              <div>
                <span className="text-[8px] text-[#6A6A72] block uppercase">PROMO CODE</span>
                <span className="text-sm font-bold font-mono text-[#00F0FF] tracking-wider">{sponsor.promoCode}</span>
              </div>
              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 bg-[#1A1A1E] border border-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B] text-[#00F0FF] font-bold text-xs transition flex items-center gap-1.5 rounded-[6px]"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'COPIED!' : 'COPY CODE'}</span>
              </button>
            </div>
          )}
        </div>

        {/* TELEMETRY STATS */}
        <div className="grid grid-cols-3 gap-2 text-center mb-5 font-mono">
          <div className="bg-[#0A0A0B] p-2 border border-[#2A2A2E] rounded-[6px]">
            <span className="text-[8px] text-[#6A6A72] block uppercase">NETWORK CLICKS</span>
            <span className="text-xs font-bold text-[#00F0FF]">{(sponsor.clicks || 5420).toLocaleString()}</span>
          </div>
          <div className="bg-[#0A0A0B] p-2 border border-[#2A2A2E] rounded-[6px]">
            <span className="text-[8px] text-[#6A6A72] block uppercase">IMPRESSIONS</span>
            <span className="text-xs font-bold text-white">{(sponsor.impressions || 120400).toLocaleString()}</span>
          </div>
          <div className="bg-[#0A0A0B] p-2 border border-[#2A2A2E] rounded-[6px]">
            <span className="text-[8px] text-[#6A6A72] block uppercase">VERIFICATION</span>
            <span className="text-xs font-bold text-[#00F0FF]">PASSED // 100%</span>
          </div>
        </div>

        {/* ACTIONS BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={handleClaimOffer}
            disabled={claimed}
            className={`flex-1 py-2.5 px-4 font-bold font-mono text-xs transition flex items-center justify-center gap-2 rounded-[6px] ${
              claimed
                ? 'bg-[#1A1A1E] text-[#00F0FF] border border-[#00F0FF]'
                : 'bg-[#00F0FF] text-[#0A0A0B] hover:bg-cyan-300'
            }`}
          >
            {claimed ? <CheckCircle2 className="w-4 h-4" /> : <Award className="w-4 h-4" />}
            <span>{claimed ? 'OFFER SAVED TO VAULT' : sponsor.callToAction}</span>
          </button>

          {sponsor.targetUrl && (
            <a
              href={sponsor.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 bg-[#1A1A1E] border border-[#2A2A2E] hover:border-[#00F0FF] text-[#D1D1D1] hover:text-[#00F0FF] text-xs font-bold transition flex items-center justify-center gap-1.5 rounded-[6px]"
            >
              <ExternalLink className="w-4 h-4 text-[#00F0FF]" />
              <span>VISIT SPONSOR SITE</span>
            </a>
          )}
        </div>

        {/* FOOTER */}
        <div className="mt-4 pt-2.5 border-t border-[#2A2A2E] flex items-center justify-between text-[9px] text-[#6A6A72]">
          <span>SLATE OS SPONSORED SIGNAL // VERIFIED TELEMETRY</span>
          <button onClick={onClose} className="hover:text-white underline">
            CLOSE WINDOW
          </button>
        </div>
      </div>
    </div>
  );
};
