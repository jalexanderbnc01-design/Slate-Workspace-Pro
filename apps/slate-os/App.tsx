import React, { useState, useEffect } from "react";
import { VaultEntry, SpatialNode, TacticalObjective, Faction, SystemDiagnostic } from "./types";
import {
  DEFAULT_VAULT_ENTRIES,
  DEFAULT_SPATIAL_NODES,
  DEFAULT_OBJECTIVES,
  DEFAULT_FACTIONS
} from "./mockData";
import VaultTab from "./VaultTab";
import NodeMeshTab from "./NodeMeshTab";
import TriageTab from "./TriageTab";
import SystemScanOverlay from "./SystemScanOverlay";
import SocialGalleryTab from "./SocialGalleryTab";
import { motion } from "motion/react";

import {
  Shield,
  Activity,
  ChevronRight,
  Send,
  Cpu,
  Terminal as TerminalIcon,
  Archive,
  FolderLock,
  Compass,
  Zap,
  RotateCw,
  Sliders,
  Sparkles,
  RefreshCw,
  Users,
  Grid
} from "lucide-react";

export default function App() {
  // Persistence state
  const [vaultEntries, setVaultEntries] = useState<VaultEntry[]>(() => {
    const cached = localStorage.getItem("slate_vault_entries");
    return cached ? JSON.parse(cached) : DEFAULT_VAULT_ENTRIES;
  });

  const [spatialNodes, setSpatialNodes] = useState<SpatialNode[]>(() => {
    const cached = localStorage.getItem("slate_spatial_nodes");
    return cached ? JSON.parse(cached) : DEFAULT_SPATIAL_NODES;
  });

  const [triageObjectives, setTriageObjectives] = useState<TacticalObjective[]>(() => {
    const cached = localStorage.getItem("slate_triage_objectives");
    return cached ? JSON.parse(cached) : DEFAULT_OBJECTIVES;
  });

  const [factions, setFactions] = useState<Faction[]>(() => {
    const cached = localStorage.getItem("slate_factions");
    return cached ? JSON.parse(cached) : DEFAULT_FACTIONS;
  });

  // Active view tabs: 'vault' | 'mesh' | 'triage' | 'factions' | 'socials'
  const [activeTab, setActiveTab] = useState<"vault" | "mesh" | "triage" | "factions" | "socials">("vault");

  // System scanning state
  const [isScanning, setIsScanning] = useState(false);

  // Selected references for inspectors
  const [selectedVaultEntry, setSelectedVaultEntry] = useState<VaultEntry | null>(vaultEntries[0] || null);
  const [activeFactionIndex, setActiveFactionIndex] = useState<number>(0);

  // Operations metrics
  const [density, setDensity] = useState(84);
  const [syncIndex, setSyncIndex] = useState(12.4);

  // Time state
  const [utcTime, setUtcTime] = useState("");

  // AI chat state
  const [aiChatPrompt, setAiChatPrompt] = useState("");
  const [aiHistory, setAiHistory] = useState<{ role: "user" | "model"; text: string }[]>([
    {
      role: "model",
      text: "### [SLATE AI ORACLE ONLINE // STABLE CORE STATUS]\nHello, Administrator. I am standing by. Choose an operations sector or feed me custom metrics. I will draft world-lore, fashion loadouts, technical specifications, or prioritize task vectors on your command."
    }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Command Line Console state
  const [consoleInput, setConsoleInput] = useState("");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "INITIALIZING CORE SYSTEM CHANNELS... SUCCESS",
    "ESTABLISHING SECURE MEMORY PROTOCOLS CENSUS... NOMINAL",
    "GEOMETRIC_BALANCE THEME: FULLY STAGED. NEON_ACCENTS SHIELD: ACTIVE"
  ]);

  // Synchronize memory to localStorage
  useEffect(() => {
    localStorage.setItem("slate_vault_entries", JSON.stringify(vaultEntries));
  }, [vaultEntries]);

  useEffect(() => {
    localStorage.setItem("slate_spatial_nodes", JSON.stringify(spatialNodes));
  }, [spatialNodes]);

  useEffect(() => {
    localStorage.setItem("slate_triage_objectives", JSON.stringify(triageObjectives));
  }, [triageObjectives]);

  useEffect(() => {
    localStorage.setItem("slate_factions", JSON.stringify(factions));
  }, [factions]);

  // Update clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toISOString().replace("T", " ").slice(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Utility to select design entry in the vault tab, triggered from nodes mesh references click
  const handleNavigateToVaultEntry = (entryId: string) => {
    const entry = vaultEntries.find((e) => e.id === entryId);
    if (entry) {
      setSelectedVaultEntry(entry);
      setActiveTab("vault");
      logConsoleMessage(`DE-COMPILING SPECIALIZED FILE METADATA // EXAMINING_ID: ${entryId.toUpperCase()}`);
    } else {
      logConsoleMessage(`ERROR: ID ${entryId.toUpperCase()} RESERVED BUT NOT SECURED BACKUP`);
    }
  };

  const handleUpdateEntry = (updatedEntry: VaultEntry) => {
    setVaultEntries((prev) => prev.map((e) => e.id === updatedEntry.id ? updatedEntry : e));
    if (selectedVaultEntry?.id === updatedEntry.id) {
      setSelectedVaultEntry(updatedEntry);
    }
    logConsoleMessage(`UPDATED BLUEPRINT CONFIGURATION METRICS // ID: ${updatedEntry.id.toUpperCase()}`);
  };

  // Add customized systems logs helper
  const logConsoleMessage = (msg: string) => {
    setConsoleLogs((prev) => [...prev.slice(-8), `${new Date().toLocaleTimeString()} // ${msg}`]);
  };

  // Trigger system wide scan overlay execution
  const playDataPingSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      // Tone 1: High crisp cyber-ping
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(1250, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.18);
      gain1.gain.setValueAtTime(0.12, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.3);

      // Tone 2: Mid-low digital frequency sweep
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(540, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.38);
      gain2.gain.setValueAtTime(0.08, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.5);

      // Delayed cybernetic echoes reflecting system grid calibration
      for (let i = 1; i <= 3; i++) {
        setTimeout(() => {
          try {
            if (ctx.state === "closed") return;
            const oscEcho = ctx.createOscillator();
            const gainEcho = ctx.createGain();
            oscEcho.type = "sine";
            oscEcho.frequency.setValueAtTime(1250 - i * 180, ctx.currentTime);
            oscEcho.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.12);

            gainEcho.gain.setValueAtTime(0.06 / (i * 1.5), ctx.currentTime);
            gainEcho.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

            oscEcho.connect(gainEcho);
            gainEcho.connect(ctx.destination);
            oscEcho.start();
            oscEcho.stop(ctx.currentTime + 0.18);
          } catch (echoErr) {
            // Echo safely ignored if context closes early
          }
        }, i * 120);
      }
    } catch (err) {
      console.warn("AudioContext skipped or blocked by browser device restrictions:", err);
    }
  };

  // Trigger system wide scan overlay execution
  const handleTriggerScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    playDataPingSound();
    logConsoleMessage("INITIATING WHOLE-GRID SECURE GEOMETRIC SCAN... SIGNAL LOCKED");
  };

  const handleScanComplete = () => {
    setIsScanning(false);
    logConsoleMessage("GEOMETRIC BALANCED VECTOR SCAN COMPLETED // NOMINAL GRID INDEX CONFIRMED");
  };

  // Interactive AI request proxying to local server model
  const handleSendMessageToOracle = async (customPrompt?: string) => {
    const finalPrompt = customPrompt ? customPrompt : aiChatPrompt;
    if (!finalPrompt.trim()) return;

    if (!customPrompt) {
      setAiHistory((prev) => [...prev, { role: "user", text: finalPrompt }]);
      setAiChatPrompt("");
    }
    setAiLoading(true);

    // Map tab contexts to AI system alignment styles
    let targetMode = "general";
    if (activeTab === "vault") targetMode = "fashion";
    else if (activeTab === "mesh") targetMode = "worldbuild";
    else if (activeTab === "triage") targetMode = "triage";

    try {
      const resp = await fetch("/api/gemini/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          history: aiHistory,
          mode: targetMode
        })
      });

      const data = await resp.json();
      if (data.text) {
        setAiHistory((prev) => [...prev, { role: "model", text: data.text }]);
        logConsoleMessage(`ORACLE RESPONSE SECURED: [${data.simulated ? "MOCK_SIMULATOR" : "ACTIVE_GEMINI_AI"}]`);
      } else {
        throw new Error("Empty body output");
      }
    } catch (err) {
      console.error(err);
      setAiHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: `### [CRITICAL_FAIL_RESPONSE_BRIDGE]\nFailed to interface with server terminal. Status indicators indicate either connection timeout or bad API parameters.\n\n*Verify terminal environment.*`
        }
      ]);
      logConsoleMessage("CRITICAL ERROR: Core signal translation bridge failed.");
    } finally {
      setAiLoading(false);
    }
  };

  // Process text-based commands entered in terminal-footer
  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consoleInput.trim()) return;

    const command = consoleInput.trim().toLowerCase();
    logConsoleMessage(`RUNNING COMMAND: ${command.toUpperCase()}`);
    setConsoleInput("");

    switch (command) {
      case "help":
        setConsoleLogs((prev) => [
          ...prev,
          "--- AVAIL COMMAND DIRECTIVES ---",
          "> CLR or CLEAR   | Flush console memory",
          "> SCAN           | Trigger custom screen mesh scan",
          "> SCAN THEME      | Re-diagnose sensory balance",
          "> PURGE DATACACHE | Reset all persisted local states",
          "> BOOST DENSITY   | Adjust structural weight index",
          "> SUMMON ORACLE   | Request automated lore generation"
        ]);
        break;
      case "clear":
      case "clr":
        setConsoleLogs(["CONSOLE STATE MEMORY PURGED. STANDBY USER."]);
        break;
      case "scan":
      case "scan system":
        handleTriggerScan();
        break;
      case "scan theme":
        logConsoleMessage("DIAGNOTIC_AESTHETIC: geometric_balance theme: 100% calibration.");
        setDensity(92);
        setSyncIndex(18.9);
        break;
      case "purge datacache":
        if (confirm("Execute irreversible wipe of your tactical operating parameters?")) {
          localStorage.clear();
          setVaultEntries(DEFAULT_VAULT_ENTRIES);
          setSpatialNodes(DEFAULT_SPATIAL_NODES);
          setTriageObjectives(DEFAULT_OBJECTIVES);
          setFactions(DEFAULT_FACTIONS);
          setSelectedVaultEntry(DEFAULT_VAULT_ENTRIES[0]);
          logConsoleMessage("DATACACHE WIPE SUCCEEDED: Default sub-sector patterns staged.");
        }
        break;
      case "boost density":
        setDensity((prev) => Math.min(100, prev + 5));
        logConsoleMessage("STRUCTURAL VECTOR WEIGHT SENSOR ESCALATED.");
        break;
      case "summon oracle":
        handleSendMessageToOracle("Draft an abstract summary of SLATE OS lore inside the galactic grid.");
        break;
      default:
        // Try passing directly to AI chat as prompt!
        logConsoleMessage(`INTERCEPTOR: Passing unresolved script command directly to Gemini AI oracle...`);
        handleSendMessageToOracle(command);
        break;
    }
  };

  return (
    <div className="h-screen w-full bg-[#080809] text-[#A0A0A5] font-mono flex flex-col overflow-hidden selection:bg-[#32CD32] selection:text-black">
      
      {/* TOP BAR SYSTEM STATUS */}
      <header className="h-14 border-b border-[#222] flex items-center justify-between px-4 sm:px-6 bg-[#0C0C0D] shrink-0 z-20">
        <div className="flex items-center space-x-3 sm:space-x-8">
          <div className="flex items-center space-x-3">
            {/* Green glowing orb element */}
            <div className="w-3.5 h-3.5 bg-[#32CD32] rounded-full shadow-[0_0_10px_#32CD32] animate-pulse"></div>
            <span className="text-white font-bold tracking-[0.25em] text-sm uppercase italic select-none">
              SLATE OS
            </span>
          </div>
          <div className="hidden sm:block h-4 w-[1px] bg-[#333]"></div>
          <span className="hidden sm:inline text-[10px] tracking-widest uppercase opacity-60">
            Terminal_v.04 // User: Administrator // Active Mesh
          </span>
        </div>

        {/* Tokyo geographic telemetry coordinates */}
        <div className="flex items-center space-x-3 sm:space-x-4 text-[10px] tracking-tighter">
          {/* Scan System button in the top right */}
          <motion.button
            whileHover="hover"
            whileTap="tap"
            onClick={handleTriggerScan}
            disabled={isScanning}
            id="btn-scan-system"
            className="relative flex items-center gap-1.5 px-3 py-1.5 text-[9.5px] font-bold tracking-widest uppercase bg-black hover:border-[#32CD32] border border-[#222] disabled:opacity-50 disabled:border-dashed disabled:hover:border-[#222] text-white rounded cursor-pointer select-none overflow-hidden group transition-colors duration-300"
            title="Scan whole system model grid"
          >
            {/* Smooth shifting background gradient on hover */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-black via-[#193d1f]/40 to-black pointer-events-none"
              initial={{ x: "-100%", opacity: 0 }}
              variants={{
                hover: { x: "0%", opacity: 1, transition: { duration: 0.45, ease: "easeOut" } }
              }}
            />
            
            {/* Symmetrical fine accent outline glow */}
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#32CD32]/80 shadow-[0_0_8px_#32CD32] pointer-events-none"
              initial={{ scaleX: 0 }}
              variants={{
                hover: { scaleX: 1, transition: { duration: 0.3, ease: "linear" } }
              }}
            />

            {/* Content layered above interactive background gradients */}
            <span className="relative z-10 flex items-center gap-1.5">
              <motion.span
                className="inline-block"
                variants={{
                  hover: { scale: 1.3, rotate: 180, transition: { duration: 0.5, ease: "backOut" } }
                }}
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#32CD32] ${isScanning ? "animate-spin" : ""}`} />
              </motion.span>
              <span>{isScanning ? "SCANNING..." : "SCAN SYSTEM"}</span>
            </span>
          </motion.button>

          <div className="hidden sm:flex flex-col items-end select-none text-[9px] leading-tight">
            <span className="text-[#666]">LAT_SYS: 35.6895° N</span>
            <span className="text-[#666]">LON_SYS: 139.6917° E</span>
          </div>
          <div className="text-white font-medium bg-[#111] py-1 px-2 border.5 border-[#222] rounded tracking-widest text-[9.5px]">
            {utcTime || "14:42:08 UTC"}
          </div>
        </div>
      </header>

      {/* Main Grid structure combining Sidebars and Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT RAIL: TACTICAL NAVIGATION PANEL */}
        <nav className="hidden lg:flex w-64 border-r border-[#222] flex-col p-4 justify-between bg-[#0A0A0B] shrink-0 z-10 select-none">
          <div className="space-y-8">
            <section>
              <h3 className="text-[9px] uppercase tracking-[0.3em] text-[#444] mb-3 px-2 font-extrabold">
                System Sectors
              </h3>
              <ul className="space-y-1">
                <li
                  onClick={() => {
                    setActiveTab("vault");
                    logConsoleMessage("TRANSITED MODULE CONTROL -> OMINE ARCHIVE CORE");
                  }}
                  className={`p-3 text-xs flex justify-between items-center cursor-pointer transition-all border ${
                    activeTab === "vault"
                      ? "bg-[#111] border-[#32CD32] text-white shadow-[0_0_8px_rgba(50,205,50,0.1)]"
                      : "border-transparent text-[#777] hover:bg-[#111]/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Archive className="w-3.5 h-3.5 text-[#32CD32]" />
                    <span>OMINE ARCHIVE</span>
                  </span>
                  <span className="text-[8.5px] opacity-40">01</span>
                </li>

                <li
                  onClick={() => {
                    setActiveTab("mesh");
                    logConsoleMessage("TRANSITED MODULE CONTROL -> COGNITIVE MESH");
                  }}
                  className={`p-3 text-xs flex justify-between items-center cursor-pointer transition-all border ${
                    activeTab === "mesh"
                      ? "bg-[#111] border-[#32CD32] text-white shadow-[0_0_8px_rgba(50,205,50,0.1)]"
                      : "border-transparent text-[#777] hover:bg-[#111]/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-[#32CD32]" />
                    <span>SPATIAL MESH</span>
                  </span>
                  <span className="text-[8.5px] opacity-40">02</span>
                </li>

                <li
                  onClick={() => {
                    setActiveTab("triage");
                    logConsoleMessage("TRANSITED MODULE CONTROL -> COMMAND TRIAGE");
                  }}
                  className={`p-3 text-xs flex justify-between items-center cursor-pointer transition-all border ${
                    activeTab === "triage"
                      ? "bg-[#111] border-[#32CD32] text-white shadow-[0_0_8px_rgba(50,205,50,0.1)]"
                      : "border-transparent text-[#777] hover:bg-[#111]/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-[#32CD32]" />
                    <span>TRIAGE PLANS</span>
                  </span>
                  <span className="text-[8.5px] opacity-40">03</span>
                </li>

                <li
                  onClick={() => {
                    setActiveTab("factions");
                    logConsoleMessage("TRANSITED MODULE CONTROL -> FACTION DATABASE");
                  }}
                  className={`p-3 text-xs flex justify-between items-center cursor-pointer transition-all border ${
                    activeTab === "factions"
                      ? "bg-[#111] border-[#32CD32] text-white shadow-[0_0_8px_rgba(50,205,50,0.1)]"
                      : "border-transparent text-[#777] hover:bg-[#111]/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-[#32CD32]" />
                    <span>WORLD FACTIONS</span>
                  </span>
                  <span className="text-[8.5px] opacity-40">04</span>
                </li>

                <li
                  onClick={() => {
                    setActiveTab("socials");
                    logConsoleMessage("TRANSITED MODULE CONTROL -> SOCIAL MOODBOARD INDEX");
                  }}
                  className={`p-3 text-xs flex justify-between items-center cursor-pointer transition-all border ${
                    activeTab === "socials"
                      ? "bg-[#111] border-[#32CD32] text-white shadow-[0_0_8px_rgba(50,205,50,0.1)]"
                      : "border-transparent text-[#777] hover:bg-[#111]/80 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Grid className="w-3.5 h-3.5 text-[#32CD32]" />
                    <span>SOCIAL GALLERY</span>
                  </span>
                  <span className="text-[8.5px] opacity-40">05</span>
                </li>
              </ul>
            </section>

            {/* Filter Matrix Controls */}
            <section className="space-y-4">
              <h3 className="text-[9px] uppercase tracking-[0.3em] text-[#444] px-2 font-extrabold flex items-center gap-1">
                <Sliders className="w-3 h-3 text-[#32CD32]" /> Dynamic Parameters
              </h3>
              
              <div className="px-2 space-y-3">
                <div className="flex flex-col space-y-1">
                  <div className="flex justify-between text-[9px] text-[#A0A0A5]">
                    <span>DENSITY_INDEX</span>
                    <span className="text-[#32CD32]">{density}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={density}
                    onChange={(e) => setDensity(Number(e.target.value))}
                    className="w-full h-[3px] bg-[#222] appearance-none cursor-pointer accent-[#32CD32]"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <div className="flex justify-between text-[9px] text-[#A0A0A5]">
                    <span>TRANS_SYNC</span>
                    <span className="text-[#32CD32]">{syncIndex.toFixed(1)}Hz</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="0.1"
                    value={syncIndex}
                    onChange={(e) => setSyncIndex(Number(e.target.value))}
                    className="w-full h-[3px] bg-[#222] appearance-none cursor-pointer accent-sky-400"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Operational logs indicator block */}
          <div className="p-3 border border-dashed border-[#222] text-[8.5px] leading-relaxed text-[#555] bg-black/40">
            <div className="font-bold text-slate-400 border-b border-[#222] pb-1 mb-1 flex items-center gap-1 select-none">
              <Cpu className="w-3 h-3 text-[#32CD32]" /> CORE_DIAGNOSTICS
            </div>
            <div>// INTEGRITY_SECTOR: NOMINAL</div>
            <div className="text-[#32CD32]">// DEPLOYED_CYCLES: 8,421 CYCS</div>
            <div>// ENCRYPTION: OMEGA_IV_ACTIVE</div>
            <div className="mt-1 flex items-center justify-between">
              <span>SEC_OVERRIDE</span>
              <span className="w-2 h-2 rounded-full bg-[#32CD32] animate-pulse"></span>
            </div>
          </div>
        </nav>

        {/* MAIN WORKSPACE PANEL */}
        <main className="flex-1 bg-[#080809] p-4 sm:p-6 overflow-y-auto flex flex-col z-0">
          
          {/* Mobil Navigation Bar (only visible on small viewports) */}
          <div className="flex lg:hidden flex-wrap gap-1 bg-[#0C0C0D] p-1 border border-[#222] rounded mb-4 text-[10px] uppercase font-bold text-[#A0A0A5] select-none">
            <button
              onClick={() => setActiveTab("vault")}
              className={`flex-1 py-1 px-2 text-center rounded text-ellipsis whitespace-nowrap overflow-hidden ${
                activeTab === "vault" ? "bg-[#111] border border-[#32CD32] text-white" : ""
              }`}
            >
              ARCHIVE
            </button>
            <button
              onClick={() => setActiveTab("mesh")}
              className={`flex-1 py-1 px-2 text-center rounded text-ellipsis whitespace-nowrap overflow-hidden ${
                activeTab === "mesh" ? "bg-[#111] border border-[#32CD32] text-white" : ""
              }`}
            >
              MESH
            </button>
            <button
              onClick={() => setActiveTab("triage")}
              className={`flex-1 py-1 px-2 text-center rounded text-ellipsis whitespace-nowrap overflow-hidden ${
                activeTab === "triage" ? "bg-[#111] border border-[#32CD32] text-white" : ""
              }`}
            >
              TRIAGE
            </button>
            <button
              onClick={() => setActiveTab("factions")}
              className={`flex-1 py-1 px-2 text-center rounded text-ellipsis whitespace-nowrap overflow-hidden ${
                activeTab === "factions" ? "bg-[#111] border border-[#32CD32] text-white" : ""
              }`}
            >
              FACTIONS
            </button>
            <button
              onClick={() => setActiveTab("socials")}
              className={`flex-1 py-1 px-2 text-center rounded text-ellipsis whitespace-nowrap overflow-hidden ${
                activeTab === "socials" ? "bg-[#111] border border-[#32CD32] text-white" : ""
              }`}
            >
              SOCIALS
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-between">
            {/* View Switching Logic based on state */}
            {activeTab === "vault" && (
              <VaultTab
                entries={vaultEntries}
                onAddEntry={(entry) => setVaultEntries((prev) => [entry, ...prev])}
                onDeleteEntry={(id) => {
                  setVaultEntries((prev) => prev.filter((item) => item.id !== id));
                  if (selectedVaultEntry?.id === id) {
                    setSelectedVaultEntry(null);
                  }
                  logConsoleMessage(`PURGED SPEC ENTRY FROM CACHE INDEX: ${id.toUpperCase()}`);
                }}
                onSelectEntry={(entry) => {
                  setSelectedVaultEntry(entry);
                  logConsoleMessage(`SELECTING FILE STREAM: ${entry.title.toUpperCase()}`);
                }}
                selectedEntry={selectedVaultEntry}
                onUpdateEntry={handleUpdateEntry}
              />
            )}

            {activeTab === "mesh" && (
              <NodeMeshTab
                nodes={spatialNodes}
                onUpdateNodes={(updatedList) => {
                  setSpatialNodes(updatedList);
                }}
                onNavigateToVault={handleNavigateToVaultEntry}
              />
            )}

            {activeTab === "triage" && (
              <TriageTab
                objectives={triageObjectives}
                onUpdateObjectives={(updatedObjs) => {
                  setTriageObjectives(updatedObjs);
                }}
              />
            )}

            {activeTab === "factions" && (
              <div className="flex flex-col gap-4 text-sky-100/90 h-full">
                <div className="flex justify-between items-center border-b border-[#222] pb-3">
                  <div>
                    <h2 className="text-lg font-bold tracking-wider text-white flex items-center gap-2 uppercase">
                      <Users className="w-5 h-5 text-[#32CD32]" /> Faction Coalition Registry
                    </h2>
                    <p className="text-xs text-[#666] mt-1">
                      Explore planetary alliances, stability indices, and background logistics lore.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1 items-start">
                  
                  {/* Factions list */}
                  <div className="md:col-span-5 space-y-2">
                    {factions.map((f, i) => (
                      <div
                        key={f.id}
                        onClick={() => {
                          setActiveFactionIndex(i);
                          logConsoleMessage(`LOAD FACTION FEED: ${f.name.toUpperCase()}`);
                        }}
                        className={`p-3 border rounded cursor-pointer transition ${
                          activeFactionIndex === i
                            ? "bg-[#111] border-[#32CD32] shadow-[0_0_8px_rgba(50,205,50,0.1)] text-white"
                            : "bg-[#0D0D0E] border-[#222] hover:border-[#444] text-[#A0A0A5]"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-[#32CD32] border border-[#32CD32]/20 px-1.5 py-0.5 rounded">
                            {f.allianceStatus}
                          </span>
                          <span className="text-[9px] text-[#666] font-mono">STABILITY: {f.stabilityIndex}%</span>
                        </div>
                        <h4 className="text-sm font-bold tracking-wider mt-2">{f.name}</h4>
                      </div>
                    ))}
                  </div>

                  {/* Faction active detail terminal view */}
                  <div className="md:col-span-7 bg-[#0C0C0D] border border-[#222] rounded-lg p-5">
                    {factions[activeFactionIndex] ? (
                      <div className="space-y-4">
                        <div className="flex justify-between items-start border-b border-[#222] pb-3">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[#666]">Faction Core Vector Data</span>
                            <h3 className="text-xl font-bold tracking-widest text-white uppercase mt-1">
                              {factions[activeFactionIndex].name}
                            </h3>
                          </div>
                          <div className="h-10 w-10 border border-[#32CD32]/30 flex items-center justify-center bg-black rounded">
                            <span className="text-md text-[#32CD32] font-bold animate-pulse">▲</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-[9px] text-[#666] uppercase font-bold block mb-1">Stability index Matrix</span>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-[#1A1A1B] h-2 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#32CD32]"
                                style={{ width: `${factions[activeFactionIndex].stabilityIndex}%` }}
                              />
                            </div>
                            <span className="text-xs text-[#32CD32] font-mono font-bold">
                              {factions[activeFactionIndex].stabilityIndex}/100 Index
                            </span>
                          </div>
                        </div>

                        <div className="bg-black/30 p-3.5 border border-[#1a1a1a] rounded text-xs leading-relaxed text-[#A0A0A5] font-sans whitespace-pre-line">
                          {factions[activeFactionIndex].description}
                        </div>

                        {/* Aesthetic HUD visualization box */}
                        <div className="border border-[#1a1a1a] h-24 relative overflow-hidden flex items-center justify-center bg-black/40 rounded-lg">
                          <div className="absolute inset-0 bg-[radial-gradient(#32cd32_1px,transparent_1px)] bg-[size:16px_16px] opacity-[0.03]" />
                          <svg className="absolute w-full h-full stroke-[#444] stroke-[0.75]" viewBox="0 0 350 80">
                            <circle cx="175" cy="40" r="22" fill="none" stroke="#222" />
                            <circle cx="175" cy="40" r="14" fill="none" stroke="#32CD32" strokeDasharray="3,1" className="animate-spin" style={{ animationDuration: '24s', transformOrigin: 'center' }} />
                            <line x1="20" y1="40" x2="140" y2="40" />
                            <line x1="210" y1="40" x2="330" y2="40" />
                            <text x="175" y="70" textAnchor="middle" className="fill-[#555] text-[7.5px] font-mono uppercase tracking-widest">SUB_CORE VECTOR DIAGRAM</text>
                          </svg>
                          <span className="text-[8.5px] border border-[#32CD32]/30 text-[#32CD32]/80 bg-black/80 p-1 px-2.5 rounded font-mono tracking-wider">
                            SECURE SECTOR RECLAMATION SIGNAL LOCKED
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">No faction data loaded.</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "socials" && (
              <SocialGalleryTab
                entries={vaultEntries}
                onUpdateEntry={handleUpdateEntry}
                onNavigateToVault={(entry) => handleNavigateToVaultEntry(entry.id)}
              />
            )}
          </div>
        </main>

        {/* RIGHT RAIL: UNIFIED INTUITIVE COGNITIVE ASSISTANT (Object Analysis) */}
        <aside className="hidden xl:flex w-80 border-l border-[#222] flex-col bg-[#0A0A0B] shrink-0 z-10 p-4 justify-between">
          <div className="flex-1 flex flex-col gap-5 overflow-hidden">
            
            {/* Header / active view metrics display */}
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.25em] text-white border-b border-[#222] pb-3 mb-3 font-semibold select-none">
                Object Analysis // HUD
              </h3>

              {activeTab === "vault" && selectedVaultEntry ? (
                <div className="space-y-3 bg-[#080809] border border-[#1a1a1a] p-3 rounded select-none">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#111] border border-[#222] flex items-center justify-center">
                      <div className="w-4 h-4 border border-[#32CD32] rotate-45 select-none" />
                    </div>
                    <div>
                      <div className="text-[9px] text-[#555] uppercase font-bold">SPEC CLASSIFICATION</div>
                      <div className="text-xs text-white uppercase tracking-wider font-semibold truncate max-w-[180px]">
                        {selectedVaultEntry.title}
                      </div>
                    </div>
                  </div>

                  {/* Aesthetic geometry metrics blocks */}
                  <div className="space-y-1 pt-1 border-t border-[#1D1D1F]/50">
                    <div className="flex justify-between text-[9px] text-[#555]">
                      <span>GRID COMPRESSION STABILITY</span>
                      <span className="text-[#32CD32] font-bold">NOMINAL_94%</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-1">
                      <div className="bg-[#32CD32] rounded-sm" />
                      <div className="bg-[#32CD32] rounded-sm" />
                      <div className="bg-[#32CD32] rounded-sm" />
                      <div className="bg-[#111] rounded-sm" />
                    </div>
                  </div>
                </div>
              ) : activeTab === "mesh" ? (
                <div className="space-y-3 bg-[#080809] border border-[#1a1a1a] p-3 rounded select-none">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#111] border border-[#222] flex items-center justify-center">
                      <Compass className="w-5 h-5 text-[#32CD32]" />
                    </div>
                    <div>
                      <div className="text-[9px] text-[#555] uppercase font-bold">Mesh System coordinates</div>
                      <div className="text-xs text-white uppercase tracking-wider font-semibold">
                        {spatialNodes.length} Core Nodes mapped
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 pt-1 border-t border-[#1d1d1f]/50">
                    <div className="flex justify-between text-[9px] text-[#555]">
                      <span>SPATIAL ALIGN SECTIONS</span>
                      <span className="text-[#32CD32] font-bold">SEC_07</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-1">
                      <div className="bg-[#32CD32]" />
                      <div className="bg-[#32CD32]" />
                      <div className="bg-[#111]" />
                      <div className="bg-[#111]" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-[#080809] border border-[#1a1a1a] p-3 rounded select-none">
                  <div className="flex items-center space-x-3 flex-wrap">
                    <div className="w-10 h-10 bg-[#111] border border-[#222] flex items-center justify-center">
                      <Activity className="w-5 h-5 text-[#32CD32]" />
                    </div>
                    <div>
                      <div className="text-[9px] text-[#555] uppercase font-bold">Objectives Operational Load</div>
                      <div className="text-xs text-white uppercase tracking-wider font-semibold">
                        {triageObjectives.length} Active Missions
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 pt-1 border-t border-[#1d1d1f]/50">
                    <div className="flex justify-between text-[9px] text-[#555]">
                      <span>REACTOR COGNITION</span>
                      <span className="text-[#32CD32] font-bold">STABLE</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-1">
                      <div className="bg-[#32CD32]" />
                      <div className="bg-[#32CD32]" />
                      <div className="bg-[#32CD32]" />
                      <div className="bg-[#32CD32]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* AI Assistant Chat widget inside the HUD sidebar block */}
            <div className="flex-1 flex flex-col border border-[#1a1a1a] bg-black/40 rounded-md p-3 overflow-hidden">
              <div className="flex justify-between items-center text-[9.5px] border-b border-[#222] pb-2 mb-2">
                <span className="text-[#A0A0A5] tracking-[0.15em] font-bold uppercase flex items-center gap-1.5 select-none">
                  <Cpu className="w-3.5 h-3.5 text-[#32CD32]" /> SLATE AI ORACLE
                </span>
                <button
                  onClick={() => {
                    setAiHistory([
                      {
                        role: "model",
                        text: "### [SLATE AI ORACLE CHASSIS FLUSHED]\nStandby context active. Provide a custom creative prompt..."
                      }
                    ]);
                    logConsoleMessage("AI ORACLE CHATHISTORY RE-ALIGNED.");
                  }}
                  className="p-1 hover:text-[#32CD32] transition"
                  title="Clear Chat History"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
              </div>

              {/* Chat conversations list */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-[11px] scrollbar-thin scrollbar-thumb-[#111]">
                {aiHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded border leading-relaxed select-text ${
                      item.role === "user"
                        ? "bg-[#111]/80 border-[#333] text-white self-end ml-4 font-mono text-[10.5px]"
                        : "bg-[#080809] border-[#1a1a1a] text-[#A0A0A5] mr-4 font-sans whitespace-pre-line text-[11px]"
                    }`}
                  >
                    {item.text}
                  </div>
                ))}

                {aiLoading && (
                  <div className="flex items-center gap-2 text-[10px] text-[#32CD32] italic animate-pulse bg-black/50 p-2 border border-[#32CD32]/30 rounded">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    CORE TRANSLATION SIGNAL EXPANSION IN PROGRESS...
                  </div>
                )}
              </div>

              {/* Chat input box */}
              <div className="mt-3 relative">
                <input
                  type="text"
                  placeholder="Query system Oracle core..."
                  value={aiChatPrompt}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !aiLoading) handleSendMessageToOracle();
                  }}
                  onChange={(e) => setAiChatPrompt(e.target.value)}
                  disabled={aiLoading}
                  className="w-full bg-black border border-[#222] focus:border-[#32CD32] p-2 pr-9 text-xs rounded text-white outline-none placeholder-[#444]"
                />
                <button
                  onClick={() => handleSendMessageToOracle()}
                  disabled={aiLoading || !aiChatPrompt.trim()}
                  className="absolute right-1.5 top-1.5 p-1.5 text-[#666] hover:text-[#32CD32] transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick action helper presets */}
            <div className="space-y-1">
              <span className="text-[8px] text-[#444] uppercase tracking-wider font-bold block select-none">
                AI PRESETS PROTOCOLS //
              </span>
              <div className="grid grid-cols-2 gap-1 text-[9px] uppercase font-bold select-none">
                <button
                  onClick={() =>
                    handleSendMessageToOracle(
                      "Generate a tactical loadout specification sheet for highly ventilated cargo jackets."
                    )
                  }
                  className="p-1 px-1.5 text-left border border-[#222] hover:border-[#32CD32] hover:text-white rounded truncate"
                >
                  🧥 Vent Coat spec
                </button>
                <button
                  onClick={() =>
                    handleSendMessageToOracle(
                      "Compile world lore entry regarding the Tectonic Stabilization Faction friction vectors."
                    )
                  }
                  className="p-1 px-1.5 text-left border border-[#222] hover:border-[#32CD32] hover:text-white rounded truncate"
                >
                  🪐 Tectonic Lore
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#222] select-none">
            <button
              onClick={() => {
                logConsoleMessage(`DEPLOY DATA RE-ROUTED TO MASTER OPERATIVE DIVISION CHANNEL`);
                alert("STAGING BLUEPRINTS DEPLOY SUCCESS // OPERATIVE HARNESS PRE-LOADED");
              }}
              className="w-full py-2.5 bg-transparent border border-[#32CD32] text-[#32CD32] text-[10.5px] uppercase tracking-[0.2em] hover:bg-[#32CD32] hover:text-black transition-all font-bold cursor-pointer rounded"
            >
              DEPLOY TO OPERATIVE GRID
            </button>
          </div>
        </aside>
      </div>

      {/* FOOTER TERMINAL INPUT AND REALTIME LOGS */}
      <footer className="h-20 sm:h-12 border-t border-[#222] bg-[#050505] flex flex-col sm:flex-row items-stretch sm:items-center px-4 justify-between gap-2 py-2 shrink-0 z-20 select-none">
        
        {/* Interactive command script form */}
        <form onSubmit={handleConsoleSubmit} className="flex-1 flex items-center min-w-0 pr-1 sm:pr-4">
          <span className="text-[#32CD32] mr-3 font-extrabold select-none animate-pulse">{">"}</span>
          <input
            type="text"
            placeholder="Type console commands (e.g. 'help', 'clear', 'scan theme', 'boost density')..."
            value={consoleInput}
            onChange={(e) => setConsoleInput(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-[11px] text-[#32CD32] font-mono placeholder-[#444] text-ellipsis"
          />
        </form>

        <div className="sm:h-4 w-[1px] bg-[#222] hidden sm:block"></div>

        {/* Console logs output segment with audio-visual system feed */}
        <div className="flex-1 hidden md:flex items-center justify-between overflow-hidden relative min-w-0 px-3 gap-3">
          <style>{`
            @keyframes scan-waveform-1 {
              0%, 100% { height: 3px; }
              50% { height: 16px; }
            }
            @keyframes scan-waveform-2 {
              0%, 100% { height: 6px; }
              50% { height: 11px; }
            }
            @keyframes scan-waveform-3 {
              0%, 100% { height: 2px; }
              50% { height: 14px; }
            }
            @keyframes scan-waveform-4 {
              0%, 100% { height: 5px; }
              50% { height: 13px; }
            }
          `}</style>

          <div className="h-full flex items-center text-[9.5px] text-[#555] font-mono leading-none truncate max-w-[280px]">
            {consoleLogs[consoleLogs.length - 1]}
          </div>

          <div className="flex items-center gap-1.5 px-2 bg-black/40 border border-[#111] rounded h-7 shrink-0 select-none">
            <span className="text-[7.5px] text-[#444] font-extrabold tracking-widest uppercase">SIGNAL_FEED</span>
            <div className="flex items-end gap-0.5 h-4.5 pb-0.5">
              {Array.from({ length: 14 }).map((_, i) => {
                const anims = ["scan-waveform-1", "scan-waveform-2", "scan-waveform-3", "scan-waveform-4"];
                const speeds = ["0.9s", "0.7s", "1.1s", "0.8s", "0.95s", "0.6s", "1.2s", "0.8s", "1.05s", "0.75s", "1s", "0.85s", "0.9s", "1.15s"];
                const animType = anims[i % anims.length];
                return (
                  <div
                    key={i}
                    className="w-[1.5px] rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: isScanning ? "#32CD32" : "#222",
                      boxShadow: isScanning ? "0 0 5px rgba(50, 205, 50, 0.6)" : "none",
                      height: isScanning ? "auto" : "3px",
                      animation: isScanning ? `${animType} ${speeds[i]} ease-in-out infinite` : "none"
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="sm:h-4 w-[1px] bg-[#222] hidden sm:block"></div>

        {/* Global status details footer indicators */}
        <div className="flex items-center space-x-4 shrink-0 justify-end text-[9.5px]">
          <div className="flex items-center space-x-1.5 bg-black/50 border border-[#222] px-2 py-0.5 rounded">
            <div className="w-1.5 h-1.5 bg-[#32CD32] rounded-full"></div>
            <span className="text-[#444] uppercase font-bold text-[8px] tracking-widest">SECURE_LINK</span>
          </div>
          <span className="text-[#444] text-[9.5px] font-mono">NODE: 0x88F2</span>
        </div>
      </footer>

      {isScanning && (
        <SystemScanOverlay
          onComplete={handleScanComplete}
          density={density}
          syncIndex={syncIndex}
          activeTab={activeTab}
        />
      )}
    </div>
  );
}
