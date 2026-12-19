/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Shield, ToggleLeft, ToggleRight, Radio, Skull, ShieldAlert, CheckCircle, Ban, History } from "lucide-react";
import { VpnProtocol, BlockedTracker } from "./types";
import { PROTOCOLS_METADATA } from "./data";

interface FeaturesProps {
  activeProtocol: VpnProtocol;
  onChangeProtocol: (protocol: VpnProtocol) => void;
  killSwitch: boolean;
  onToggleKillSwitch: () => void;
  threatShield: boolean;
  onToggleThreatShield: () => void;
  blockedTrackers: BlockedTracker[];
  isConnected: boolean;
}

export default function Features({
  activeProtocol,
  onChangeProtocol,
  killSwitch,
  onToggleKillSwitch,
  threatShield,
  onToggleThreatShield,
  blockedTrackers,
  isConnected
}: FeaturesProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Left: Security Toggles & Protocols */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-blue-600" />
            <h2 className="font-display font-bold text-base text-slate-900">
              Security & Tunnel Controls
            </h2>
          </div>

          {/* Kill Switch Toggle */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between mb-4 hover:border-slate-300 transition-all">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 mt-0.5 shrink-0">
                <Skull className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Hardwired Kill Switch
                </span>
                <p className="text-[10px] text-slate-500 max-w-[240px] mt-0.5 leading-relaxed">
                  Terminates all internet access immediately if the VPN connection drops unexpectedly, preventing leakage.
                </p>
              </div>
            </div>
            <button
              onClick={onToggleKillSwitch}
              className="text-slate-300 hover:text-slate-500 transition-colors cursor-pointer"
            >
              {killSwitch ? (
                <ToggleRight className="h-10 w-10 text-rose-600" />
              ) : (
                <ToggleLeft className="h-10 w-10 text-slate-300" />
              )}
            </button>
          </div>

          {/* Threat Shield Toggle */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between hover:border-slate-300 transition-all">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600 mt-0.5 shrink-0">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Ad & Tracker Threat Shield
                </span>
                <p className="text-[10px] text-slate-500 max-w-[240px] mt-0.5 leading-relaxed">
                  Filters outgoing DNS packets. Intercepts and drops known advertisement domains, analytical scripts, and web malware.
                </p>
              </div>
            </div>
            <button
              onClick={onToggleThreatShield}
              className="text-slate-300 hover:text-slate-500 transition-colors cursor-pointer"
            >
              {threatShield ? (
                <ToggleRight className="h-10 w-10 text-emerald-600" />
              ) : (
                <ToggleLeft className="h-10 w-10 text-slate-300" />
              )}
            </button>
          </div>
        </div>

        {/* Protocol Selector Section */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
            Cryptographic Protocol
          </span>
          <div className="grid grid-cols-3 gap-2">
            {Object.values(VpnProtocol).map((proto) => {
              const meta = PROTOCOLS_METADATA[proto];
              const isSelected = activeProtocol === proto;
              return (
                <button
                  key={proto}
                  onClick={() => onChangeProtocol(proto)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 border-blue-200 text-blue-700 font-bold shadow-sm shadow-blue-50"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-500 text-xs"
                  }`}
                >
                  <Radio className={`h-3.5 w-3.5 mx-auto mb-1 ${isSelected ? "text-blue-600" : "text-slate-400"}`} />
                  <span className="text-xs block">{meta.name}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-600 mt-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <strong>{PROTOCOLS_METADATA[activeProtocol].tagline}:</strong> {PROTOCOLS_METADATA[activeProtocol].description}
          </p>
        </div>
      </div>

      {/* Right: Threat Shield Live Logs */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col h-[340px]">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <Ban className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display font-bold text-base text-slate-900">
              Threat Shield Interceptor
            </h2>
          </div>
          {threatShield && isConnected && (
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold animate-pulse">
              PROTECTING
            </span>
          )}
        </div>

        {/* Logging screen */}
        <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-[10px] overflow-y-auto space-y-1.5 flex flex-col-reverse">
          {!threatShield ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <ShieldAlert className="h-8 w-8 text-slate-400 mb-2" />
              <span className="text-slate-500 font-bold text-xs">Threat Shield Disabled</span>
              <p className="text-[10px] text-slate-400 max-w-[200px] mt-1 font-sans leading-relaxed">
                Enable Threat Shield in security controls to filter malicious domains and tracking scripts.
              </p>
            </div>
          ) : !isConnected ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <History className="h-8 w-8 text-slate-400 mb-2" />
              <span className="text-slate-500 font-bold text-xs">Waiting for Tunnel Connection</span>
              <p className="text-[10px] text-slate-400 max-w-[200px] mt-1 font-sans leading-relaxed">
                Connection logs and intercepted tracker requests will populate here once securely connected.
              </p>
            </div>
          ) : blockedTrackers.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <CheckCircle className="h-8 w-8 text-emerald-500/50 mb-2 animate-bounce" />
              <span className="text-slate-500 font-bold text-xs">Analyzing Packets...</span>
              <p className="text-[10px] text-slate-400 max-w-[200px] mt-1 font-sans leading-relaxed">
                No tracking cookies or malicious DNS queries intercepted yet. Browsing safely!
              </p>
            </div>
          ) : (
            // Outputting blocked trackers
            <div className="space-y-1">
              {blockedTrackers.map((tracker) => (
                <div key={tracker.id} className="flex items-start gap-1 py-1 border-b border-slate-100 last:border-0">
                  <span className="text-rose-600 font-bold uppercase shrink-0">
                    [{tracker.category}]
                  </span>
                  <span className="text-slate-400 font-mono shrink-0">
                    {tracker.timestamp}
                  </span>
                  <span className="text-slate-600 break-all font-sans text-[11px]">
                    Blocked query to: <span className="text-rose-700 font-mono font-medium bg-rose-50 border border-rose-100 px-1 py-0.5 rounded text-[10px]">{tracker.url}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
