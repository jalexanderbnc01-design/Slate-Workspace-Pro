import React, { useState } from "react";
import { TacticalObjective, TriageState } from "./types";
import { Cpu, Plus, CheckSquare, Square, Flame, Timer, ShieldAlert, CircleAlert, CheckCircle, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TriageTabProps {
  objectives: TacticalObjective[];
  onUpdateObjectives: (objs: TacticalObjective[]) => void;
}

export default function TriageTab({ objectives, onUpdateObjectives }: TriageTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDivision, setNewDivision] = useState("OPERATIVE");
  const [newEnergy, setNewEnergy] = useState(50);
  const [newTimeline, setNewTimeline] = useState("");
  const [rawActions, setRawActions] = useState("");
  const [aiOptimizing, setAiOptimizing] = useState(false);

  const handleToggleAction = (objId: string, actId: string) => {
    onUpdateObjectives(
      objectives.map((obj) => {
        if (obj.id === objId) {
          const updatedActions = obj.actions.map((act) => {
            if (act.id === actId) {
              return { ...act, completed: !act.completed };
            }
            return act;
          });

          // If all actions completed, auto update state to COMPLETED (or let designer override)
          const allDone = updatedActions.every((a) => a.completed);
          const newState: TriageState = allDone ? "COMPLETED" : obj.state === "COMPLETED" ? "STABLE" : obj.state;

          return { ...obj, actions: updatedActions, state: newState };
        }
        return obj;
      })
    );
  };

  const handleCreateObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const actionList = rawActions
      .split("\n")
      .map((item, idx) => ({
        id: `act-${Date.now()}-${idx}`,
        text: item.trim(),
        completed: false
      }))
      .filter((item) => item.text.length > 0);

    const newObj: TacticalObjective = {
      id: `obj-${Date.now()}`,
      title: newTitle.toUpperCase(),
      state: "STABLE",
      energyCost: newEnergy,
      timeline: newTimeline || "2026.06.30 // UTC",
      assignedDivision: newDivision.toUpperCase() || "CREATIVE",
      description: newDesc || "No manual directive outlined.",
      actions: actionList.length ? actionList : [{ id: `act-${Date.now()}-0`, text: "Verify operational metrics", completed: false }]
    };

    onUpdateObjectives([...objectives, newObj]);

    // Reset Form
    setNewTitle("");
    setNewDesc("");
    setNewDivision("OPERATIVE");
    setNewEnergy(50);
    setNewTimeline("");
    setRawActions("");
    setIsAdding(false);
  };

  const handleDeleteObjective = (id: string) => {
    onUpdateObjectives(objectives.filter((o) => o.id !== id));
  };

  const handleUpdateState = (id: string, state: TriageState) => {
    onUpdateObjectives(
      objectives.map((o) => (o.id === id ? { ...o, state } : o))
    );
  };

  // Ask Gemini AI to auto-triage or expand subtasks for this objective
  const handleAiAutoTriage = async () => {
    if (!newTitle.trim()) {
      alert("Please designate a System Objective Title first.");
      return;
    }
    setAiOptimizing(true);
    try {
      const promptText = `Given this tactical operational goal: "${newTitle.toUpperCase()}" for ${newDivision.toUpperCase()} division, generate:
1. An analytical description detailing technical roadblocks, risk factors and energy allocations.
2. A list of 3 concrete action vectors to implement (each on a new line starting with an asterisk or number).
Let's keep the language technical, futuristic, and highly concise. Use markdown.`;

      const response = await fetch("/api/gemini/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, mode: "triage" })
      });
      const data = await response.json();
      if (data.text) {
        setNewDesc(data.text);
        
        // Try parsing actions out
        const lines = data.text.split("\n");
        const discoveredActions: string[] = [];
        lines.forEach((line: string) => {
          if (line.includes("*") || line.match(/^\d+\./)) {
            const clean = line.replace(/^[\s*\d.]+\.?\s*/, "").trim();
            if (clean && clean.length > 3) {
              discoveredActions.push(clean);
            }
          }
        });
        if (discoveredActions.length) {
          setRawActions(discoveredActions.join("\n"));
        } else {
          setRawActions("Recalibrate system power limits\nStress test cybernetic harness layers\nInitiate deep sensor grid refresh");
        }
      }
    } catch (err) {
      console.error("AI Triage error:", err);
      setNewDesc("Awaiting core signal bridge. System simulation status nominal.");
    } finally {
      setAiOptimizing(false);
    }
  };

  // State indicators styling matching Geometric Balance (Green highlight highlights, charcoal dark background)
  const getStateMeta = (state: TriageState) => {
    switch (state) {
      case "CRITICAL_PATH":
        return {
          bg: "bg-[#200] border-red-900/40 text-red-400",
          icon: <CircleAlert className="w-3.5 h-3.5 text-red-500 animate-pulse" />,
          label: "CRITICAL_PATH"
        };
      case "SURCHARGE":
        return {
          bg: "bg-amber-950/25 border-amber-900/40 text-amber-400",
          icon: <Flame className="w-3.5 h-3.5 text-amber-500" />,
          label: "SURCHARGE"
        };
      case "COMPLETED":
        return {
          bg: "bg-[#0A1A0C] border-[#32CD32]/20 text-[#32CD32]",
          icon: <CheckCircle className="w-3.5 h-3.5 text-[#32CD32]" />,
          label: "RESOLVED"
        };
      case "STABLE":
      default:
        return {
          bg: "bg-[#111] border-[#222] text-[#A0A0A5]",
          icon: <Timer className="w-3.5 h-3.5 text-sky-400" />,
          label: "STABLE"
        };
    }
  };

  return (
    <div className="flex flex-col gap-4 text-sky-100/90 font-mono h-full relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#32CD32] shadow-[0_0_8px_#32CD32]" />
            <h2 className="text-lg font-bold tracking-wider text-white uppercase">SLATE TRIAGE PLANNERS</h2>
          </div>
          <p className="text-xs text-[#666] mt-1">
            Allocate structural energy, prioritize task sequences, and manage multi-division system objectives.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[#111] border border-[#222] text-white hover:border-[#32CD32] transition rounded cursor-pointer self-start"
          id="btn-add-triage-obj"
        >
          <Plus className="w-3.5 h-3.5 text-[#32CD32]" />
          INITIALIZE_MISSION
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full min-h-[400px]">
        {/* Objectives Stack */}
        <div className="lg:col-span-12 space-y-3">
          {isAdding && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleCreateObjective}
              className="bg-[#0C0C0D] border-2 border-[#32CD32]/60 p-4 rounded-lg space-y-4 mb-3"
            >
              <div className="flex justify-between items-center border-b border-[#222] pb-2">
                <span className="text-[10px] text-[#32CD32] font-bold uppercase tracking-widest">// INITIALIZE STRATEGIC BLUEPRINT ENTRY</span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-[9px] text-[#666] hover:text-white px-2 py-0.5 border border-[#222] rounded cursor-pointer"
                >
                  ABORT
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Title */}
                <div className="md:col-span-5 flex flex-col gap-1">
                  <span className="text-[9px] text-[#666] uppercase font-bold">Objective Title / Task Designation</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CORE HARACTER SHIELD METRICS"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="bg-black border border-[#222] focus:border-[#32CD32] p-2 text-xs text-white rounded outline-none uppercase"
                  />
                </div>

                {/* Division */}
                <div className="md:col-span-3 flex flex-col gap-1">
                  <span className="text-[9px] text-[#666] uppercase font-bold">Acting Division</span>
                  <input
                    type="text"
                    placeholder="e.g. SYSTEM, RECON, OPERATIVE"
                    value={newDivision}
                    onChange={(e) => setNewDivision(e.target.value)}
                    className="bg-black border border-[#222] focus:border-[#32CD32] p-2 text-xs text-white rounded outline-none uppercase"
                  />
                </div>

                {/* Timeline */}
                <div className="md:col-span-4 flex flex-col gap-1">
                  <span className="text-[9px] text-[#666] uppercase font-bold">Security Timeline Stamp</span>
                  <input
                    type="text"
                    placeholder="e.g. 2026.06.30 // UTC-08"
                    value={newTimeline}
                    onChange={(e) => setNewTimeline(e.target.value)}
                    className="bg-black border border-[#222] focus:border-[#32CD32] p-2 text-xs text-white rounded outline-none"
                  />
                </div>
              </div>

              {/* Energy weight bar */}
              <div className="flex flex-col gap-2 p-3 bg-black border border-[#1a1a1a] rounded">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-[#666] uppercase font-semibold">Triage Energy Cost Surcharge</span>
                  <span className="text-[#32CD32] font-bold">{newEnergy}% SURCHARGE CAPACITY</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={newEnergy}
                    onChange={(e) => setNewEnergy(Number(e.target.value))}
                    className="flex-1 h-3 bg-neutral-900 rounded outline-none appearance-none accent-[#32CD32] cursor-pointer"
                  />
                </div>
                <p className="text-[9px] text-[#444]">
                  Deploying high energy levels increases division strain indices but shortens delivery iterations.
                </p>
              </div>

              {/* Action Vectors & AI optimization */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-[#666] uppercase font-bold">Action Vectors Checklist (1 Per Line)</span>
                    <button
                      type="button"
                      onClick={handleAiAutoTriage}
                      disabled={aiOptimizing}
                      className="text-[9px] px-2 py-0.5 bg-[#111] border border-[#222] text-[#32CD32] rounded hover:border-[#32CD32] transition flex items-center gap-1 cursor-pointer"
                    >
                      {aiOptimizing ? "CONSTRUCTING..." : "AUTO_EXPAND_STEPS_AI"}
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Secure external hatch hinges&#10;Calibrate rangefinders&#10;Execute thermal bypass protocol"
                    value={rawActions}
                    onChange={(e) => setRawActions(e.target.value)}
                    className="bg-black border border-[#222] focus:border-[#32CD32] p-2 text-xs text-sky-200 rounded outline-none resize-none font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[9px] text-[#666] uppercase font-bold">Directive Summary / System Analysis Log</span>
                  <textarea
                    rows={4}
                    placeholder="Summarize the core operational bottleneck or threat vectors here..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="bg-black border border-[#222] focus:border-[#32CD32] p-2 text-xs text-sky-200 rounded outline-none resize-none font-sans"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs px-3 py-1.5 border border-[#222] text-[#666] hover:text-white transition rounded"
                >
                  DEACTIVATE
                </button>
                <button
                  type="submit"
                  className="text-xs px-3 py-1.5 bg-[#111] border border-[#32CD32] text-[#32CD32] hover:bg-[#32CD32] hover:text-black transition-all rounded font-bold"
                >
                  LOAD INTO TRIAGE STACK
                </button>
              </div>
            </motion.form>
          )}

          {/* Render list of active missions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {objectives.map((obj) => {
              const meta = getStateMeta(obj.state);
              const totalActions = obj.actions.length;
              const completedActions = obj.actions.filter((a) => a.completed).length;
              const percentDone = totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 0;

              return (
                <div
                  key={obj.id}
                  className="bg-[#0D0D0E] border border-[#222] hover:border-[#444] rounded p-4 flex flex-col justify-between transition gap-3 text-xs"
                >
                  {/* Status row */}
                  <div className="flex justify-between items-center bg-black/40 p-1 px-2 rounded border border-[#1a1a1a]">
                    <span className="text-[9px] text-[#A0A0A5] font-bold tracking-widest">
                      DIV_COGNITION // {obj.assignedDivision}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {meta.icon}
                      <span className={`text-[9px] font-bold ${meta.bg.split(" ")[2]}`}>
                        {meta.label}
                      </span>
                    </div>
                  </div>

                  {/* Title & info */}
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-white font-bold uppercase tracking-wider text-sm mt-1">{obj.title}</h3>
                      <button
                        onClick={() => handleDeleteObjective(obj.id)}
                        className="p-1 text-[#444] hover:text-red-500 rounded transition"
                        title="Evaporate Objective"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-[#666] leading-relaxed mt-2 line-clamp-2 select-text font-sans">
                      {obj.description.replace(/[#*`_]/g, "")}
                    </p>
                  </div>

                  {/* Energy Surcharge Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-semibold text-[#555]">
                      <span>TRIAGE_ENERGY_COST</span>
                      <span className={obj.energyCost > 70 ? "text-red-400" : "text-sky-400"}>
                        {obj.energyCost} UNITS
                      </span>
                    </div>
                    <div className="w-full bg-[#1A1A1B] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-[#32CD32]"
                        style={{ width: `${obj.energyCost}%` }}
                      />
                    </div>
                  </div>

                  {/* Interactive Sub-Action checklist */}
                  <div className="bg-[#080809] border border-[#1a1a1a] p-2 rounded-md">
                    <span className="text-[9px] text-[#444] uppercase tracking-wider font-bold block mb-1.5">
                      Action Vectors ({completedActions}/{totalActions} Done - {percentDone}%)
                    </span>
                    <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
                      {obj.actions.map((act) => (
                        <div
                          key={act.id}
                          onClick={() => handleToggleAction(obj.id, act.id)}
                          className="flex items-start gap-2 cursor-pointer text-[10px] text-sky-200/90 group"
                        >
                          <div className="mt-0.5 text-[#32CD32] group-hover:text-white transition">
                            {act.completed ? (
                              <CheckSquare className="w-3.5 h-3.5 fill-[#32CD32]/10" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-[#444] group-hover:text-[#32CD32]" />
                            )}
                          </div>
                          <span className={`leading-tight select-none ${act.completed ? "line-through text-[#555]" : "group-hover:text-white"}`}>
                            {act.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* State switcher pills for manual overriding */}
                  <div className="flex items-center gap-1 border-t border-[#222]/60 pt-2 bg-black/10">
                    <span className="text-[8px] text-[#444] font-bold uppercase mr-1">Triage:</span>
                    {(["STABLE", "CRITICAL_PATH", "SURCHARGE", "COMPLETED"] as TriageState[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateState(obj.id, st)}
                        className={`text-[8.5px] px-1 py-0.5 border uppercase rounded transition ${
                          obj.state === st
                            ? "bg-[#32CD32]/10 text-[#32CD32] border-[#32CD32]/30 font-bold"
                            : "text-[#555] border-[#111] hover:text-white hover:border-[#444]"
                        }`}
                      >
                        {st === "CRITICAL_PATH" ? "CRIT" : st === "SURCHARGE" ? "SURCH" : st}
                      </button>
                    ))}
                  </div>

                  {/* Timeline stamps footer */}
                  <div className="text-[8.5px] text-[#555] flex justify-between items-center mt-1 border-t border-[#222]/30 pt-1">
                    <span>TIMELINE: {obj.timeline}</span>
                    <span>REF_SYS: 0x{obj.id.slice(-4).toUpperCase()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
