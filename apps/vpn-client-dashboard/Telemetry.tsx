/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Download, Upload, ShieldCheck, Clock, Activity, Wifi } from "lucide-react";
import { ConnectionStatus, VpnServer, VpnProtocol } from "./types";

interface TelemetryProps {
  status: ConnectionStatus;
  activeServer: VpnServer;
  activeProtocol: VpnProtocol;
  downloadSpeed: number; // in Mbps
  uploadSpeed: number; // in Mbps
  dataReceived: number; // in MB
  dataSent: number; // in MB
  duration: number; // in seconds
}

export default function Telemetry({
  status,
  activeServer,
  activeProtocol,
  downloadSpeed,
  uploadSpeed,
  dataReceived,
  dataSent,
  duration
}: TelemetryProps) {
  const isConnected = status === ConnectionStatus.CONNECTED;

  // Format connection duration
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [
      hrs.toString().padStart(2, "0"),
      mins.toString().padStart(2, "0"),
      secs.toString().padStart(2, "0")
    ].join(":");
  };

  // Convert bytes into human readable formats
  const formatBytes = (megabytes: number) => {
    if (megabytes < 1024) {
      return `${megabytes.toFixed(2)} MB`;
    }
    return `${(megabytes / 1024).toFixed(2)} GB`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Download Metrics */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden group">
        <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
          <Download className="h-5 w-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
            Download Bandwidth
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-display font-bold text-slate-900 font-mono">
              {isConnected ? downloadSpeed.toFixed(1) : "0.0"}
            </span>
            <span className="text-xs text-slate-400 font-bold">Mbps</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1 font-mono">
            Total Rx: {formatBytes(dataReceived)}
          </span>
        </div>
        {/* Abstract mini background SVG wave */}
        <div className="absolute bottom-0 right-0 left-0 h-6 overflow-hidden opacity-[0.06]">
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full text-blue-600">
            <path
              d="M0,5 Q25,2 50,8 T100,5 L100,10 L0,10 Z"
              fill="currentColor"
              className={isConnected ? "animate-pulse" : ""}
            />
          </svg>
        </div>
      </div>

      {/* Upload Metrics */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden group">
        <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl">
          <Upload className="h-5 w-5 text-purple-600" />
        </div>
        <div className="flex-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
            Upload Bandwidth
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-display font-bold text-slate-900 font-mono">
              {isConnected ? uploadSpeed.toFixed(1) : "0.0"}
            </span>
            <span className="text-xs text-slate-400 font-bold">Mbps</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1 font-mono">
            Total Tx: {formatBytes(dataSent)}
          </span>
        </div>
        {/* Abstract mini background SVG wave */}
        <div className="absolute bottom-0 right-0 left-0 h-6 overflow-hidden opacity-[0.06]">
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full text-purple-600">
            <path
              d="M0,8 Q25,9 50,3 T100,8 L100,10 L0,10 Z"
              fill="currentColor"
              className={isConnected ? "animate-pulse" : ""}
            />
          </svg>
        </div>
      </div>

      {/* Tunnel Longevity */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden group">
        <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
          <Clock className="h-5 w-5 text-amber-600" />
        </div>
        <div className="flex-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
            Uptime Duration
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-display font-bold text-slate-900 font-mono">
              {isConnected ? formatDuration(duration) : "00:00:00"}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1 font-mono">
            Status: {isConnected ? "Secure Tunnel Active" : "Tunnel Inactive"}
          </span>
        </div>
        {/* Pulse effect */}
        {isConnected && (
          <div className="absolute top-3 right-3 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
        )}
      </div>
    </div>
  );
}
