import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  Cpu, 
  HelpCircle, 
  Plus, 
  Sparkles, 
  X, 
  RefreshCw, 
  Zap, 
  CheckCircle2, 
  Star, 
  AlertTriangle, 
  Play, 
  Pause, 
  Layers, 
  Flame, 
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Sliders,
  Terminal,
  Code,
  Pencil
} from 'lucide-react';
import { SmartSheet, SmartRow, SmartColumn, PlanningMode } from './types';

interface SmartSheetGridProps {
  sheet: SmartSheet;
  mode: PlanningMode;
  onUpdateRow: (rowId: string, newData: any) => void;
  onAddRow: () => void;
  onDeleteRow: (rowId: string) => void;
  onSendToAICore?: (row: SmartRow) => void;
  isNormalMode?: boolean;
  aiModel?: string;
  onGridMetaChange?: (meta: { selectedRowIds: string[]; gridFilter: string }) => void;
}

export default function SmartSheetGrid({ 
  sheet, 
  mode, 
  onUpdateRow, 
  onAddRow, 
  onDeleteRow, 
  onSendToAICore,
  isNormalMode = false,
  aiModel = "gemini-3.5-flash",
  onGridMetaChange
}: SmartSheetGridProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [selectedModel, setSelectedModel] = useState(aiModel);

  // Sync with global model selection when it swaps
  React.useEffect(() => {
    setSelectedModel(aiModel);
  }, [aiModel]);
  const [promptTemplate, setPromptTemplate] = useState("Perform risk assessment on task: {task} with priority {priority}");
  const [loadingRowIds, setLoadingRowIds] = useState<Record<string, boolean>>({});

  // Multiple Row Selection / Batch State
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [gridFilter, setGridFilter] = useState<"All" | "High" | "In Progress" | "Blocked" | "Complete">("All");

  // Timeline Configurations
  const [timelineScale, setTimelineScale] = useState<"Days" | "Weeks" | "Quarters">("Days");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [highlightCritical, setHighlightCritical] = useState(false);

  // Orbit Physics & Continuous Rotator state
  const [rotationSpeed, setRotationSpeed] = useState(1.0);
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);
  const [orbitAngleOffset, setOrbitAngleOffset] = useState(0);
  const [gravityPullScale, setGravityPullScale] = useState(1.0);
  const [riskStormActive, setRiskStormActive] = useState(false);
  const [pulseBeamsActive, setPulseBeamsActive] = useState(true);

  // Node Mode Interactive states
  const [nodeLayout, setNodeLayout] = useState<"auto" | "timeline" | "manual">("auto");
  const [draggedNode, setDraggedNode] = useState<{ id: string; startX: number; startY: number; startNodeX: number; startNodeY: number } | null>(null);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [tempNodeTitle, setTempNodeTitle] = useState<string>("");
  const [nodeViews, setNodeViews] = useState<Record<string, "collapsed" | "expanded">>({});

  // Command Prompt Input, History & Auto-Complete states
  const [commandInput, setCommandInput] = useState<string>("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [commandLogs, setCommandLogs] = useState<string[]>([
    "LATTICE NETWORK SYNAPSES ONLINE [PORT 3000].",
    "DEVICES CONFIGURED ACCORDING TO SYSTEM TOPOLOGY.",
    "INPUT HELP TO DISCOVER SUPPORTED WORKSPACE COMMANDS."
  ]);

  const commandSuggestions = ["help", "clear", "add ", "complete ", "risk ", "inspect ", "optimize"];

  const isPlannerRow = (row: SmartRow) => Boolean(row?.data?.plan_id);

  const getPlannerExecutor = () => {
    try {
      return (window.parent && window.parent !== window ? (window.parent as any).VAM : (window as any).VAM)?.SmartSheetsPlanExecutor || null;
    } catch (_error) {
      return null;
    }
  };

  const invokePlannerAction = (action: string, row: SmartRow) => {
    const executor = getPlannerExecutor();
    if (!executor || typeof executor[action] !== "function") return;
    executor[action](row.id);
  };

  const getStatusLabel = (status: string) => {
    if (!isNormalMode) return status;
    const mappings: Record<string, string> = {
      "Starting": "Ready",
      "In Progress": "Work in progress",
      "Complete": "Done",
      "Blocked": "Waiting on dependency",
      "Warning": "Needs check",
      "High Risk": "Critical target"
    };
    return mappings[status] || status;
  };

  const selectedRow = sheet.rows.find(r => r.id === selectedRowId);

  useEffect(() => {
    if (typeof onGridMetaChange === "function") {
      onGridMetaChange({
        selectedRowIds,
        gridFilter,
      });
    }
  }, [selectedRowIds, gridFilter, onGridMetaChange]);

  // continuous Orbit angle tick requestAnimationFrame loop
  useEffect(() => {
    if (mode !== "ORBIT" || isOrbitPaused) return;
    let animFrame: number;
    const tick = () => {
      setOrbitAngleOffset(prev => prev + 0.008 * rotationSpeed);
      animFrame = requestAnimationFrame(tick);
    };
    animFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrame);
  }, [mode, isOrbitPaused, rotationSpeed]);

  // Handle Command Submission
  const executeSystemCommand = (inputStr: string) => {
    const q = inputStr.trim();
    if (!q) return;

    // Save history
    setCommandHistory(prev => [q, ...prev].slice(0, 30));
    setHistoryIndex(-1);

    const args = q.split(" ");
    const action = args[0].toLowerCase();
    const commandLogsCopy = [...commandLogs, `> ${q}`];

    if (action === "help") {
      setCommandLogs([
        ...commandLogsCopy,
        "SUPPORTED LATTICE OS OPERATIONS:",
        "  help                             - Prints available operations dashboard.",
        "  clear                            - Purges diagnostic terminal log blocks.",
        "  add <task title...>              - Appends a new data node cleanly.",
        "  complete <task_id>               - Progresses row status to Complete instantly.",
        "  risk <task_id> <0.0-1.0>         - Adjusts threat score probability criteria.",
        "  inspect <task_id>                - Dumps complete dynamic row context and descendants.",
        "  optimize                         - Triggers analysis loops on all pending high risk nodes."
      ]);
      setCommandInput("");
      return;
    }

    if (action === "clear") {
      setCommandLogs(["Lattice operational log buffers purged."]);
      setCommandInput("");
      return;
    }

    if (action === "optimize") {
      let runCount = 0;
      sheet.rows.forEach(r => {
        if (r.data.priority === "High" && r.data.status !== "Complete") {
          handleExecuteAI(r);
          runCount++;
        }
      });
      setCommandLogs([...commandLogsCopy, `SUCCESS: Dispatched automation requests to Gemini Core on ${runCount} High Priority nodes.`]);
      setCommandInput("");
      return;
    }

    if (action === "inspect") {
      const targetId = args[1];
      if (!targetId) {
        setCommandLogs([...commandLogsCopy, "ERROR: Provide target node ID. Syntax: inspect <row_id>"]);
        setCommandInput("");
        return;
      }
      const item = sheet.rows.find(r => r.id === targetId);
      if (!item) {
        setCommandLogs([...commandLogsCopy, `ERROR: Node "${targetId}" not found.`]);
        setCommandInput("");
        return;
      }
      
      const downstream = sheet.rows.filter(r => r.data.dependency === targetId).map(r => r.id);
      setCommandLogs([
        ...commandLogsCopy,
        `SYSTEM DIAGNOSTIC GRAPH FOR MODULE [ID: ${item.id}]`,
        `  TITLE:       ${item.data.task || item.id}`,
        `  TYPE:        ${item.type || "Undefined"}`,
        `  STATUS:      ${item.data.status || "Starting"}`,
        `  PROGRESS:    ${item.data.progress || 0}%`,
        `  CONFIDENCE:  ${item.probability || 50}%`,
        `  DEPENDENCY:  ${item.data.dependency || "None"}`,
        `  DESCENDANTS: [ ${downstream.join(", ") || "None"} ]`,
        `  TELEMETRY:   ${JSON.stringify({ risk: item.data.risk, angle: item.orbitAngle })}`
      ]);
      setCommandInput("");
      return;
    }

    if (action === "add") {
      const taskText = args.slice(1).join(" ");
      if (!taskText) {
        setCommandLogs([...commandLogsCopy, "ERROR: Missing task title string. Syntax: add <Title Name>"]);
        setCommandInput("");
        return;
      }
      onAddRow();
      setCommandLogs([...commandLogsCopy, `SUCCESS: Appended new workspace module: "${taskText}"`]);
      setCommandInput("");
      return;
    }

    if (action === "complete") {
      const targetId = args[1];
      if (!targetId) {
        setCommandLogs([...commandLogsCopy, "ERROR: Missing target row ID point. Syntax: complete <row_id>"]);
        setCommandInput("");
        return;
      }
      const rowToUpdate = sheet.rows.find(r => r.id === targetId);
      if (!rowToUpdate) {
        setCommandLogs([...commandLogsCopy, `ERROR: Row ID "${targetId}" not found in spreadsheet.`]);
        setCommandInput("");
        return;
      }
      onUpdateRow(targetId, { data: { ...rowToUpdate.data, status: "Complete", progress: 100 } });
      setCommandLogs([...commandLogsCopy, `SUCCESS: Resolved task status of row [ID: ${targetId}] to Complete (100%).`]);
      setCommandInput("");
      return;
    }

    if (action === "risk") {
      const targetId = args[1];
      const weight = parseFloat(args[2]);
      if (!targetId || isNaN(weight)) {
        setCommandLogs([...commandLogsCopy, "ERROR: Provide correct row ID and scale limit. Syntax: risk <row_id> <0.0-1.0>"]);
        setCommandInput("");
        return;
      }
      const rowToUpdate = sheet.rows.find(r => r.id === targetId);
      if (!rowToUpdate) {
        setCommandLogs([...commandLogsCopy, `ERROR: Target row id "${targetId}" not located.`]);
        setCommandInput("");
        return;
      }
      onUpdateRow(targetId, { data: { ...rowToUpdate.data, risk: weight }, probability: Math.round((1 - weight) * 100) });
      setCommandLogs([...commandLogsCopy, `SUCCESS: Structured threat index weight of ${targetId} updated to ${weight}.`]);
      setCommandInput("");
      return;
    }

    setCommandLogs([...commandLogsCopy, `COMMAND EXCEPTION: Unrecognized token "${action}". Type "help" for dynamic controls.`]);
    setCommandInput("");
  };

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx < commandHistory.length) {
        setHistoryIndex(nextIdx);
        setCommandInput(commandHistory[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const prevIdx = historyIndex - 1;
      if (prevIdx >= 0) {
        setHistoryIndex(prevIdx);
        setCommandInput(commandHistory[prevIdx]);
      } else {
        setHistoryIndex(-1);
        setCommandInput("");
      }
    }
  };

  // Execute AI Call on row using custom parameters
  const handleExecuteAI = async (row: SmartRow) => {
    setLoadingRowIds(prev => ({ ...prev, [row.id]: true }));
    try {
      let formattedPrompt = promptTemplate;
      Object.keys(row.data).forEach(key => {
        const val = row.data[key];
        formattedPrompt = formattedPrompt.replaceAll(`{${key}}`, typeof val === 'object' ? JSON.stringify(val) : String(val !== undefined ? val : ""));
      });

      const response = await fetch("/api/gemini/custom-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          prompt: formattedPrompt,
          data: row.data,
        })
      });

      if (!response.ok) {
        throw new Error("API Route Failed");
      }

      const resData = await response.json();
      onUpdateRow(row.id, {
        data: {
          ...row.data,
          custom_ai_result: resData.text || "Insight processed successfully.",
        }
      });
    } catch (err) {
      onUpdateRow(row.id, {
        data: {
          ...row.data,
          custom_ai_result: "Check local environment API keys.",
        }
      });
    } finally {
      setLoadingRowIds(prev => ({ ...prev, [row.id]: false }));
    }
  };

  // Filtering on Grid list items
  const filteredRows = sheet.rows.filter(row => {
    if (gridFilter === "All") return true;
    if (gridFilter === "High") return row.data.priority === "High";
    if (gridFilter === "In Progress") return row.data.status === "In Progress";
    if (gridFilter === "Blocked") return row.data.status === "Blocked";
    if (gridFilter === "Complete") return row.data.status === "Complete" || row.data.progress === 100;
    return true;
  });

  // Calculate dynamic stats metrics
  const totalAmountSum = sheet.rows.reduce((sum, r) => sum + (parseFloat(r.data.amount) || 0), 0);
  const averageProgress = sheet.rows.length > 0 ? Math.round(sheet.rows.reduce((sum, r) => sum + (parseInt(r.data.progress) || 0), 0) / sheet.rows.length) : 0;
  const averageProbability = sheet.rows.length > 0 ? Math.round(sheet.rows.reduce((sum, r) => sum + (r.probability || 0), 0) / sheet.rows.length) : 0;

  // Toggle Selection For All Items
  const toggleSelectAll = () => {
    if (selectedRowIds.length === filteredRows.length) {
      setSelectedRowIds([]);
    } else {
      setSelectedRowIds(filteredRows.map(r => r.id));
    }
  };

  // Toggle selection for single item
  const toggleSelectRow = (id: string) => {
    setSelectedRowIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Apply Action on selected rows in batch
  const handleBatchOperation = (operation: "Complete" | "High" | "Delete") => {
    selectedRowIds.forEach(id => {
      const rowItem = sheet.rows.find(r => r.id === id);
      if (!rowItem) return;
      
      if (operation === "Complete") {
        onUpdateRow(id, { data: { ...rowItem.data, status: "Complete", progress: 100 } });
      } else if (operation === "High") {
        onUpdateRow(id, { data: { ...rowItem.data, priority: "High" } });
      } else if (operation === "Delete") {
        onDeleteRow(id);
      }
    });
    setSelectedRowIds([]);
  };

  // Helper variable to evaluate critical path (tasks along dependencies sequence)
  const isCriticalPath = (nodeId: string): boolean => {
    const visited = new Set<string>();
    let currentId: string | null = nodeId;
    while (currentId) {
      if (visited.has(currentId)) break;
      visited.add(currentId);
      const row = sheet.rows.find(r => r.id === currentId);
      currentId = row?.data.dependency || null;
    }
    return visited.size > 2; // Long chains are critical
  };


  // RENDURING PRECISE MODES SECURE
  // ============================================

  if (mode === "HELP") {
    const allKeys = Array.from(new Set(sheet.rows.flatMap(r => Object.keys(r.data)))).filter(k => k !== 'custom_ai_result');
    return (
      <div className="h-full overflow-y-auto p-8 font-sans bg-transparent">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="glass-card bg-slate-950/80 border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-1">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-indigo-300">SYSTEM ASSISTANT GUIDE</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white mb-2">LATTICE // GLASS Workspace Architecture</h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Understand the core neural flow, formula processing engine, and dynamic AI-powered context models integrated directly inside your interactive command frames.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
            <div className="glass-card bg-slate-950/80 border border-white/5 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-widest text-white border-b border-white/10 pb-2">Core Workflow Controls</h3>
              <div className="space-y-3 font-mono text-[10px] text-slate-400">
                <p>ðŸ’¡ <strong className="text-slate-200">GRID VIEWS:</strong> Feature checkbox batch controls, filter selectors, and instant spreadsheet synchronization.</p>
                <p>ðŸ•’ <strong className="text-slate-200">TIMELINE:</strong> Toggle Days / Weeks view. Render 3D dynamic Diamond Milestones and dependency connectors.</p>
                <p>ðŸŽ¨ <strong className="text-slate-200">GRAPH NODES:</strong> Bypasses dragging CSS latency instantly. Port connector lines align live dynamically.</p>
                <p>ðŸ’« <strong className="text-slate-200">ORBIT ENGINE:</strong> kontinuierliche rotation of galaxies around Core project scale sun. Supports adjustable speed variables.</p>
              </div>
            </div>

            <div className="glass-card bg-slate-950/80 border border-white/5 rounded-2xl p-5 space-y-4 font-mono text-[10px]">
              <h3 className="text-xs uppercase tracking-widest text-white border-b border-white/10 pb-2">Hotkeys & Terminal Commands</h3>
              <div className="space-y-2">
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span>Undo Backtrack</span>
                  <span className="text-indigo-400">Ctrl + Z</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span>Redo Forward</span>
                  <span className="text-indigo-400">Ctrl + Y</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span>Add Node Module</span>
                  <span className="text-indigo-400">add &lt;Title&gt;</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span>Inspect Schema JSON</span>
                  <span className="text-indigo-400">inspect &lt;id&gt;</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span>Cascade Resolve</span>
                  <span className="text-indigo-400">complete &lt;id&gt;</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "TIMELINE") {
    // Elegant Multi-row Timeline
    const phaseLimits = timelineScale === "Days" ? 14 : timelineScale === "Weeks" ? 8 : 4;
    const days = Array.from({ length: phaseLimits }, (_, i) => i + 1);
    
    return (
      <div className="h-full flex flex-col font-mono overflow-auto p-6 space-y-4 select-none">
        
        {/* Sub-Header Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 border-b border-white/10 pb-3">
          <div>
            <span className="text-[9px] uppercase tracking-[0.2em] text-indigo-400 font-bold">Chronology Space-Time View</span>
            <h2 className="text-[15px] font-bold text-white uppercase tracking-tight">Phase Scheduling Track</h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Highlighting Critical Toggle */}
            <button
              onClick={() => setHighlightCritical(!highlightCritical)}
              className={`px-3 py-1 rounded border text-[9px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                highlightCritical 
                  ? "bg-rose-500/10 border-rose-500 text-rose-300" 
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20"
              }`}
            >
              <Flame className="w-3 h-3 text-rose-400" />
              <span>Critical Path</span>
            </button>

            {/* Scale Selector */}
            <div className="flex bg-white/5 border border-white/10 rounded-lg p-0.5 text-[9px]">
              {(["Days", "Weeks", "Quarters"] as const).map(scale => (
                <button
                  key={scale}
                  onClick={() => setTimelineScale(scale)}
                  className={`px-2.5 py-0.5 rounded uppercase font-bold tracking-wider transition-all cursor-pointer ${
                    timelineScale === scale ? "bg-indigo-500 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {scale}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chronology Display Canvas */}
        <div className="flex-1 min-w-[850px] border border-white/10 rounded-xl overflow-hidden bg-black/40 flex flex-col relative">
          
          {/* Header row numbers representing day increments / timeline scale */}
          <div className="grid grid-cols-12 border-b border-white/10 bg-white/5 h-10 items-center shrink-0 text-center">
            <div className="col-span-3 border-r border-white/10 text-[10px] text-left px-4 uppercase text-slate-300 font-bold">Task Elements</div>
            <div className="col-span-9 grid grid-cols-12 h-full items-center text-[9px] text-slate-400 uppercase font-bold tracking-wider">
              {days.map(d => (
                <div key={d} className="border-r border-white/5 h-full flex items-center justify-center">
                  {timelineScale === "Days" ? `PHASE ${d}` : timelineScale === "Weeks" ? `WEEK ${d}` : `Q${d}`}
                </div>
              ))}
            </div>
          </div>

          {/* Scrolling Timeline Rows with SVG curve connectors overlay */}
          <div className="flex-1 divide-y divide-white/5 overflow-y-auto relative min-h-[400px]">
            
            {/* Absolute SVG overlay drawing connector arcs for timeline columns linkage */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {sheet.rows.map((row, rIdx) => {
                const depId = row.data.dependency;
                if (!depId) return null;
                const parentIdx = sheet.rows.findIndex(pr => pr.id === depId);
                if (parentIdx === -1) return null;

                const startCol = row.data.start_date !== undefined ? parseInt(row.data.start_date) : 2;
                const parentStartCol = sheet.rows[parentIdx].data.start_date !== undefined ? parseInt(sheet.rows[parentIdx].data.start_date) : 1;

                // Simple coordinate calculation
                const startY = parentIdx * 64 + 32;
                const endY = rIdx * 64 + 32;
                const startX = 220 + parentStartCol * 45;
                const endX = 220 + startCol * 45;

                return (
                  <path
                    key={`tline-${row.id}`}
                    d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2} ${endX} ${endY}`}
                    fill="none"
                    stroke={selectedRowId === row.id ? "#818CF8" : "rgba(129, 140, 248, 0.15)"}
                    strokeWidth={selectedRowId === row.id ? 2 : 1.2}
                    strokeDasharray={row.data.status === "Blocked" ? "2 2" : undefined}
                    className="transition-all"
                  />
                );
              })}
            </svg>

            {sheet.rows.map((row) => {
              const name = row.data[sheet.columns[0]?.key || 'task'] || "Untitled entry";
              const priority = row.data.priority || "Medium";
              const progress = row.data.progress !== undefined ? parseInt(row.data.progress) : 50;
              const status = row.data.status || "Starting";

              // Real-time editable dates synced with row.data
              const rawStart = row.data.start_date !== undefined ? parseInt(row.data.start_date) : 3;
              const rawEnd = row.data.end_date !== undefined ? parseInt(row.data.end_date) : 8;

              // Scale dates gracefully to limits
              const startDay = Math.min(phaseLimits, Math.max(1, rawStart));
              const endDay = Math.min(phaseLimits + 1, Math.max(startDay + 1, rawEnd));
              const isMilestone = startDay === endDay || (endDay - startDay === 1 && progress === 100);

              const isHovered = hoveredRow === row.id;
              const isSelected = selectedRowId === row.id;
              const belongsToCritical = highlightCritical && isCriticalPath(row.id);

              return (
                <div 
                  key={row.id} 
                  onMouseEnter={() => setHoveredRow(row.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onClick={() => setSelectedRowId(row.id)}
                  className={`grid grid-cols-12 h-16 items-center px-0 transition-all cursor-pointer relative z-10 ${
                    isSelected ? 'bg-indigo-500/10' : isHovered ? 'bg-white/[0.03]' : 'bg-transparent'
                  }`}
                >
                  {/* Task Name Column */}
                  <div className="col-span-3 h-full border-r border-white/10 flex flex-col justify-center px-4 relative">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        priority === 'High' ? 'bg-rose-500 animate-pulse' : priority === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`} />
                      <span className={`text-xs text-white font-bold truncate uppercase tracking-tighter ${belongsToCritical ? 'text-amber-400 font-extrabold' : ''}`}>
                        {belongsToCritical && "âš ï¸ "}{name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[8px] text-slate-500 mt-1 uppercase">
                      <span>{status}</span>
                      <span>{progress}%</span>
                    </div>
                  </div>

                  {/* Horizontal Bar Visualizer */}
                  <div className="col-span-9 h-full grid grid-cols-12 relative items-center">
                    <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
                      {days.map(d => (
                        <div key={d} className="border-r border-white/[0.02] h-full" />
                      ))}
                    </div>

                    {isMilestone ? (
                      /* Rendering Diamond Milestones */
                      <div 
                        className="absolute w-5 h-5 border flex items-center justify-center cursor-pointer rotate-45 group h-5 w-5 bg-indigo-500/20 border-indigo-400 hover:border-white transition-all shadow-[0_0_12px_rgba(129,140,248,0.5)] z-20"
                        style={{ gridColumnStart: startDay }}
                        title={`Phase Milestone diamond: ${name}`}
                      >
                        <div className="w-2.5 h-2.5 bg-indigo-300 rounded-sm hover:scale-110" />
                        <span className="-rotate-45 absolute -top-4 font-black text-[7px] text-[#818CF8]">PHASE {startDay}</span>
                      </div>
                    ) : (
                      /* Standard row gantt blocks with inline resize operations */
                      <div 
                        className={`h-8 rounded-lg relative overflow-hidden flex items-center border group/bar transition-all select-none ${
                          belongsToCritical ? "ring-2 ring-rose-500/70 border-rose-400 animate-pulse" : ""
                        }`}
                        style={{
                          gridColumnStart: startDay, 
                          gridColumnEnd: endDay,
                          background: isSelected 
                            ? 'rgba(129, 140, 248, 0.35)' 
                            : isHovered 
                              ? 'rgba(129, 140, 248, 0.22)' 
                              : 'rgba(255, 255, 255, 0.04)',
                          borderColor: isSelected 
                            ? 'rgba(129, 140, 248, 0.8)' 
                            : 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        {/* Progress color filled overlay */}
                        <div 
                          className="absolute left-0 bottom-0 top-0 opacity-40 transition-all"
                          style={{ 
                            width: `${progress}%`,
                            backgroundColor: priority === 'High' ? 'rgb(244, 63, 94)' : priority === 'Medium' ? 'rgb(245, 158, 11)' : 'rgb(16, 185, 129)'
                          }}
                        />
                        
                        <div className="absolute inset-0 px-3 flex items-center justify-between z-10 text-[9px] uppercase font-bold text-white tracking-widest leading-none">
                          <span className="truncate">PHASE: {startDay} â†’ {endDay - 1}</span>
                          
                          <div className="flex items-center gap-1 opacity-0 group-hover/bar:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const newStart = Math.max(1, startDay - 1);
                                onUpdateRow(row.id, { data: { ...row.data, start_date: newStart } });
                              }}
                              className="bg-black/80 hover:bg-white text-slate-300 hover:text-black p-0.5 rounded text-[8px] border border-white/10"
                            >
                              â—€
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const newEnd = Math.min(phaseLimits + 1, endDay + 1);
                                onUpdateRow(row.id, { data: { ...row.data, end_date: newEnd } });
                              }}
                              className="bg-black/80 hover:bg-white text-slate-300 hover:text-black p-0.5 rounded text-[8px] border border-white/10"
                            >
                              â–¶
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "NODE") {
    // Generate layout positions
    const nodes = sheet.rows.map((row, idx) => {
      const name = row.data[sheet.columns[0]?.key || 'task'] || "Untitled Node";
      const priority = row.data.priority || "Medium";
      const progress = row.data.progress !== undefined ? parseInt(row.data.progress) : 50;
      const status = row.data.status || "Starting";
      const depId = row.data.dependency || null;
      const parsedStart = row.data.start_date !== undefined ? parseInt(row.data.start_date) : 3;

      let x = 120 + parsedStart * 55;
      let y = 100 + idx * 95;

      if (nodeLayout === "auto") {
        let level = 0;
        let currDep = depId;
        const visited = new Set<string>();
        while (currDep && !visited.has(currDep)) {
          visited.add(currDep);
          level += 1;
          const parent = sheet.rows.find(r => r.id === currDep);
          currDep = parent?.data.dependency || null;
        }
        x = 55 + level * 280;
        y = 100 + idx * 120;
      } else if (nodeLayout === "timeline") {
        x = 80 + parsedStart * 60;
        y = 100 + idx * 110;
      } else if (nodeLayout === "manual") {
        const savedPos = nodePositions[row.id];
        if (savedPos) {
          x = savedPos.x;
          y = savedPos.y;
        } else {
          x = 100 + (idx % 3) * 280;
          y = 100 + Math.floor(idx / 3) * 140;
        }
      }

      return {
        id: row.id,
        name,
        priority,
        progress,
        status,
        depId,
        x,
        y,
        row,
      };
    });

    const handleContainerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (draggedNode && nodeLayout === "manual") {
        const dx = e.clientX - draggedNode.startX;
        const dy = e.clientY - draggedNode.startY;
        setNodePositions(prev => ({
          ...prev,
          [draggedNode.id]: {
            x: draggedNode.startNodeX + dx,
            y: draggedNode.startNodeY + dy
          }
        }));
      }
    };

    const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string, currentX: number, currentY: number) => {
      const target = e.target as HTMLElement;
      if (target.closest('input') || target.closest('select') || target.closest('button') || target.closest('.port')) {
        return;
      }
      
      if (nodeLayout !== "manual") {
        const initialPositions: Record<string, { x: number; y: number }> = {};
        nodes.forEach(n => {
          initialPositions[n.id] = { x: n.x, y: n.y };
        });
        setNodePositions(initialPositions);
        setNodeLayout("manual");
      }

      setDraggedNode({
        id: nodeId,
        startX: e.clientX,
        startY: e.clientY,
        startNodeX: currentX,
        startNodeY: currentY
      });
      e.preventDefault();
    };

    const handlePortClick = (e: React.MouseEvent, nodeId: string, portType: 'input' | 'output') => {
      e.stopPropagation();
      if (portType === 'output') {
        setLinkingFromId(nodeId);
      } else if (portType === 'input' && linkingFromId && linkingFromId !== nodeId) {
        onUpdateRow(nodeId, { data: { ...sheet.rows.find(r => r.id === nodeId)?.data, dependency: linkingFromId } });
        setLinkingFromId(null);
      }
    };

    return (
      <div 
        className="h-full flex flex-col font-mono overflow-hidden p-6 relative select-none bg-black/40"
        onMouseMove={handleContainerMouseMove}
        onMouseUp={() => setDraggedNode(null)}
        onClick={() => setLinkingFromId(null)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 border-b border-white/10 pb-4 mb-4">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#818CF8] font-bold">Neural Topology Frame</span>
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">System Control Board</h2>
            <p className="text-[10px] text-slate-400">Drag connections, toggle states, edit values inline, and edit instantly.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {linkingFromId && (
              <div className="text-[10px] bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 px-2 py-1 rounded animate-pulse">
                Click INPUT port on target node to link dependency
              </div>
            )}
            
            <div className="flex bg-white/5 border border-white/10 rounded-lg p-0.5">
              {(["auto", "timeline", "manual"] as const).map(modeOpt => (
                <button
                  key={modeOpt}
                  onClick={() => setNodeLayout(modeOpt)}
                  className={`px-3 py-1 rounded text-[9px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                    nodeLayout === modeOpt ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {modeOpt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Node Graph Space */}
        <div className="flex-1 w-full bg-black/60 border border-white/10 rounded-xl relative overflow-auto p-4 min-h-[450px]">
          <svg className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-visible z-0">
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(129, 140, 248, 0.45)" />
              </marker>
            </defs>
            {nodes.map(n => {
              if (!n.depId) return null;
              const parentNode = nodes.find(parent => parent.id === n.depId);
              if (!parentNode) return null;

              const isParentExpanded = nodeViews[parentNode.id] === "expanded";
              const isChildExpanded = nodeViews[n.id] === "expanded";

              const startX = parentNode.x + 240; // Adapted for new w-60 (240px wide) cards
              const startY = parentNode.y + (isParentExpanded ? 80 : 35);
              const endX = n.x;
              const endY = n.y + (isChildExpanded ? 80 : 35);

              const strokeColor = selectedRowId === n.id || selectedRowId === parentNode.id ? "rgba(129, 140, 248, 0.9)" : "rgba(255, 255, 255, 0.15)";

              return (
                <g key={`line-${n.id}`}>
                  <path
                    d={`M ${startX} ${startY} C ${(startX + endX) / 2} ${startY}, ${(startX + endX) / 2} ${endY}, ${endX} ${endY}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={selectedRowId === n.id || selectedRowId === parentNode.id ? 2 : 1.2}
                    markerEnd="url(#arrow)"
                  />
                </g>
              );
            })}
          </svg>

          {/* Render Nodes layout */}
          <div className="absolute inset-0 z-10 overflow-visible min-w-[900px]">
            {nodes.map(node => {
              const isSelected = selectedRowId === node.id;
              const isEditing = editingNodeId === node.id;
              const isExpanded = nodeViews[node.id] === "expanded";
              
              const isComplete = node.status === "Complete" || node.status === "Synced" || node.progress === 100;
              const isRisk = node.status === "Warning" || node.status === "High Risk" || node.status === "Blocked";

              return (
                <div
                  key={node.id}
                  style={{ 
                    left: `${node.x}px`, 
                    top: `${node.y}px`,
                    // Bypass transition lag on current dragging node completely!
                    transition: draggedNode?.id === node.id ? "none" : "border-color 0.2s, background-color 0.2s, box-shadow 0.2s, transform 0.2s"
                  }}
                  onMouseDown={(e) => handleNodeMouseDown(e, node.id, node.x, node.y)}
                  onClick={() => setSelectedRowId(node.id)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setEditingNodeId(node.id);
                    setTempNodeTitle(node.name);
                  }}
                  className={`absolute w-60 rounded-xl border cursor-pointer bg-slate-950/95 hover:bg-slate-900/95 shadow-lg select-none group/node ${
                    isSelected 
                      ? "border-indigo-400 ring-2 ring-indigo-400/30" 
                      : isRisk
                        ? "border-rose-500/30 ring-1 ring-rose-500/10 shadow-[0_0_12px_rgba(244,63,94,0.15)]"
                        : isComplete
                          ? "border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.1)]"
                          : "border-white/10"
                  }`}
                >
                  {/* Ports */}
                  <div 
                    onClick={(e) => handlePortClick(e, node.id, 'input')}
                    className="port absolute -left-2 top-1/2 -translate-y-1/2 w-4.5 h-4.5 rounded-full border bg-[#090D16] border-white/20 hover:border-indigo-400 flex items-center justify-center transition-all z-20 text-[6px] text-slate-400"
                  >
                    IN
                  </div>
                  <div 
                    onClick={(e) => handlePortClick(e, node.id, 'output')}
                    className="port absolute -right-2 top-1/2 -translate-y-1/2 w-4.5 h-4.5 rounded-full border bg-[#090D16] border-white/20 hover:border-indigo-400 flex items-center justify-center transition-all z-20 text-[6px] text-slate-400"
                  >
                    OUT
                  </div>

                  <div className="p-3 border-b border-white/5 flex items-center justify-between gap-2">
                    {isEditing ? (
                      <input
                        type="text"
                        value={tempNodeTitle}
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onChange={(e) => setTempNodeTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.stopPropagation();
                            const firstColumnKey = sheet.columns[0]?.key || 'task';
                            onUpdateRow(node.id, { data: { ...node.row.data, [firstColumnKey]: tempNodeTitle } });
                            setEditingNodeId(null);
                          } else if (e.key === 'Escape') {
                            e.stopPropagation();
                            setEditingNodeId(null);
                          }
                        }}
                        onBlur={() => {
                          const firstColumnKey = sheet.columns[0]?.key || 'task';
                          onUpdateRow(node.id, { data: { ...node.row.data, [firstColumnKey]: tempNodeTitle } });
                          setEditingNodeId(null);
                        }}
                        className="text-[10px] bg-slate-900 border border-indigo-400 rounded px-1.5 py-0.5 text-white font-mono w-full focus:outline-none uppercase"
                        autoFocus
                      />
                    ) : (
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <span 
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setEditingNodeId(node.id);
                            setTempNodeTitle(node.name);
                          }}
                          className="text-[10px] text-white font-bold truncate block tracking-wider uppercase flex-1 select-text hover:text-indigo-300 cursor-text"
                          title="Double-click to edit title directly"
                        >
                          {node.name}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingNodeId(node.id);
                            setTempNodeTitle(node.name);
                          }}
                          className="text-slate-500 hover:text-white transition-colors opacity-0 group-hover/node:opacity-100 p-0.5"
                          title="Click to edit node title"
                        >
                          <Pencil className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setNodeViews(prev => ({ ...prev, [node.id]: isExpanded ? "collapsed" : "expanded" }));
                      }}
                      className="p-1 rounded bg-white/5 border border-white/10 text-[8px] text-slate-300 font-bold hover:bg-white/10"
                    >
                      {isExpanded ? "â–²" : "â–¼"}
                    </button>
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[8px] text-slate-400 uppercase">
                        <span className="font-bold">Progress: {node.progress}%</span>
                        
                        {/* Interactive status select dropdown, editable without opening side drawer */}
                        <select
                          value={node.status}
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const newStatus = e.target.value;
                            const newProgress = newStatus === "Complete" ? 100 : (node.progress === 100 ? 90 : node.progress);
                            onUpdateRow(node.id, { 
                              data: { 
                                ...node.row.data, 
                                status: newStatus, 
                                progress: newProgress 
                              } 
                            });
                          }}
                          className={`text-[7.5px] font-mono font-extrabold uppercase px-1 py-0.5 rounded border focus:outline-none transition-colors cursor-pointer ${
                            node.status === "Complete" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" :
                            node.status === "In Progress" ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" :
                            node.status === "Blocked" ? "bg-rose-500/10 border-rose-500/30 text-rose-400" :
                            node.status === "High Risk" ? "bg-amber-500/10 border-amber-500/30 text-amber-400" :
                            "bg-slate-500/10 border-slate-500/30 text-slate-400"
                          }`}
                        >
                          {["Starting", "In Progress", "Complete", "Blocked", "High Risk"].map(st => (
                            <option key={st} value={st} className="bg-slate-950 text-slate-300 font-bold uppercase text-[8px]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Interactive Drag & Slide Progress Track */}
                      <div className="flex items-center gap-1.5 group/slider relative py-1">
                        <span className="text-[7px] text-slate-500 select-none">0%</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={node.progress}
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            onUpdateRow(node.id, { 
                              data: { 
                                ...node.row.data, 
                                progress: val,
                                status: val === 100 ? "Complete" : (node.status === "Complete" ? "In Progress" : node.status)
                              } 
                            });
                          }}
                          className="flex-1 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-indigo-400 hover:accent-indigo-300 transition-all outline-none"
                          title="Slide to change progress instantly"
                        />
                        <span className="text-[7px] text-slate-500 select-none">100%</span>
                      </div>

                      {/* Small Quick Increments for fast adjustments */}
                      <div className="flex items-center justify-between text-[7px] font-mono mt-0.5">
                        <span className="text-slate-500">Quick adjust:</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const val = Math.max(0, node.progress - 10);
                              onUpdateRow(node.id, { 
                                data: { 
                                  ...node.row.data, 
                                  progress: val,
                                  status: val === 100 ? "Complete" : (node.status === "Complete" ? "In Progress" : node.status)
                                } 
                              });
                            }}
                            className="px-1 bg-white/5 border border-white/5 hover:border-white/20 hover:bg-white/10 rounded text-[7px] font-bold text-slate-400 hover:text-white"
                          >
                            -10%
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const val = Math.min(100, node.progress + 10);
                              onUpdateRow(node.id, { 
                                data: { 
                                  ...node.row.data, 
                                  progress: val,
                                  status: val === 100 ? "Complete" : (node.status === "Complete" ? "In Progress" : node.status)
                                } 
                              });
                            }}
                            className="px-1 bg-white/5 border border-white/5 hover:border-white/20 hover:bg-white/10 rounded text-[7px] font-bold text-slate-400 hover:text-white"
                          >
                            +10%
                          </button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="space-y-2 pt-2 border-t border-white/5 text-[9px]">
                        <div className="text-[8px] text-slate-400 leading-normal space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold uppercase">Node ID:</span>
                            <span className="font-mono text-slate-300">{node.id.slice(0, 8)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold uppercase">Dependency Link:</span>
                            <span className="font-mono text-slate-300">{node.depId ? `ID: ${node.depId.slice(0, 5)}` : "None"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold uppercase">Priority:</span>
                            <span className={`font-bold uppercase ${
                              node.priority === 'High' ? 'text-rose-400' :
                              node.priority === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
                            }`}>{node.priority}</span>
                          </div>
                        </div>

                        {/* Direct Select Predecessor Link edit option */}
                        <div className="pt-1.5 border-t border-white/5 space-y-1">
                          <label className="block text-slate-500 font-bold uppercase text-[7.5px] tracking-wider mb-0.5">Predecessor Node Link</label>
                          <select
                            value={node.depId || ""}
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const val = e.target.value || undefined;
                              onUpdateRow(node.id, { data: { ...node.row.data, dependency: val } });
                            }}
                            className="w-full bg-[#0E121E] border border-white/10 rounded p-1 text-[8.5px] uppercase cursor-pointer text-slate-300 font-mono focus:outline-none"
                          >
                            <option value="" className="text-slate-500 font-mono">No Predecessor</option>
                            {sheet.rows
                              .filter(r => r.id !== node.id)
                              .map(r => (
                                <option key={r.id} value={r.id} className="bg-[#0A0D15] text-slate-200 font-mono">
                                  {r.data[sheet.columns[0]?.key || 'task'] || `Node ${r.id.slice(0, 5)}`}
                                </option>
                              ))
                            }
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "ORBIT") {
    const centerPoint = { x: 400, y: 320 };

    const orbitItems = sheet.rows.map((row, idx) => {
      const name = row.data[sheet.columns[0]?.key || 'task'] || "Untitled Element";
      const priority = row.data.priority || "Medium";
      const progress = row.data.progress !== undefined ? parseInt(row.data.progress) : 50;
      const status = row.data.status || "Starting";

      // Scale Ring distances dynamically based on Gravity Pull scale multiplier
      let radius = 220 * gravityPullScale;
      if (priority === "High") radius = 120 * gravityPullScale;
      else if (priority === "Low") radius = 320 * gravityPullScale;

      // CONTINUOUS orbiting continuous angles recalculator using offset ticks!
      const initialAngle = (idx * (2 * Math.PI)) / Math.max(1, sheet.rows.length);
      const angle = initialAngle + orbitAngleOffset;

      const isComplete = status === "Complete" || status === "Synced";
      const isRisk = status === "Warning" || status === "High Risk" || status === "Blocked";

      return {
        id: row.id,
        name,
        priority,
        progress,
        status,
        isComplete,
        isRisk,
        radius,
        angle,
        row,
        x: centerPoint.x + Math.cos(angle) * radius,
        y: centerPoint.y + Math.sin(angle) * radius
      };
    });

    return (
      <div className="h-full flex flex-col font-mono overflow-auto p-6 select-none bg-transparent">
        
        {/* Subheader controls toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 border-b border-white/10 pb-4">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#818CF8] font-bold">Orbital Constellation System</span>
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">Active Rotation Deck</h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Play / Pause Rotation */}
            <button
              onClick={() => setIsOrbitPaused(!isOrbitPaused)}
              className={`p-1.5 rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                isOrbitPaused 
                  ? "bg-rose-500/10 border-rose-500/50 text-rose-300"
                  : "bg-indigo-500/15 border-indigo-400/50 text-white"
              }`}
              title="Pause/Resume Continuous Solar system rotation"
            >
              {isOrbitPaused ? <Pause className="w-3.5 h-3.5 animate-pulse" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            {/* Risk Storm Toggle */}
            <button
              onClick={() => setRiskStormActive(!riskStormActive)}
              className={`p-1.5 rounded-lg border text-[9px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                riskStormActive 
                  ? "bg-rose-500/20 border-rose-500 text-rose-300" 
                  : "bg-white/5 border-white/10 text-slate-400"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Risk Storm</span>
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-[500px] mt-4 relative bg-black/55 border border-white/10 rounded-2xl flex flex-col lg:flex-row overflow-hidden">
          
          {/* Constellation Canvas Viewport */}
          <div className={`flex-1 relative overflow-hidden h-[540px] lg:h-auto ${riskStormActive ? 'animate-pulse' : ''}`}>
            
            {/* Risk Storm visual noise star background */}
            {riskStormActive && (
              <div className="absolute inset-0 bg-red-950/20 pointer-events-none transition-all duration-500 flex items-center justify-center font-bold text-[10px] uppercase text-rose-500/60 font-mono tracking-[0.4em] select-none text-center">
                âš ï¸ HAZARD STORM INTERFERENCE ACTIVE âš ï¸
              </div>
            )}

            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <circle cx={centerPoint.x} cy={centerPoint.y} r={120 * gravityPullScale} fill="none" stroke="rgba(129, 140, 248, 0.08)" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={centerPoint.x} cy={centerPoint.y} r={220 * gravityPullScale} fill="none" stroke="rgba(129, 140, 248, 0.05)" strokeWidth="1.5" />
              <circle cx={centerPoint.x} cy={centerPoint.y} r={320 * gravityPullScale} fill="none" stroke="rgba(129, 140, 248, 0.03)" strokeWidth="1.5" strokeDasharray="6 6" />

              {/* Core Project Core Sun */}
              <g>
                <circle cx={centerPoint.x} cy={centerPoint.y} r="25" fill="rgba(129, 140, 248, 0.15)" stroke="rgba(129, 140, 248, 0.45)" strokeWidth="1.5" className="animate-pulse" />
                <circle cx={centerPoint.x} cy={centerPoint.y} r="8" fill="rgb(129, 140, 248)" />
              </g>

              {/* Glowing active targeting signal laser lines */}
              {pulseBeamsActive && orbitItems.map(item => (
                <line
                  key={`line-${item.id}`}
                  x1={centerPoint.x}
                  y1={centerPoint.y}
                  x2={item.x}
                  y2={item.y}
                  stroke={selectedRowId === item.id ? "rgba(129, 140, 248, 0.65)" : "rgba(255, 255, 255, 0.05)"}
                  strokeWidth={selectedRowId === item.id ? 2 : 1}
                />
              ))}
            </svg>

            <div className="absolute inset-0 z-10">
              <div style={{ left: `${centerPoint.x - 45}px`, top: `${centerPoint.y + 35}px` }} className="absolute text-[8px] uppercase tracking-widest font-black text-indigo-300 w-24 text-center">
                CORE DECKS
              </div>

              {orbitItems.map(item => {
                const isSelected = selectedRowId === item.id;
                
                return (
                  <div
                    key={item.id}
                    style={{ left: `${item.x - 12}px`, top: `${item.y - 12}px` }}
                    onClick={() => setSelectedRowId(item.id)}
                    className={`absolute w-6.5 h-6.5 rounded-full cursor-pointer flex items-center justify-center transition-all duration-150 ${
                      isSelected 
                        ? "bg-indigo-500 scale-125 ring-4 ring-indigo-400/30 shadow-[0_0_18px_rgba(129,140,248,0.85)]" 
                        : item.isRisk 
                          ? "bg-rose-500 hover:scale-110 shadow-[0_0_8px_rgba(244,63,94,0.4)]" 
                          : item.isComplete 
                            ? "bg-emerald-500 hover:scale-110" 
                            : "bg-slate-600 hover:scale-110"
                    }`}
                  >
                    <span className="text-[7px] text-white font-bold">{item.progress}%</span>
                    <div className="absolute left-8 bg-[#090D16]/90 border border-white/10 px-2 py-0.5 rounded text-[7.5px] text-slate-300 font-bold uppercase w-24 whitespace-nowrap overflow-hidden text-ellipsis">
                      {item.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Controls Side Panel */}
          <div className="w-full lg:w-80 bg-slate-950/60 lg:border-l border-white/10 p-5 flex flex-col justify-between shrink-0 font-sans">
            <div className="space-y-4 font-mono text-[9px]">
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Physics Core Parameters</span>
              
              {/* Gravity Pulsl Slider */}
              <div className="space-y-1 bg-white/[0.01] border border-white/5 p-3 rounded-xl">
                <div className="flex justify-between items-center text-[9px] uppercase">
                  <span className="text-slate-400 font-bold">Orbit Pull gravity:</span>
                  <span className="text-indigo-400 font-bold">{gravityPullScale.toFixed(2)}G</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.05"
                  value={gravityPullScale}
                  onChange={(e) => setGravityPullScale(parseFloat(e.target.value))}
                  className="w-full h-1 accent-indigo-400 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Rotation speed slider */}
              <div className="space-y-1 bg-white/[0.01] border border-white/5 p-3 rounded-xl">
                <div className="flex justify-between items-center text-[9px] uppercase">
                  <span className="text-slate-400 font-bold">Constellation speed:</span>
                  <span className="text-indigo-400 font-bold">{rotationSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="4.0"
                  step="0.1"
                  value={rotationSpeed}
                  disabled={isOrbitPaused}
                  onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                  className="w-full h-1 accent-indigo-400 bg-white/10 rounded-lg appearance-none cursor-pointer disabled:opacity-30"
                />
              </div>

              {selectedRow ? (
                <div className="space-y-3 pt-2">
                  <span className="text-[8px] text-slate-500 block uppercase font-bold">Inspect Planetary Node:</span>
                  <h3 className="text-xs font-bold text-white uppercase truncate">{selectedRow.data[sheet.columns[0]?.key || 'task'] || "Untitled"}</h3>
                  <div className="grid grid-cols-2 gap-2 text-[9px]">
                    <div className="bg-white/5 p-2 rounded border border-white/5">
                      <span className="text-slate-500 block">Status</span>
                      <span className="text-indigo-300 font-bold font-mono">{selectedRow.data.status}</span>
                    </div>
                    <div className="bg-white/5 p-2 rounded border border-white/5">
                      <span className="text-slate-500 block">Priority</span>
                      <span className="text-white font-bold">{selectedRow.data.priority}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 border-2 border-dashed border-white/5 rounded-xl text-center text-slate-500 font-mono text-[9px]">
                  Select planetary orbital body to change dynamic speeds.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "COMMAND") {
    const totalLines = sheet.rows.length;
    const avgProgress = totalLines > 0 ? Math.round(sheet.rows.reduce((acc, row) => acc + (row.data.progress !== undefined ? parseInt(row.data.progress) : 50), 0) / totalLines) : 0;
    const criticalLines = sheet.rows.filter(row => row.data.priority === "High").length;

    return (
      <div className="h-full flex flex-col font-mono p-6 bg-transparent select-none">
        <div className="flex justify-between items-center border-b border-white/10 pb-4 shrink-0">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#818CF8] font-bold">Tactical Diagnostics Frame</span>
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">System Console Command Center</h2>
          </div>
          <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold px-2 py-0.5 rounded animate-pulse">
            Terminal Synced
          </span>
        </div>

        {/* Top telemetry boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 shrink-0 font-mono">
          <div className="bg-black/45 border border-white/5 p-4 rounded-xl flex justify-between items-center shadow-lg text-[10px]">
            <div>
              <span className="text-[8px] text-slate-500 uppercase block mb-0.5">Total Nodes</span>
              <span className="text-xl font-bold text-white">{totalLines} active</span>
            </div>
            <Cpu className="w-5 h-5 text-indigo-400 opacity-60" />
          </div>

          <div className="bg-black/45 border border-white/5 p-4 rounded-xl flex justify-between items-center shadow-lg text-[10px]">
            <div>
              <span className="text-[8px] text-slate-500 uppercase block mb-0.5">Stability Avg</span>
              <span className="text-xl font-bold text-emerald-400">{avgProgress}% compiled</span>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-400 opacity-60" />
          </div>

          <div className="bg-black/45 border border-white/5 p-4 rounded-xl flex justify-between items-center shadow-lg text-[10px]">
            <div>
              <span className="text-[8px] text-slate-500 uppercase block mb-0.5">Priority Blocks</span>
              <span className="text-xl font-bold text-rose-400">{criticalLines} alarms</span>
            </div>
            <AlertTriangle className="w-5 h-5 text-rose-400 opacity-60 animate-pulse" />
          </div>
        </div>

        {/* Console / Workspace block */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 min-h-[350px]">
          
          {/* Diagnostic Console Box */}
          <div className="bg-black/80 border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-xl relative">
            <div className="text-[9px] uppercase text-indigo-400 border-b border-white/5 pb-2 mb-3 tracking-widest font-bold">Interactive Kernel Diagnostics</div>

            {/* Scrolling logs container */}
            <div className="flex-1 overflow-y-auto space-y-2 p-2 rounded bg-black/40 border border-white/5 text-[10px] text-slate-350 tracking-wide font-mono leading-relaxed min-h-[180px] max-h-[290px]">
              {commandLogs.map((log, idx) => (
                <div key={idx} className={log.startsWith(">") ? "text-indigo-300 font-bold" : log.startsWith("ERROR") ? "text-rose-400 font-bold" : log.startsWith("SYSTEM") ? "text-amber-300" : "text-slate-300"}>
                  {log}
                </div>
              ))}
            </div>

            {/* Suggestions auto-complete bar layout */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                executeSystemCommand(commandInput);
              }}
              className="mt-4 flex gap-2 relative bg-white/5 border border-white/10 rounded-lg p-1.5 focus-within:border-indigo-400 transition-colors"
            >
              <span className="text-indigo-400 text-xs font-bold pl-1 font-mono">$</span>
              <input
                type="text"
                placeholder="Type 'help' to check instructions, clear terminal, or sync values..."
                value={commandInput}
                onChange={(e) => {
                  setCommandInput(e.target.value);
                  setShowSuggestions(e.target.value.length > 0);
                }}
                onKeyDown={handleCommandKeyDown}
                className="flex-1 bg-transparent px-1.5 py-0.5 text-xs text-white focus:outline-none placeholder-slate-700 font-mono"
              />
              <button type="submit" className="bg-indigo-500/20 hover:bg-indigo-500 hover:text-white border border-indigo-500/30 text-indigo-300 px-3 py-1 rounded text-[8px] uppercase font-bold cursor-pointer transition-all">
                EXEC
              </button>

              {/* suggestions auto-complete floating component panels */}
              {showSuggestions && (
                <div className="absolute left-0 right-0 bottom-full bg-slate-950 border border-white/10 p-2 rounded-lg shadow-2xl flex gap-1.5 overflow-x-auto z-40 max-h-12 mb-2">
                  {commandSuggestions
                    .filter(s => s.startsWith(commandInput.toLowerCase()) && s !== commandInput)
                    .map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setCommandInput(s);
                          setShowSuggestions(false);
                        }}
                        className="px-2 py-0.5 bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-[8.5px] text-indigo-300 rounded font-bold whitespace-nowrap uppercase cursor-pointer"
                      >
                        {s}
                      </button>
                    ))
                  }
                </div>
              )}
            </form>
          </div>

          {/* Quick interactive Macro script deck */}
          <div className="bg-black/45 border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
            <div className="space-y-3">
              <div className="text-[9px] uppercase text-indigo-400 border-b border-white/5 pb-2 mb-2 tracking-widest font-bold">Dynamic macro shell scripts</div>
              
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  onClick={() => {
                    setCommandInput("optimize");
                    executeSystemCommand("optimize");
                  }}
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-400/30 flex flex-col hover:scale-102 transition-all text-left uppercase font-bold rounded-xl space-y-1 cursor-pointer"
                >
                  <Code className="w-4 h-4 text-indigo-400 mb-1" />
                  <span className="text-white text-[9.5px]">optimize_weights.sh</span>
                  <span className="text-[7.5px] font-normal text-slate-500">Run custom analyzers on High Pri nodes</span>
                </button>

                <button
                  onClick={() => {
                    setCommandInput("inspect 1");
                    executeSystemCommand("inspect 1");
                  }}
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-400/30 flex flex-col hover:scale-102 transition-all text-left uppercase font-bold rounded-xl space-y-1 cursor-pointer"
                >
                  <Terminal className="w-4 h-4 text-emerald-400 mb-1" />
                  <span className="text-white text-[9.5px]">evaluate_kernel.sh</span>
                  <span className="text-[7.5px] font-normal text-slate-500">Inspect system node 1 kernel</span>
                </button>
              </div>
            </div>

            <div className="text-[8.5px] text-slate-500 leading-normal border-t border-white/5 pt-3 mt-3">
              ðŸ’¡ OPERATIONAL TELEMETRY: Macro scripts execute command chains simultaneously and trace cascading dependency changes.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // FALLBACK OR GRID VIEW RENDERINGS
  // ============================================

  if (mode !== "GRID") {
    return (
      <div className="h-full flex items-center justify-center p-12 bg-slate-950 font-mono">
        <div className="text-center">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] mb-1 text-white">{mode} MODE ACTIVE</h3>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">Awaiting node rendering context</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col font-mono relative select-none">
      
      {/* FILTER BAR ROW */}
      <div className="flex justify-between items-center px-4 py-2 border-b border-white/10 bg-black/30 shrink-0 text-[10px] select-none">
        
        {/* Saved Grid Filters */}
        <div className="flex items-center gap-1.5 font-bold">
          <span className="text-[9px] text-slate-500 uppercase tracking-wider mr-1">Filter list:</span>
          {(["All", "High", "In Progress", "Blocked", "Complete"] as const).map(f => (
            <button
              key={f}
              onClick={() => setGridFilter(f)}
              className={`px-2 py-0.5 rounded uppercase font-bold text-[8.5px] transition-all cursor-pointer ${
                gridFilter === f 
                  ? "bg-indigo-500/10 border border-indigo-400/40 text-indigo-300 font-extrabold"
                  : "bg-white/5 border border-white/5 text-slate-400 hover:border-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Calculated Totals Mini Panel details */}
        <div className="flex gap-4 items-center text-[9px] text-slate-400 font-mono font-medium tracking-tight">
          <span>Row count: <strong className="text-white font-bold">{filteredRows.length}</strong></span>
          <span>Avg progress: <strong className="text-emerald-400 font-bold">{averageProgress}%</strong></span>
          <span>Confidence: <strong className="text-indigo-400 font-bold">{averageProbability}%</strong></span>
          {totalAmountSum > 0 && <span>Total amount: <strong className="text-amber-400 font-bold">${totalAmountSum}</strong></span>}
        </div>
      </div>

      {/* Grid columns Header Row */}
      <div className="grid grid-cols-12 border-b border-white/10 bg-white/5 h-12 items-center px-4 shrink-0 relative text-[10px] select-none uppercase font-bold tracking-widest text-slate-300">
        
        {/* Master Select-All checkbox */}
        <div className="col-span-2 flex items-center gap-2">
          <input
            type="checkbox"
            checked={selectedRowIds.length === filteredRows.length && filteredRows.length > 0}
            onChange={toggleSelectAll}
            className="w-3 h-3 accent-indigo-400 rounded bg-[#0A0D14] border-white/10 cursor-pointer"
            title="Toggle selection for all filtered nodes"
          />
          <span>{isNormalMode ? "My Task Area" : "Module Task Name"}</span>
        </div>
        <div className="col-span-1 text-center">{isNormalMode ? "State" : "Status"}</div>
        <div className="col-span-1 text-center">{isNormalMode ? "Impact" : "Risk"}</div>
        <div className="col-span-3 px-4 border-l border-white/10">{isNormalMode ? "General Notes" : "Strategic Notes"}</div>
        
        {/* Customizable prompt analyzer header */}
        <div className="col-span-3 px-4 border-l border-white/10 flex items-center justify-between text-[#818CF8]">
          <span className="truncate">{isNormalMode ? "Simple AI Advice" : "Lattice AI Analysis"}</span>
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className="p-1 rounded bg-white/5 border border-white/10 hover:bg-indigo-500/20 transition-all text-indigo-200 hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 animate-spin-slow" />
            <span className="text-[9px] uppercase tracking-tighter">Config</span>
          </button>
        </div>
        <div className="col-span-2 text-right">Probability</div>

        {/* Column configuration drawer popover */}
        {showConfig && (
          <div className="absolute top-12 right-4 w-96 bg-black/90 backdrop-blur-3xl border border-white/15 rounded-xl shadow-2xl p-4.5 z-50 text-slate-200 font-mono text-left space-y-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white uppercase font-bold tracking-widest">AI Custom Config</span>
              <button onClick={() => setShowConfig(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[8px] text-slate-500 uppercase tracking-wider mb-0.5">Prompt model</label>
                <select 
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded p-1.5 text-xs text-slate-300"
                >
                  <option value="gemini-3.5-flash">gemini-3.5-flash (Fast)</option>
                  <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Speed-focused)</option>
                </select>
              </div>

              <div>
                <label className="block text-[8px] text-slate-500 uppercase tracking-wider mb-0.5">Task Template instruction</label>
                <textarea 
                  rows={2}
                  value={promptTemplate}
                  onChange={(e) => setPromptTemplate(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded p-1.5 text-xs text-slate-300"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rows Container */}
      <div className="flex-1 overflow-y-auto">
        {filteredRows.map((row, idx) => {
          const customAiVal = row.data.custom_ai_result;
          const isLoading = loadingRowIds[row.id] || false;
          const isSelected = selectedRowIds.includes(row.id);

          return (
            <motion.div 
              key={row.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              onMouseEnter={() => setHoveredRow(row.id)}
              onMouseLeave={() => setHoveredRow(null)}
              className={`grid grid-cols-12 border-b border-white/5 hover:bg-white/5 group h-16 items-center px-4 transition-all cursor-default ${
                isSelected ? 'bg-indigo-500/5' : idx % 2 === 0 ? 'bg-white/[0.01]' : 'bg-transparent'
              }`}
            >
              {/* Checkbox selector next to row */}
              <div className="col-span-2 flex items-center gap-3 pr-2 select-none">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleSelectRow(row.id)}
                  className="w-3.5 h-3.5 accent-indigo-400 rounded bg-[#0A0D14] border-white/10 cursor-pointer shrink-0"
                />
                <div className="min-w-0 pr-1 flex-1">
                  <input
                    value={row.data[sheet.columns[0]?.key || 'task'] || ""}
                    onChange={(e) => onUpdateRow(row.id, {
                      data: { ...row.data, [sheet.columns[0]?.key || 'task']: e.target.value }
                    })}
                    className="bg-transparent border-b border-transparent hover:border-white/10 focus:border-white/30 focus:outline-none text-[10.5px] text-white uppercase font-bold tracking-tighter truncate w-full py-0.5"
                  />
                  <div className="text-[8px] text-slate-500 uppercase flex items-center gap-1.5 mt-0.5">
                    <span>ID: {row.id.slice(0, 5)}</span>
                    <span>â€¢</span>
                    <span>TYPE: {row.type || "Task"}</span>
                  </div>
                </div>
              </div>

              {/* Status Select */}
              <div className="col-span-1 flex justify-center">
                <select
                  value={row.data.status || ""}
                  onChange={(e) => onUpdateRow(row.id, { data: { ...row.data, status: e.target.value } })}
                  className="bg-transparent border border-white/10 focus:border-white/20 rounded px-1 text-[8.5px] uppercase font-bold font-mono py-0.5 text-slate-300 w-22 text-center"
                >
                  {(isPlannerRow(row)
                    ? ["Ready", "Running", "Waiting Approval", "Complete", "Paused", "Blocked", "Archived", "Failed"]
                    : ["Starting", "In Progress", "Complete", "Blocked", "Warning", "High Risk"]
                  ).map(st => (
                    <option key={st} value={st} className="bg-black text-slate-300 font-bold uppercase">
                      {getStatusLabel(st)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority inline controls */}
              <div className="col-span-1 flex justify-center uppercase font-mono text-[9px]">
                <button
                  onClick={() => {
                    const priorities = ["High", "Medium", "Low"];
                    const nextPri = priorities[(priorities.indexOf(row.data.priority || "Medium") + 1) % priorities.length];
                    onUpdateRow(row.id, { data: { ...row.data, priority: nextPri } });
                  }}
                  className={`px-1.5 py-0.5 rounded text-[8.5px] font-extrabold uppercase focus:outline-none ${
                    row.data.priority === 'High' ? 'text-rose-400 bg-rose-500/10' :
                    row.data.priority === 'Medium' ? 'text-amber-400 bg-amber-500/10' :
                    'text-emerald-400 bg-emerald-500/10'
                  }`}
                >
                  {row.data.priority || "Medium"}
                </button>
              </div>

              {/* AI Strategic note */}
              <div className="col-span-3 px-4 border-l border-white/5 opacity-80 group-hover:opacity-100 flex items-center pr-2">
                <textarea
                  rows={2}
                  value={row.aiNote || ""}
                  onChange={(e) => onUpdateRow(row.id, { aiNote: e.target.value })}
                  className="bg-transparent border-0 resize-none py-0.5 w-full text-[9.5px] font-mono leading-relaxed text-indigo-200 italic placeholder-slate-700 focus:outline-none scrollbar-none"
                  placeholder="Custom constraints..."
                />
              </div>

              {/* Custom execution result analyzer cell */}
              <div className="col-span-3 px-4 border-l border-white/5 h-full flex items-center justify-between gap-1.5 min-w-0 font-medium">
                {isPlannerRow(row) ? (
                  <>
                    <div className="flex-1 min-w-0 truncate text-slate-400">
                      <span className="text-[8.5px] block font-light text-cyan-200/80 uppercase tracking-wider">
                        {row.data.plan_id} · {row.data.run_state || "Queued"}
                      </span>
                      <span className="text-[8px] block font-light text-slate-500 italic truncate">
                        {(row.data.workflow_type || "planner").replace(/_/g, " ")} · approval {String(row.data.approval_status || "pending").toLowerCase()}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1">
                      <button onClick={() => invokePlannerAction("runPlan", row)} className="p-1 px-[5px] rounded bg-emerald-500/10 hover:bg-emerald-500/30 text-emerald-300 cursor-pointer text-[8px] uppercase tracking-tighter">Run</button>
                      <button onClick={() => invokePlannerAction("pause", row)} className="p-1 px-[5px] rounded bg-amber-500/10 hover:bg-amber-500/30 text-amber-300 cursor-pointer text-[8px] uppercase tracking-tighter">Pause</button>
                      <button onClick={() => invokePlannerAction("stop", row)} className="p-1 px-[5px] rounded bg-rose-500/10 hover:bg-rose-500/30 text-rose-300 cursor-pointer text-[8px] uppercase tracking-tighter">Stop</button>
                      <button onClick={() => invokePlannerAction("viewOutput", row)} className="p-1 px-[5px] rounded bg-cyan-500/10 hover:bg-cyan-500/30 text-cyan-300 cursor-pointer text-[8px] uppercase tracking-tighter">View</button>
                      <button onClick={() => invokePlannerAction("archivePlan", row)} className="p-1 px-[5px] rounded bg-slate-500/10 hover:bg-slate-500/30 text-slate-300 cursor-pointer text-[8px] uppercase tracking-tighter">Archive</button>
                      <button onClick={() => invokePlannerAction("toggleLock", row)} className="p-1 px-[5px] rounded bg-violet-500/10 hover:bg-violet-500/30 text-violet-300 cursor-pointer text-[8px] uppercase tracking-tighter">{row.data.locked ? "Unlock" : "Lock"}</button>
                      <button onClick={() => invokePlannerAction("sendToCodex", row)} className="p-1 px-[5px] rounded bg-indigo-500/10 hover:bg-indigo-500/30 text-indigo-300 cursor-pointer text-[8px] uppercase tracking-tighter">Codex</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex-1 min-w-0 truncate text-slate-400">
                      {customAiVal ? (
                        <span className="text-[9.5px] block truncate text-slate-200 leading-none italic">{customAiVal}</span>
                      ) : (
                        <span className="text-[8.5px] block font-light text-slate-600 italic">No static context evaluations</span>
                      )}
                    </div>

                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleExecuteAI(row)}
                        disabled={isLoading}
                        className="p-1 px-[5px] rounded bg-indigo-500/10 hover:bg-indigo-500/30 text-indigo-300 disabled:opacity-20 flex items-center gap-0.5 cursor-pointer text-[8px] uppercase tracking-tighter"
                      >
                        {isLoading ? <RefreshCw className="w-2.5 h-2.5 animate-spin" /> : <Zap className="w-2.5 h-2.5 animate-pulse" />}
                        <span>Exec</span>
                      </button>
                      {customAiVal && (
                        <button
                          onClick={() => onUpdateRow(row.id, { data: { ...row.data, custom_ai_result: "" } })}
                          className="text-rose-400 hover:text-white p-1 text-[8px]"
                        >
                          âœ•
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Probability score */}
              <div className="col-span-2 flex flex-col items-end text-right justify-center">
                <span className={`text-[13px] font-bold ${
                  (row.probability || 0) > 75 ? 'text-emerald-400' :
                  (row.probability || 0) < 40 ? 'text-rose-400' : 'text-sky-400'
                }`}>
                  {row.probability || "--"}%
                </span>
                <span className="text-[7.5px] text-slate-600 font-mono scale-95 origin-right">EXEC CONTEXT</span>
              </div>
            </motion.div>
          );
        })}

        {/* Append Dynamic Module Button */}
        <button 
          onClick={onAddRow}
          className="w-full h-14 bg-white/[0.01] hover:bg-white/[0.04] p-4 text-center text-slate-500 hover:text-white flex items-center justify-center gap-2 border-b border-white/5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-slate-400" />
          <span className="text-[9px] font-bold uppercase tracking-[0.35em]">Synthesize Data Module</span>
        </button>
      </div>

      {/* Floating Checkbox Selection Action Bar */}
      <AnimatePresence>
        {selectedRowIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 35 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#0E1015]/95 border border-indigo-500/30 p-2.5 rounded-xl px-5 leading-none flex items-center gap-4.5 z-40 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.8)]"
          >
            <div className="flex items-center gap-2 border-r border-white/10 pr-4 font-bold text-[9px] tracking-widest text-[#818CF8]">
              <Layers className="w-3.5 h-3.5" />
              <span>{selectedRowIds.length} MODULES SELECTED</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleBatchOperation("Complete")}
                className="px-2.5 py-1 text-[8px] bg-emerald-500/10 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-emerald-300 font-bold uppercase rounded-md transition-all cursor-pointer"
              >
                Mark Complete
              </button>
              <button
                onClick={() => handleBatchOperation("High")}
                className="px-2.5 py-1 text-[8px] bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-rose-300 font-bold uppercase rounded-md transition-all cursor-pointer"
              >
                Mark High Priority
              </button>
              <button
                onClick={() => handleBatchOperation("Delete")}
                className="px-2.5 py-1 text-[8px] bg-white/5 hover:bg-rose-700 hover:text-white border border-white/10 text-slate-300 font-bold uppercase rounded-md transition-all cursor-pointer"
              >
                Purge Selection
              </button>
            </div>
            
            <button
              onClick={() => setSelectedRowIds([])}
              className="text-slate-500 hover:text-white p-1 text-[8px]"
              title="Clear active selection"
            >
              âœ•
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

