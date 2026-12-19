/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Search, Compass, SlidersHorizontal, Check, ShieldCheck, Flame, Wifi } from "lucide-react";
import { VpnServer } from "./types";

interface ServerListProps {
  servers: VpnServer[];
  activeServer: VpnServer;
  onSelectServer: (server: VpnServer) => void;
  isConnected: boolean;
}

export default function ServerList({ servers, activeServer, onSelectServer, isConnected }: ServerListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContinent, setSelectedContinent] = useState<string>("All");

  // Unique continents for filter chips
  const continents = useMemo(() => {
    const set = new Set(servers.map((s) => s.continent));
    return ["All", ...Array.from(set)];
  }, [servers]);

  const filteredServers = useMemo(() => {
    return servers.filter((server) => {
      const matchesSearch =
        server.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesContinent = selectedContinent === "All" || server.continent === selectedContinent;

      return matchesSearch && matchesContinent;
    });
  }, [servers, searchQuery, selectedContinent]);

  const getLoadColorClass = (load: number) => {
    if (load > 70) return "bg-rose-500";
    if (load > 45) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const getPingColorClass = (ping: number) => {
    if (ping > 120) return "text-rose-600";
    if (ping > 60) return "text-amber-600";
    return "text-emerald-600";
  };

  return (
    <div className="w-full h-full flex flex-col bg-white border border-slate-200 shadow-sm rounded-3xl p-6 overflow-hidden">
      {/* Title section */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-blue-600" />
          <h2 className="font-display font-bold text-base text-slate-900">
            Secure Node Directory
          </h2>
        </div>
        <span className="text-xs text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md font-medium">
          {filteredServers.length} Available Nodes
        </span>
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="Search by city, country or server node..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-1.5 mb-4 border-b border-slate-100 pb-3">
        {continents.map((continent) => (
          <button
            key={continent}
            onClick={() => setSelectedContinent(continent)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedContinent === continent
                ? "bg-blue-600 text-white shadow-sm shadow-blue-100"
                : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {continent}
          </button>
        ))}
      </div>

      {/* Server Scroll Container */}
      <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[350px] pr-1">
        {filteredServers.length > 0 ? (
          filteredServers.map((server) => {
            const isActive = server.id === activeServer.id;
            return (
              <button
                key={server.id}
                onClick={() => onSelectServer(server)}
                className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${
                  isActive
                    ? "bg-blue-50/75 border-blue-200 shadow-[0_4px_12px_rgba(37,99,235,0.06)]"
                    : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    {server.flag}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-800 group-hover:text-slate-900 transition-colors">
                        {server.city}, {server.country}
                      </span>
                      {server.recommended && (
                        <span className="bg-emerald-50 text-[9px] text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-0.5 font-bold">
                          <ShieldCheck className="h-2.5 w-2.5 text-emerald-600" /> REC
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                      {server.ip}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Capacity indicator */}
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1 mb-1 font-medium">
                      <Flame className="h-3 w-3" /> {server.load}% Load
                    </span>
                    <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getLoadColorClass(
                          server.load
                        )}`}
                        style={{ width: `${server.load}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Ping/Latency */}
                  <div className="flex flex-col items-end shrink-0 min-w-[50px]">
                    <span className={`text-xs font-mono font-bold flex items-center gap-1 ${getPingColorClass(server.ping)}`}>
                      <Wifi className="h-3 w-3" />
                      {server.ping}ms
                    </span>
                  </div>

                  {/* Selection Check */}
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                      isActive
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-slate-200 bg-transparent text-transparent group-hover:border-slate-300"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-400">No servers match your search filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
