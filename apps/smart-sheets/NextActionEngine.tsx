import React from 'react';
import { Sparkles, AlertTriangle, Zap, CheckCircle2, ArrowRight, Play, Flame, ShieldAlert } from 'lucide-react';
import { SmartSheet, SmartRow } from './types';

interface NextActionEngineProps {
  sheet: SmartSheet;
  onUpdateRow: (rowId: string, newData: any) => void;
  onAddRow: () => void;
  isNormalMode: boolean; // Simple English option
}

export interface CalculatedAction {
  id: string;
  type: "blocker" | "risk" | "inactive" | "lag" | "nominal";
  title: string;
  whyExplanation: string;
  actionText: string;
  buttonLabel: string;
  onExecute: () => void;
  severity: "critical" | "warning" | "info" | "success";
}

export default function NextActionEngine({ sheet, onUpdateRow, onAddRow, isNormalMode }: NextActionEngineProps) {
  
  // Dynamically compute suggestions from sheet data
  const actions: CalculatedAction[] = [];

  // Find high priority tasks with low progress
  const laggingHighTasks = sheet.rows.filter(r => r.data.priority === "High" && (parseInt(r.data.progress) || 0) < 30 && r.data.status !== "Complete");
  
  // Find blocked tasks
  const blockedTasks = sheet.rows.filter(r => r.data.status === "Blocked");

  // Find warning or high-risk tasks
  const highRiskTasks = sheet.rows.filter(r => r.data.status === "High Risk" || r.data.status === "Warning" || (parseFloat(r.data.risk) || 0) > 0.65);

  // 1. Process Blocked Tasks first (Critical path blockages)
  blockedTasks.forEach(task => {
    const parentId = task.data.dependency;
    if (parentId) {
      const parentTask = sheet.rows.find(r => r.id === parentId);
      if (parentTask && parentTask.data.status !== "Complete") {
        actions.push({
          id: `block-${task.id}`,
          type: "blocker",
          title: isNormalMode 
            ? `Clear Blocker for "${task.data.task || 'this task'}"` 
            : `RESOLVE DOWNSTREAM IMPEDIMENT: ${task.id}`,
          whyExplanation: isNormalMode
            ? `"${task.data.task}" is currently paused because it is waiting on "${parentTask.data.task}" to finish first.`
            : `Lattice core state blocked. downstream successor [${task.id}] cannot commence until predecessor [${parentRowId(parentTask)}] is flags Complete.`,
          actionText: isNormalMode
            ? `Toggle "${parentTask.data.task}" to Finished to unlock this path.`
            : `Set predecessor node [ID: ${parentTask.id}] progress metrics to 100%.`,
          buttonLabel: isNormalMode ? "Finish Predecessor Now" : "RESOLVE PREDECESSOR KERNEL",
          severity: "critical",
          onExecute: () => {
            onUpdateRow(parentTask.id, { data: { ...parentTask.data, status: "Complete", progress: 100 } });
          }
        });
      }
    }
  });

  // Helper inside text
  function parentRowId(r: SmartRow) {
    return r.data.task ? `"${r.data.task}"` : `ID: ${r.id}`;
  }

  // 2. Process High Risk items
  highRiskTasks.forEach(task => {
    actions.push({
      id: `risk-${task.id}`,
      type: "risk",
      title: isNormalMode
        ? `Safety Review: "${task.data.task || 'Risk Factor'}"`
        : `THREAT MITIGATION AUDIT: ${task.id}`,
      whyExplanation: isNormalMode
        ? `This task has high danger metrics (${Math.round((parseFloat(task.data.risk) || 0) * 100)}% risk index), which causes execution confidence to plummet.`
        : `Dynamic entropy index triggered. High-risk saturation thresholds exceeded (Confidence: ${task.probability || 50}%). Leakage cascade warned.`,
      actionText: isNormalMode
        ? `Calm down parameters: Deploy safety nets to reduce risk parameters under 30%.`
        : `De-escalate risk parameter from ${task.data.risk || 0.8} to 0.15 to stabilize matrix.`,
      buttonLabel: isNormalMode ? "Reduce Risk (Secure Path)" : "DE-ESCALATE ENTROPY SCALE",
      severity: "warning",
      onExecute: () => {
        onUpdateRow(task.id, { 
          data: { ...task.data, risk: 0.15, status: "In Progress" },
          probability: 88,
          aiNote: isNormalMode 
            ? "Risk successfully curbed list parameters nominal." 
            : "Dynamic mitigations applied. Stability parameters restored."
        });
      }
    });
  });

  // 3. Process Lagging High Priority items
  laggingHighTasks.forEach(task => {
    actions.push({
      id: `lag-${task.id}`,
      type: "lag",
      title: isNormalMode
        ? `Focus Energy on Core Item: "${task.data.task}"`
        : `ACCELERATE PRIORITY THREAD: ${task.id}`,
      whyExplanation: isNormalMode
        ? `This task is marked as extremely important but completion stands at just ${task.data.progress || 0}%. Urgent momentum is lagging.`
        : `Priority bandwidth mismatch. Node [${task.id}] listed as High is languishing behind threshold parameters.`,
      actionText: isNormalMode
        ? `Dedicate the next study or work slot. Push progress indicator to half-way.`
        : `Allocate active thread pools. Elevate progress marker to 50% instantly.`,
      buttonLabel: isNormalMode ? "Boost Progress to 50%" : "ALLOCATE RESOURCE THREAD",
      severity: "info",
      onExecute: () => {
        onUpdateRow(task.id, { 
          data: { ...task.data, progress: 50, status: "In Progress" }
        });
      }
    });
  });

  // Add default nominal tasks if empty
  if (actions.length === 0) {
    actions.push({
      id: "nominal-action",
      type: "nominal",
      title: isNormalMode ? "All Systems Smooth!" : "LATTICE STATE: PERFECT COHERENCE",
      whyExplanation: isNormalMode
        ? "Awesome work. You have no blocked tasks, urgent risk alarms, or lagging priorities. Everything is moving beautifully."
        : "No structural bottlenecks or pipeline friction elements detected in active compilation tracks.",
      actionText: isNormalMode
        ? "Keep up the momentum. Synthesize a brand new planning item to expand your workspace target."
        : "Maintain operational trajectory. Synthesize a new dynamic module task layer now.",
      buttonLabel: isNormalMode ? "Add New Task Module" : "SYNTHESIZE NEW DATA MODULE",
      severity: "success",
      onExecute: () => {
        onAddRow();
      }
    });
  }

  // Get top 2 most urgent recommended actions
  const primaryActions = actions.slice(0, 2);

  return (
    <div className="bg-slate-950/70 border border-white/10 rounded-2xl p-5 mb-5 shadow-inner">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-lg bg-indigo-500/15 border border-indigo-400/40 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-mono font-bold tracking-[0.2em] text-indigo-300 uppercase">
              {isNormalMode ? "COSMIC INTELLIGENCE ENGINE" : "LATTICE INTEL // WORKFLOW EXECUTOR"}
            </span>
            <h3 className="text-xs font-bold text-white uppercase tracking-tight">
              {isNormalMode ? "Next Recommended Steps" : "OPERATIONAL CRITICAL DECISIONS"}
            </h3>
          </div>
        </div>

        <div className="text-[9px] font-mono text-slate-500">
          {actions.length} {isNormalMode ? "recommendations ready" : "variables evaluated"}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {primaryActions.map(act => (
          <div 
            key={act.id} 
            className={`p-4 rounded-xl border flex flex-col justify-between transition-all relative overflow-hidden group/card ${
              act.severity === "critical" ? "bg-rose-950/20 border-rose-500/30 hover:border-rose-500/50" :
              act.severity === "warning" ? "bg-amber-950/15 border-amber-500/30 hover:border-amber-500/50" :
              act.severity === "success" ? "bg-emerald-950/15 border-emerald-500/35 hover:border-emerald-500/60" :
              "bg-indigo-950/15 border-indigo-500/25 hover:border-indigo-400/45"
            }`}
          >
            {/* Visual glow on critical blockages */}
            {act.severity === "critical" && (
              <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
            )}

            <div>
              {/* Action Title Badge */}
              <div className="flex items-center gap-2 mb-2">
                {act.severity === "critical" && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-pulse" />}
                {act.severity === "warning" && <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />}
                {act.severity === "info" && <Flame className="w-3.5 h-3.5 text-sky-400" />}
                {act.severity === "success" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                
                <span className={`text-[10px] uppercase font-mono font-extrabold tracking-tight ${
                  act.severity === "critical" ? "text-rose-400" :
                  act.severity === "warning" ? "text-amber-400" :
                  act.severity === "success" ? "text-emerald-400" : "text-sky-400"
                }`}>
                  {act.title}
                </span>
              </div>

              {/* WHY Explanation */}
              <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-normal mb-3">
                <span className="text-slate-500 font-mono text-[9px] block uppercase font-bold tracking-tight mb-0.5">
                  {isNormalMode ? "Why this matters:" : "COGNITIVE ANALYTICS:"}
                </span>
                {act.whyExplanation}
              </p>

              {/* Action Plan */}
              <p className="text-[10.5px] text-slate-400 leading-normal font-sans italic border-l-2 border-white/10 pl-2 mb-4">
                <span className="text-slate-500 font-mono text-[8px] block uppercase font-bold tracking-tight not-italic mb-0.5">
                  {isNormalMode ? "Action instruction:" : "MITIGATION ALGORITHM:"}
                </span>
                {act.actionText}
              </p>
            </div>

            {/* Quick-Fix Interactive Action Button */}
            <button
              onClick={act.onExecute}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 font-mono text-[9px] font-bold uppercase cursor-pointer tracking-wider transition-all border ${
                act.severity === "critical" ? "bg-rose-500/10 hover:bg-rose-600 text-rose-300 hover:text-white border-rose-500/30" :
                act.severity === "warning" ? "bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-black border-amber-500/30" :
                act.severity === "success" ? "bg-emerald-500/10 hover:bg-emerald-500 text-emerald-300 hover:text-black border-emerald-500/35" :
                "bg-indigo-500/10 hover:bg-indigo-500 text-indigo-300 hover:text-white border-indigo-500/25"
              }`}
            >
              <Zap className="w-3 h-3 text-current animate-pulse" />
              <span>{act.buttonLabel}</span>
              <ArrowRight className="w-3 h-3 text-current group-hover/card:translate-x-1 transition-transform" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

