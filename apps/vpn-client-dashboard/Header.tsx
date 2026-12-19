/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Shield, ShieldAlert, ShieldCheck, Activity, Globe } from "lucide-react";
import { ConnectionStatus, VpnServer, VpnProtocol } from "./types";

interface HeaderProps {
  status: ConnectionStatus;
  activeServer: VpnServer;
  activeProtocol: VpnProtocol;
  virtualIp: string;
}

export default function Header({ status, activeServer, activeProtocol, virtualIp }: HeaderProps) {
  const getStatusConfig = () => {
    switch (status) {
      case ConnectionStatus.CONNECTED:
        return {
          icon: <ShieldCheck className="h-5 w-5 text-emerald-600 animate-pulse" />,
          bgColor: "bg-emerald-50",
          borderColor: "border-emerald-200",
          textColor: "text-emerald-700",
          label: "SECURELY CONNECTED"
        };
      case ConnectionStatus.CONNECTING:
        return {
          icon: <Activity className="h-5 w-5 text-amber-600 animate-spin" />,
          bgColor: "bg-amber-50",
          borderColor: "border-amber-200",
          textColor: "text-amber-700",
          label: "ESTABLISHING TUNNEL..."
        };
      case ConnectionStatus.DISCONNECTING:
        return {
          icon: <Activity className="h-5 w-5 text-rose-600 animate-spin" />,
          bgColor: "bg-rose-50",
          borderColor: "border-rose-200",
          textColor: "text-rose-700",
          label: "CLOSING PORT..."
        };
      case ConnectionStatus.DISCONNECTED:
      default:
        return {
          icon: <ShieldAlert className="h-5 w-5 text-slate-400" />,
          bgColor: "bg-slate-50",
          borderColor: "border-slate-200",
          textColor: "text-slate-500",
          label: "UNSECURED"
        };
    }
  };

  const config = getStatusConfig();

  return (
    <header className="w-full flex flex-col md:flex-row items-start md:items-center justify-between border border-slate-200 bg-white shadow-sm px-6 py-4 rounded-2xl mb-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-xl">
          <Shield className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h1 className="font-display font-bold text-xl tracking-tight text-slate-900">
            Vanguard Core Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Cryptographic Virtual Tunneling Control Interface
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4 md:mt-0">
        {/* Dynamic IP Address Display */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
          <Globe className="h-3.5 w-3.5 text-slate-500" />
          <span className="text-slate-500">Virtual IP:</span>
          <span className="font-mono text-slate-800 font-medium">
            {status === ConnectionStatus.CONNECTED ? virtualIp : "—.—.—.—"}
          </span>
        </div>

        {/* Protocol badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
          <span className="text-slate-500">Protocol:</span>
          <span className="font-mono text-blue-600 font-semibold">{activeProtocol}</span>
        </div>

        {/* Connection status badge */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-bold ${config.bgColor} ${config.borderColor} ${config.textColor}`}
        >
          {config.icon}
          <span>{config.label}</span>
        </div>
      </div>
    </header>
  );
}
