/**
 * ServiceConnectPrompt.tsx
 * Service-first authorization banner/card rendered when a specific Google service
 * has not yet had its permissions granted by the user.
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Lock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { GoogleServiceId } from '../../types/slate';
import { PermissionManager, SERVICE_METADATA } from '../../services/PermissionManager';
import { GoogleOAuthManager } from '../../services/GoogleOAuthManager';

interface ServiceConnectPromptProps {
  serviceId: GoogleServiceId;
  icon: React.ReactNode;
  title: string;
  description: string;
  onAuthorized?: () => void;
  onOpenSetupGuide?: () => void;
}

export const ServiceConnectPrompt: React.FC<ServiceConnectPromptProps> = ({
  serviceId,
  icon,
  title,
  description,
  onAuthorized,
  onOpenSetupGuide,
}) => {
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const serviceMeta = SERVICE_METADATA[serviceId];

  const handleAuthorize = async () => {
    setIsAuthorizing(true);
    setErrorMsg(null);
    try {
      const success = await PermissionManager.requestServicePermission(serviceId);
      if (success) {
        onAuthorized?.();
      } else {
        setErrorMsg('Authorization was cancelled or not granted.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to request permission.');
    } finally {
      setIsAuthorizing(false);
    }
  };

  return (
    <div
      id={`connect-prompt-${serviceId}`}
      className="h-full flex flex-col items-center justify-center p-6 text-[#e2e2e6] bg-[#111214]"
    >
      <div className="max-w-md w-full p-8 rounded-3xl bg-[#1a1c1e] border border-[#444746] shadow-xl text-center flex flex-col items-center relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="p-4 rounded-2xl bg-[#282a2d] border border-[#444746] text-[#a8c7fa] mb-4">
          {icon}
        </div>

        <h3 className="text-lg font-bold text-white mb-2">Connect {title}</h3>
        <p className="text-xs text-[#c4c7c5] leading-relaxed mb-6">
          {description || serviceMeta?.description}
        </p>

        {errorMsg && (
          <div className="w-full mb-4 p-3 rounded-xl bg-[#370b0b] text-[#f2b8b5] border border-[#601410] text-xs flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="w-full space-y-3">
          <button
            onClick={handleAuthorize}
            disabled={isAuthorizing}
            className="w-full py-3 px-5 rounded-full bg-[#a8c7fa] hover:bg-[#c2e7ff] text-[#041e49] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow disabled:opacity-50"
          >
            {isAuthorizing ? (
              <>
                <div className="w-4 h-4 border-2 border-[#041e49] border-t-transparent rounded-full animate-spin" />
                <span>Connecting with Google...</span>
              </>
            ) : (
              <>
                <span>Connect {title}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-2 flex items-center justify-between text-[11px] text-[#8e918f]">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3" /> Least-privilege OAuth
            </span>
            {onOpenSetupGuide && (
              <button
                onClick={onOpenSetupGuide}
                className="text-[#a8c7fa] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3 h-3" /> Setup guide
              </button>
            )}
          </div>
        </div>

        {/* Required Scope Badge */}
        <div className="mt-6 pt-4 border-t border-[#444746]/60 w-full text-left">
          <div className="text-[10px] uppercase font-bold text-[#8e918f] mb-1.5">
            Requested Scopes:
          </div>
          <div className="space-y-1">
            {serviceMeta?.scopes.map((scope) => (
              <div
                key={scope}
                className="text-[10px] font-mono text-[#c4c7c5] truncate bg-[#282a2d] px-2.5 py-1 rounded-lg border border-[#444746]/50"
              >
                {scope}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
