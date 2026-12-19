/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Power, Shield, ShieldCheck, ShieldAlert, Laptop, Lock, Unlock, 
  Server, Globe, ChevronRight, Activity, ArrowRight, Zap, RefreshCw, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { ConnectionStatus, VpnServer, VpnProtocol, BlockedTracker } from "./types";
import { DEFAULT_SERVERS, TRACKER_SAMPLES, TRACKER_CATEGORIES } from "./data";

import Header from "./Header";
import ServerList from "./ServerList";
import Telemetry from "./Telemetry";
import Features from "./Features";
import SpeedTest from "./SpeedTest";

export default function App() {
  // VPN State
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [activeServer, setActiveServer] = useState<VpnServer>(DEFAULT_SERVERS[0]);
  const [activeProtocol, setActiveProtocol] = useState<VpnProtocol>(VpnProtocol.WIREGUARD);
  const [virtualIp, setVirtualIp] = useState<string>(DEFAULT_SERVERS[0].ip);
  
  // Telemetry variables
  const [downloadSpeed, setDownloadSpeed] = useState<number>(0);
  const [uploadSpeed, setUploadSpeed] = useState<number>(0);
  const [dataReceived, setDataReceived] = useState<number>(0); // MB
  const [dataSent, setDataSent] = useState<number>(0); // MB
  const [duration, setDuration] = useState<number>(0); // seconds

  // Features
  const [killSwitch, setKillSwitch] = useState<boolean>(true);
  const [threatShield, setThreatShield] = useState<boolean>(true);
  const [blockedTrackers, setBlockedTrackers] = useState<BlockedTracker[]>([]);

  // Timers and Refs
  const telemetryInterval = useRef<NodeJS.Timeout | null>(null);
  const trackerTimeout = useRef<NodeJS.Timeout | null>(null);

  // Generate a random virtual IP address based on country prefix
  const generateVirtualIp = (server: VpnServer) => {
    const parts = server.ip.split(".");
    // Change last two octets to simulate secure NAT allocation
    const lastOctet = Math.floor(Math.random() * 254) + 1;
    const thirdOctet = Math.floor(Math.random() * 254) + 1;
    return `${parts[0]}.${parts[1]}.${thirdOctet}.${lastOctet}`;
  };

  // Connection Handler
  const handleToggleConnection = () => {
    if (status === ConnectionStatus.CONNECTED) {
      // Disconnecting sequence
      setStatus(ConnectionStatus.DISCONNECTING);
      
      setTimeout(() => {
        setStatus(ConnectionStatus.DISCONNECTED);
        setDownloadSpeed(0);
        setUploadSpeed(0);
      }, 1200);
    } else if (status === ConnectionStatus.DISCONNECTED) {
      // Connecting sequence
      setStatus(ConnectionStatus.CONNECTING);
      
      setTimeout(() => {
        setStatus(ConnectionStatus.CONNECTED);
        setVirtualIp(generateVirtualIp(activeServer));
        // Seed base data traffic slightly so it is not blank
        setDataReceived((prev) => (prev === 0 ? parseFloat((Math.random() * 15 + 5).toFixed(2)) : prev));
        setDataSent((prev) => (prev === 0 ? parseFloat((Math.random() * 5 + 1).toFixed(2)) : prev));
      }, 1800);
    }
  };

  // Select Server Handler
  const handleSelectServer = (server: VpnServer) => {
    if (activeServer.id === server.id) return;

    setActiveServer(server);

    // If currently connected, perform an automatic hot reconnect sequence
    if (status === ConnectionStatus.CONNECTED) {
      setStatus(ConnectionStatus.DISCONNECTING);
      setTimeout(() => {
        setStatus(ConnectionStatus.CONNECTING);
        setTimeout(() => {
          setVirtualIp(generateVirtualIp(server));
          setStatus(ConnectionStatus.CONNECTED);
        }, 1500);
      }, 1000);
    } else {
      // If disconnected, just change the virtual IP placeholder
      setVirtualIp(server.ip);
    }
  };

  // Handle Protocol Switch
  const handleChangeProtocol = (proto: VpnProtocol) => {
    setActiveProtocol(proto);
    
    // If connected, simulate a fast cryptographic re-key (instant disconnect-reconnect)
    if (status === ConnectionStatus.CONNECTED) {
      setStatus(ConnectionStatus.CONNECTING);
      setTimeout(() => {
        setStatus(ConnectionStatus.CONNECTED);
      }, 800);
    }
  };

  // Dynamic Telemetry Simulator Loop (when active)
  useEffect(() => {
    if (status === ConnectionStatus.CONNECTED) {
      // Start connection ticker
      telemetryInterval.current = setInterval(() => {
        setDuration((prev) => prev + 1);

        // Simulate lightweight browsing traffic fluctuations
        const downloadNoise = Math.random() * 4.5 + 0.5; // active Mbps download
        const uploadNoise = Math.random() * 1.2 + 0.1; // active Mbps upload
        setDownloadSpeed(downloadNoise);
        setUploadSpeed(uploadNoise);

        // Accumulate bytes (Mbps / 8 = MB/s approximately)
        setDataReceived((prev) => prev + (downloadNoise / 8));
        setDataSent((prev) => prev + (uploadNoise / 8));
      }, 1000);
    } else {
      // Disconnected or changing states: clear telemetry tickers
      if (telemetryInterval.current) {
        clearInterval(telemetryInterval.current);
      }
      setDownloadSpeed(0);
      setUploadSpeed(0);
    }

    return () => {
      if (telemetryInterval.current) {
        clearInterval(telemetryInterval.current);
      }
    };
  }, [status]);

  // Threat Shield Simulator Loop (rolling tracker blocks)
  useEffect(() => {
    const triggerTrackerBlock = () => {
      if (status !== ConnectionStatus.CONNECTED || !threatShield) return;

      const delay = Math.floor(Math.random() * 4000) + 3000; // Block every 3 to 7 seconds

      trackerTimeout.current = setTimeout(() => {
        const randomUrl = TRACKER_SAMPLES[Math.floor(Math.random() * TRACKER_SAMPLES.length)];
        const randomCategory = TRACKER_CATEGORIES[Math.floor(Math.random() * TRACKER_CATEGORIES.length)];
        const timestamp = new Date().toLocaleTimeString([], { hour12: false });

        const newTracker: BlockedTracker = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp,
          url: randomUrl,
          category: randomCategory
        };

        setBlockedTrackers((prev) => [newTracker, ...prev].slice(0, 30)); // Keep last 30 blocks
        triggerTrackerBlock(); // Loop recursively
      }, delay);
    };

    if (status === ConnectionStatus.CONNECTED && threatShield) {
      triggerTrackerBlock();
    }

    return () => {
      if (trackerTimeout.current) {
        clearTimeout(trackerTimeout.current);
      }
    };
  }, [status, threatShield]);

  const isConnected = status === ConnectionStatus.CONNECTED;
  const isConnecting = status === ConnectionStatus.CONNECTING;
  const isDisconnecting = status === ConnectionStatus.DISCONNECTING;

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-slate-50 text-slate-700 px-4 py-6 md:px-8 max-w-7xl mx-auto selection:bg-blue-600 selection:text-white">
      {/* Top Banner & Control badging */}
      <Header 
        status={status} 
        activeServer={activeServer} 
        activeProtocol={activeProtocol} 
        virtualIp={virtualIp} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* LEFT COLUMN: Connection Switch & Route Diagram (7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col items-center justify-between min-h-[460px] relative overflow-hidden">
          {/* Subtle tech background grids */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:32px_32px] opacity-30 pointer-events-none"></div>

          {/* Connection Overview Header */}
          <div className="w-full flex items-center justify-between relative z-10">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              <Shield className={`h-3.5 w-3.5 ${isConnected ? "text-emerald-600" : "text-slate-400"}`} />
              Security Tunnel Core
            </span>

            {/* Quick Location label */}
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Active Gateway</span>
              <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                {activeServer.flag} {activeServer.city}, {activeServer.country}
              </span>
            </div>
          </div>

          {/* CENTRAL CORE: Circular Power Switch */}
          <div className="my-6 relative flex flex-col items-center justify-center z-10">
            {/* Glowing background circles */}
            <div 
              className={`absolute h-48 w-48 rounded-full blur-3xl transition-all duration-700 pointer-events-none ${
                isConnected 
                  ? "bg-emerald-500/5" 
                  : isConnecting 
                  ? "bg-amber-500/5" 
                  : "bg-blue-500/5"
              }`}
            ></div>

            {/* Button Ring */}
            <button
              id="vpn-toggle-button"
              onClick={handleToggleConnection}
              disabled={isConnecting || isDisconnecting}
              className={`h-36 w-36 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 relative group cursor-pointer ${
                isConnected
                  ? "bg-emerald-50/50 border-emerald-500 shadow-[0_8px_30px_rgba(16,185,129,0.12)] hover:border-emerald-600"
                  : isConnecting
                  ? "bg-amber-50/50 border-amber-500 shadow-[0_8px_30px_rgba(245,158,11,0.12)]"
                  : isDisconnecting
                  ? "bg-rose-50/50 border-rose-500 shadow-[0_8px_30px_rgba(239,68,68,0.12)]"
                  : "bg-slate-50 border-slate-200 hover:border-slate-400 hover:bg-slate-100 hover:shadow-[0_8px_24px_rgba(37,99,235,0.06)]"
              }`}
            >
              {/* Outer rotating/pulsing details */}
              {isConnected && (
                <div className="absolute inset-0 -m-1 border border-dashed border-emerald-500/30 rounded-full animate-[spin_20s_linear_infinite]"></div>
              )}
              {isConnecting && (
                <div className="absolute inset-0 -m-1 border border-dashed border-amber-500/30 rounded-full animate-[spin_6s_linear_infinite]"></div>
              )}

              {/* Power icon */}
              <Power 
                className={`h-12 w-12 transition-all duration-300 ${
                  isConnected 
                    ? "text-emerald-600 scale-105" 
                    : isConnecting 
                    ? "text-amber-600 animate-pulse" 
                    : isDisconnecting
                    ? "text-rose-600"
                    : "text-slate-400 group-hover:text-slate-600"
                }`} 
              />
              
              <span className={`text-[10px] font-bold font-display uppercase tracking-widest mt-2 transition-colors ${
                isConnected 
                  ? "text-emerald-700" 
                  : isConnecting 
                  ? "text-amber-700" 
                  : isDisconnecting
                  ? "text-rose-700"
                  : "text-slate-400 group-hover:text-slate-600"
              }`}>
                {isConnected 
                  ? "Connected" 
                  : isConnecting 
                  ? "Securing..." 
                  : isDisconnecting
                  ? "Disconnecting"
                  : "Disconnected"
                }
              </span>
            </button>
          </div>

          {/* INTERACTIVE CONNECTION ROUTE SVG */}
          <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 relative z-10">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-bold">
              <span>Connection Route Graph</span>
              <span className="font-mono text-[10px] text-slate-500">
                {isConnected ? "Tunnel: AES-256-GCM" : "Status: Dormant"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 py-2">
              {/* Local Device Node */}
              <div className="flex flex-col items-center gap-1.5 w-16 text-center">
                <div className={`p-2 rounded-lg border transition-colors ${
                  isConnected 
                    ? "bg-blue-50 border-blue-200 text-blue-600" 
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}>
                  <Laptop className="h-4 w-4" />
                </div>
                <span className="text-[9px] text-slate-500 truncate w-full font-bold">Local Client</span>
              </div>

              {/* Animated Path Stream */}
              <div className="flex-1 relative h-6 flex items-center justify-center">
                {/* Connector Cable Line */}
                <div className={`h-1 rounded-full absolute left-0 right-0 transition-colors duration-500 ${
                  isConnected 
                    ? "bg-emerald-500/40" 
                    : isConnecting 
                    ? "bg-amber-500/30" 
                    : "bg-slate-200"
                }`}></div>

                {/* Secure Lock Icon Centered */}
                <div className={`p-1 rounded-full border absolute z-10 transition-all duration-300 ${
                  isConnected 
                    ? "bg-emerald-50 border-emerald-500 text-emerald-600 scale-110 shadow-[0_4px_12px_rgba(16,185,129,0.15)]" 
                    : isConnecting 
                    ? "bg-amber-50 border-amber-500 text-amber-600 animate-bounce" 
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}>
                  {isConnected ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                </div>

                {/* Animated traveling particles */}
                {isConnected && (
                  <div className="absolute left-0 right-0 h-1 overflow-hidden pointer-events-none">
                    <div className="h-full w-4 bg-emerald-400 rounded-full animate-[ping_1.5s_ease-in-out_infinite] opacity-60"></div>
                  </div>
                )}
              </div>

              {/* Active VPN Server Node */}
              <div className="flex flex-col items-center gap-1.5 w-24 text-center">
                <div className={`p-2 rounded-lg border transition-all duration-500 ${
                  isConnected 
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm shadow-emerald-50" 
                    : isConnecting
                    ? "bg-amber-50 border-amber-200 text-amber-700"
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}>
                  <Server className="h-4 w-4" />
                </div>
                <span className="text-[9px] text-slate-700 truncate w-full font-bold">
                  {activeServer.city} Node
                </span>
              </div>

              {/* Animated Internet Connector Path */}
              <div className="flex-1 relative h-6 flex items-center justify-center">
                <div className={`h-1 rounded-full absolute left-0 right-0 transition-colors duration-500 ${
                  isConnected ? "bg-blue-500/30" : "bg-slate-200"
                }`}></div>
                <div className="absolute z-10 text-[10px]">
                  <ArrowRight className={`h-3.5 w-3.5 ${isConnected ? "text-blue-600 animate-pulse" : "text-slate-400"}`} />
                </div>
              </div>

              {/* Secure Global Destination Node */}
              <div className="flex flex-col items-center gap-1.5 w-16 text-center">
                <div className={`p-2 rounded-lg border transition-colors ${
                  isConnected 
                    ? "bg-blue-50 border-blue-200 text-blue-600" 
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}>
                  <Globe className="h-4 w-4" />
                </div>
                <span className="text-[9px] text-slate-500 truncate w-full font-bold">Internet</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Server Node Selector (5 Cols) */}
        <div className="lg:col-span-5">
          <ServerList
            servers={DEFAULT_SERVERS}
            activeServer={activeServer}
            onSelectServer={handleSelectServer}
            isConnected={isConnected}
          />
        </div>
      </div>

      {/* SECTION 2: Dynamic Telemetry Bandwidth Panels */}
      <Telemetry
        status={status}
        activeServer={activeServer}
        activeProtocol={activeProtocol}
        downloadSpeed={downloadSpeed}
        uploadSpeed={uploadSpeed}
        dataReceived={dataReceived}
        dataSent={dataSent}
        duration={duration}
      />

      {/* SECTION 3: Cryptographic Protocols & Malicious Interceptors */}
      <Features
        activeProtocol={activeProtocol}
        onChangeProtocol={handleChangeProtocol}
        killSwitch={killSwitch}
        onToggleKillSwitch={() => setKillSwitch(!killSwitch)}
        threatShield={threatShield}
        onToggleThreatShield={() => setThreatShield(!threatShield)}
        blockedTrackers={blockedTrackers}
        isConnected={isConnected}
      />

      {/* SECTION 4: Integrated Speed Test Performance profiling */}
      <SpeedTest
        activeServer={activeServer}
        activeProtocol={activeProtocol}
        isConnected={isConnected}
      />

      {/* FOOTER */}
      <footer className="w-full py-6 mt-8 border-t border-slate-200 text-center text-slate-400 text-xs flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Local client running in cryptographic sandbox environment.</span>
        </div>
        <div className="mt-2 md:mt-0 font-mono text-[10px] text-slate-400 font-bold">
          v2.4.0-WireGuard // AES-GCM
        </div>
      </footer>
    </div>
  );
}
