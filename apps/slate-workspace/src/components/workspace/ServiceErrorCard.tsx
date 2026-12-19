/**
 * ServiceErrorCard.tsx
 * Authentic Error and Recovery Card displayed when a Google Workspace API call fails.
 * Enforces NO fallback to fake/mock data and transparently renders the real API error.
 */

import React from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Key,
  ExternalLink,
  ShieldAlert,
  HelpCircle,
} from 'lucide-react';
import { GoogleServiceId } from '../../types/slate';
import { PermissionManager, SERVICE_METADATA } from '../../services/PermissionManager';

interface ServiceErrorCardProps {
  serviceId: GoogleServiceId;
  serviceTitle: string;
  errorMessage: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export const ServiceErrorCard: React.FC<ServiceErrorCardProps> = ({
  serviceId,
  serviceTitle,
  errorMessage,
  onRetry,
  isRetrying = false,
}) => {
  const serviceMeta = SERVICE_METADATA[serviceId];

  const handleGrantPermissions = async () => {
    await PermissionManager.requestServicePermission(serviceId);
    onRetry();
  };

  return (
    <div
      id={`error-card-${serviceId}`}
      className="h-full w-full flex items-center justify-center p-6 bg-[#111214] text-[#e2e2e6]"
    >
      <div className="max-w-lg w-full p-6 sm:p-8 rounded-3xl bg-[#1a1c1e] border border-[#602528] shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
        {/* Top Warning Aura */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-44 h-44 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="p-4 rounded-2xl bg-[#3f191b] border border-[#602528] text-[#f28b82] mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white mb-1">
          {serviceTitle.toUpperCase()} COULD NOT LOAD
        </h3>
        <p className="text-xs text-[#ffb4ab] mb-4 font-mono font-medium">
          Source of truth: Google Account API
        </p>

        {/* Real Error Diagnostic Box */}
        <div className="w-full text-left p-3.5 rounded-2xl bg-[#281b1c] border border-[#602528] mb-5 space-y-1.5">
          <div className="text-[11px] font-bold text-[#f28b82] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> API Error Details
          </div>
          <div className="text-xs font-mono text-[#ffdad6] leading-relaxed break-words">
            {errorMessage || 'Unknown Google API communication error.'}
          </div>
          {errorMessage.toLowerCase().includes('quota') || errorMessage.toLowerCase().includes('rate limit') ? (
            <p className="text-[11px] text-[#ffd8e4] pt-1.5 border-t border-[#602528]/60">
              Google People API enforces a 60-second read rate limit per user. Quota will automatically recover shortly.
            </p>
          ) : (
            <p className="text-[10px] text-[#c4c7c5] pt-1 border-t border-[#602528]/60">
              Slate does not silently fall back to mock data when your Google Account is connected.
            </p>
          )}
        </div>

        {/* Action Controls */}
        <div className="w-full flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={onRetry}
            disabled={isRetrying}
            className="w-full sm:flex-1 py-2.5 px-4 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
            <span>{isRetrying ? 'Retrying...' : 'Retry Google API Sync'}</span>
          </button>

          <button
            onClick={handleGrantPermissions}
            className="w-full sm:flex-1 py-2.5 px-4 rounded-full bg-[#282a2d] hover:bg-[#35373a] text-white text-xs font-semibold border border-[#444746] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Key className="w-3.5 h-3.5 text-[#a8c7fa]" />
            <span>Grant Permission</span>
          </button>
        </div>

        {/* Scope Reference */}
        {serviceMeta && (
          <div className="w-full mt-5 pt-4 border-t border-[#444746]/60 text-left">
            <div className="text-[10px] text-[#8e918f] font-semibold uppercase mb-1">
              Required Scope:
            </div>
            <div className="text-[10px] font-mono text-[#c4c7c5] truncate bg-[#282a2d] px-2.5 py-1 rounded-lg border border-[#444746]/50">
              {serviceMeta.scopes.join(', ')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
