/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Activity, Play, Zap, ArrowDown, ArrowUp, RefreshCw, Trash2 } from "lucide-react";
import { VpnServer, VpnProtocol, SpeedTestData } from "./types";
import { PROTOCOLS_METADATA } from "./data";

interface SpeedTestProps {
  activeServer: VpnServer;
  activeProtocol: VpnProtocol;
  isConnected: boolean;
}

interface SpeedTestResult {
  id: string;
  timestamp: string;
  serverName: string;
  protocol: VpnProtocol;
  ping: number;
  download: number;
  upload: number;
}

export default function SpeedTest({ activeServer, activeProtocol, isConnected }: SpeedTestProps) {
  const [testState, setTestState] = useState<SpeedTestData>({
    ping: null,
    download: null,
    upload: null,
    phase: "idle",
    progress: 0,
    currentValue: 0
  });

  const [history, setHistory] = useState<SpeedTestResult[]>(() => {
    const cached = localStorage.getItem("vpn_speedtest_history");
    return cached ? JSON.parse(cached) : [];
  });

  const animationRef = useRef<number | null>(null);
  const stateRef = useRef(testState);
  stateRef.current = testState;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const saveToHistory = (ping: number, download: number, upload: number) => {
    const newResult: SpeedTestResult = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      serverName: `${activeServer.city}, ${activeServer.country}`,
      protocol: activeProtocol,
      ping,
      download,
      upload
    };
    const updated = [newResult, ...history].slice(0, 5); // Keep last 5 results
    setHistory(updated);
    localStorage.setItem("vpn_speedtest_history", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("vpn_speedtest_history");
  };

  const runTest = () => {
    if (testState.phase !== "idle" && testState.phase !== "completed") return;

    // Reset speed test state
    setTestState({
      ping: null,
      download: null,
      upload: null,
      phase: "pinging",
      progress: 0,
      currentValue: 0
    });

    const protocolMeta = PROTOCOLS_METADATA[activeProtocol];
    const serverLoadMod = 1 - (activeServer.load - 50) / 200; // Load modifies speed (lower load = higher speed)
    const baseDownload = 240 * protocolMeta.speedMultiplier * serverLoadMod;
    const baseUpload = 85 * protocolMeta.speedMultiplier * serverLoadMod;
    const finalPing = activeServer.ping + protocolMeta.latencyOverhead;

    let currentPhase: SpeedTestData["phase"] = "pinging";
    let startTimestamp = performance.now();

    const simulate = (now: number) => {
      const elapsed = now - startTimestamp;

      if (currentPhase === "pinging") {
        const duration = 1500; // 1.5 seconds for ping test
        const progress = Math.min(elapsed / duration, 1);
        const randomPing = Math.round(finalPing + (Math.random() - 0.5) * 5);

        setTestState((prev) => ({
          ...prev,
          progress: Math.round(progress * 100),
          currentValue: randomPing
        }));

        if (progress >= 1) {
          // Move to download
          currentPhase = "downloading";
          startTimestamp = performance.now();
          setTestState((prev) => ({
            ...prev,
            ping: finalPing,
            phase: "downloading"
          }));
        }
      } else if (currentPhase === "downloading") {
        const duration = 3000; // 3 seconds for download test
        const progress = Math.min(elapsed / duration, 1);
        
        // Simulating speed curves (rapid acceleration, jitter near top)
        const curve = Math.sin((progress * Math.PI) / 2);
        const jitter = (Math.random() - 0.5) * 15;
        const speed = Math.max(0, baseDownload * curve + jitter);

        setTestState((prev) => ({
          ...prev,
          progress: Math.round(progress * 100),
          currentValue: parseFloat(speed.toFixed(1))
        }));

        if (progress >= 1) {
          // Move to upload
          currentPhase = "uploading";
          startTimestamp = performance.now();
          setTestState((prev) => ({
            ...prev,
            download: parseFloat(baseDownload.toFixed(1)),
            phase: "uploading"
          }));
        }
      } else if (currentPhase === "uploading") {
        const duration = 3000; // 3 seconds for upload test
        const progress = Math.min(elapsed / duration, 1);
        
        const curve = Math.sin((progress * Math.PI) / 2);
        const jitter = (Math.random() - 0.5) * 8;
        const speed = Math.max(0, baseUpload * curve + jitter);

        setTestState((prev) => ({
          ...prev,
          progress: Math.round(progress * 100),
          currentValue: parseFloat(speed.toFixed(1))
        }));

        if (progress >= 1) {
          // Complete
          const finalDownload = stateRef.current.download || parseFloat(baseDownload.toFixed(1));
          const finalUpload = parseFloat(baseUpload.toFixed(1));

          setTestState((prev) => ({
            ...prev,
            upload: finalUpload,
            phase: "completed",
            progress: 100,
            currentValue: 0
          }));
          
          saveToHistory(finalPing, finalDownload, finalUpload);
          return; // Stop animation loop
        }
      }

      animationRef.current = requestAnimationFrame(simulate);
    };

    animationRef.current = requestAnimationFrame(simulate);
  };

  // Dial visualization calculation (mapped 0 to 400 Mbps)
  const maxDialValue = 400;
  const dialPercentage = Math.min((testState.currentValue / maxDialValue) * 100, 100);
  
  // SVG Arc drawing: standard circle strokeDasharray
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  // We only draw 3/4 circle for elegant speed dial (270 degrees)
  const strokeLength = circumference * 0.75;
  const strokeOffset = strokeLength - (dialPercentage / 100) * strokeLength;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* Dynamic Gauge Container */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col items-center justify-center lg:col-span-2 relative overflow-hidden">
        {/* Background visual detail */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/2 via-transparent to-transparent pointer-events-none"></div>

        <div className="w-full flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <h2 className="font-display font-bold text-base text-slate-900">
              Dynamic Speed Profiler
            </h2>
          </div>
          {testState.phase !== "idle" && testState.phase !== "completed" && (
            <span className="text-[10px] bg-blue-50 border border-blue-200 text-blue-700 font-bold px-2.5 py-0.5 rounded-full animate-pulse">
              TEST IN PROGRESS
            </span>
          )}
        </div>

        {/* Speed Dial Gauge */}
        <div className="relative flex items-center justify-center my-6 h-56 w-56">
          <svg className="w-full h-full transform -rotate-225" viewBox="0 0 200 200">
            {/* Background Dial Track */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="stroke-slate-100"
              strokeWidth="8"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * 0.25} // Keeps the bottom quarter open
            />
            {/* Active Progress Dial Accent */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="stroke-blue-600 transition-all duration-100 ease-out"
              strokeWidth="10"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={strokeLength}
              strokeDashoffset={strokeOffset}
            />
          </svg>

          {/* Central Values Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center mt-3">
            {testState.phase === "idle" ? (
              <span className="text-xs text-slate-400 uppercase tracking-widest font-bold font-display">
                READY
              </span>
            ) : testState.phase === "completed" ? (
              <span className="text-xs text-emerald-600 uppercase tracking-widest font-bold font-display">
                PASSED
              </span>
            ) : (
              <span className="text-[10px] text-blue-600 uppercase tracking-widest font-mono font-bold animate-pulse">
                {testState.phase}
              </span>
            )}

            <span className="text-4xl font-display font-bold text-slate-900 tracking-tight mt-1 font-mono">
              {testState.phase === "idle"
                ? "0"
                : testState.phase === "completed"
                ? testState.download?.toFixed(1)
                : testState.currentValue}
            </span>

            <span className="text-xs text-slate-400 font-bold">
              {testState.phase === "pinging" ? "ms (Latency)" : "Mbps (Speed)"}
            </span>

            {/* Micro percentage loader bar */}
            {testState.phase !== "idle" && testState.phase !== "completed" && (
              <div className="w-20 bg-slate-100 rounded-full h-1 mt-4 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${testState.progress}%` }}
                ></div>
              </div>
            )}
          </div>
        </div>

        {/* Triple Parameter Display Metrics */}
        <div className="grid grid-cols-3 gap-4 w-full mt-2">
          {/* Ping card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-center">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold mb-1">
              Handshake Ping
            </span>
            <div className="flex items-center justify-center gap-1">
              <Zap className="h-3 w-3 text-amber-600" />
              <span className="text-base font-mono font-bold text-slate-800">
                {testState.ping !== null ? `${testState.ping} ms` : "—"}
              </span>
            </div>
          </div>

          {/* Download Speed card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-center">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold mb-1">
              Download avg
            </span>
            <div className="flex items-center justify-center gap-1">
              <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
              <span className="text-base font-mono font-bold text-slate-800">
                {testState.download !== null ? `${testState.download} Mb` : "—"}
              </span>
            </div>
          </div>

          {/* Upload Speed card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-center">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-bold mb-1">
              Upload avg
            </span>
            <div className="flex items-center justify-center gap-1">
              <ArrowUp className="h-3.5 w-3.5 text-purple-600" />
              <span className="text-base font-mono font-bold text-slate-800">
                {testState.upload !== null ? `${testState.upload} Mb` : "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Trigger Button */}
        <button
          onClick={runTest}
          disabled={testState.phase !== "idle" && testState.phase !== "completed"}
          className={`w-full mt-5 py-3 rounded-2xl font-display font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            testState.phase !== "idle" && testState.phase !== "completed"
              ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
              : "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-100"
          }`}
        >
          {testState.phase === "idle" || testState.phase === "completed" ? (
            <>
              <Play className="h-4 w-4 fill-current" /> INITIATE BANDWIDTH ANALYSIS
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" /> MEASURING DATA FLOW RATE...
            </>
          )}
        </button>
      </div>

      {/* Right: History Log Panel */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col h-full justify-between">
        <div className="w-full flex flex-col h-full">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-blue-600" />
              <h3 className="font-display font-bold text-sm text-slate-900">
                Historical Profiling
              </h3>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-slate-400 hover:text-rose-600 transition-colors p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                title="Clear speed test history"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px] pr-1">
            {history.length > 0 ? (
              history.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-3 space-y-2 hover:border-slate-300 hover:bg-slate-50 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-800 font-bold truncate max-w-[120px]" title={item.serverName}>
                      {item.serverName}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">
                      {item.timestamp}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 border-t border-slate-100 pt-2 font-mono text-[10px]">
                    <div className="text-center">
                      <span className="text-slate-400 block text-[8px] uppercase font-sans font-bold">PING</span>
                      <span className="text-amber-600 font-bold">{item.ping} ms</span>
                    </div>
                    <div className="text-center border-x border-slate-100">
                      <span className="text-slate-400 block text-[8px] uppercase font-sans font-bold">DOWN</span>
                      <span className="text-blue-600 font-bold">{item.download} Mb</span>
                    </div>
                    <div className="text-center">
                      <span className="text-slate-400 block text-[8px] uppercase font-sans font-bold">UP</span>
                      <span className="text-purple-600 font-bold">{item.upload} Mb</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <Zap className="h-8 w-8 text-slate-300 mb-2" />
                <span className="text-slate-500 font-bold text-xs font-sans">No Test Profile Recorded</span>
                <p className="text-[9px] text-slate-400 max-w-[160px] mt-1 font-sans leading-relaxed">
                  Perform a speed test analysis. Previous metrics will save locally.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
