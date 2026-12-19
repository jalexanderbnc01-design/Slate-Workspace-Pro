import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Target, 
  Wallet, 
  Box, 
  Settings, 
  Workflow, 
  Cpu, 
  Zap, 
  Search,
  ChevronRight,
  Plus,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  GanttChart,
  Network,
  Disc,
  Command,
  X,
  Bell,
  Sliders,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  ListFilter,
  Sparkles
} from 'lucide-react';
import { SheetType, SmartSheet, SmartRow, PlanningMode } from './types';
import SmartSheetGrid from './SmartSheetGrid';
import Sidebar from './Sidebar';
import AIPanel from './AIPanel';
import NextActionEngine from './NextActionEngine';
import ProjectWizard from './ProjectWizard';
import FocusModeLayout from './FocusModeLayout';
import BehaviorUpgradesDoc from './BehaviorUpgradesDoc';
import { ProjectTemplate } from './templates';

const MASTER_PLANNER_COLUMNS = [
  { key: "task", label: "PLAN", type: "text" as const },
  { key: "status", label: "STATUS", type: "status" as const },
  { key: "priority", label: "PRIORITY", type: "priority" as const, aiRanked: true },
  { key: "workflow_type", label: "WORKFLOW", type: "text" as const },
  { key: "run_state", label: "RUN STATE", type: "status" as const },
  { key: "approval_status", label: "APPROVAL", type: "status" as const },
  { key: "assigned_bots", label: "BOTS", type: "tags" as const },
  { key: "source", label: "SOURCE", type: "text" as const },
  { key: "notion_source_page", label: "NOTION SOURCE", type: "text" as const },
  { key: "progress", label: "PROGRESS", type: "progress" as const },
  { key: "risk", label: "RISK", type: "probability" as const },
  { key: "output", label: "OUTPUT", type: "text" as const },
  { key: "error", label: "ERROR", type: "text" as const },
  { key: "ai_note", label: "AI NOTE", type: "text" as const }
];

const CLOTHING_PLAN_BLUEPRINTS = [
  {
    planId: "PLAN-CLOTH-001",
    planName: "Weekly Scan Report",
    category: "Clothing Reports",
    workflowType: "scan_report",
    priority: "High",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / Weekly Scan",
    assignedBots: ["NotionBot", "DataCleanBot", "StyleBot", "TaskBot", "ReportBot", "MemoryBot"],
    nextAction: "Read current clothing scan notes and build a ranked weekly scan report.",
    recommendation: "Start with the current Notion scan page and summarize the strongest trends first.",
    requiresApproval: false,
    risk: 0.21,
    probability: 86,
    timeCost: "45m"
  },
  {
    planId: "PLAN-CLOTH-002",
    planName: "First Drop Build Board",
    category: "Clothing Reports",
    workflowType: "first_drop",
    priority: "High",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / First Drop",
    assignedBots: ["NotionBot", "DataCleanBot", "StyleBot", "BuildBot", "TaskBot", "ReportBot"],
    nextAction: "Translate first-drop ideas into a build board and follow-up action list.",
    recommendation: "Use build sequencing and milestone grouping before report packaging.",
    requiresApproval: true,
    risk: 0.28,
    probability: 82,
    timeCost: "55m"
  },
  {
    planId: "PLAN-CLOTH-003",
    planName: "Priority Task Report",
    category: "Clothing Reports",
    workflowType: "priority_report",
    priority: "Medium",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / Priority Tasks",
    assignedBots: ["NotionBot", "DataCleanBot", "PriorityBot", "TaskBot", "ReportBot", "MemoryBot"],
    nextAction: "Rank the open clothing tasks and produce the next-action report.",
    recommendation: "Escalate high-priority blockers and separate urgent work from backlog ideas.",
    requiresApproval: false,
    risk: 0.17,
    probability: 88,
    timeCost: "35m"
  },
  {
    planId: "PLAN-CLOTH-004",
    planName: "Inventory Gap Alert Report",
    category: "Clothing Reports",
    workflowType: "inventory_gap",
    priority: "High",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / Inventory Gaps",
    assignedBots: ["NotionBot", "DataCleanBot", "PriorityBot", "ReportBot", "MemoryBot"],
    nextAction: "Highlight missing inventory signals and convert them into alert-ready output.",
    recommendation: "Flag shortage risk, urgency, and recommended follow-up owners.",
    requiresApproval: false,
    risk: 0.33,
    probability: 79,
    timeCost: "40m"
  },
  {
    planId: "PLAN-CLOTH-005",
    planName: "Visual Merchandising Summary",
    category: "Clothing Reports",
    workflowType: "visual_merch_summary",
    priority: "Medium",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / Merchandising",
    assignedBots: ["NotionBot", "DataCleanBot", "StyleBot", "ReportBot", "MemoryBot"],
    nextAction: "Summarize presentation, layout, and merchandising direction into a concise brief.",
    recommendation: "Keep the report visual-first and capture display notes for later export.",
    requiresApproval: true,
    risk: 0.19,
    probability: 84,
    timeCost: "30m"
  },
  {
    planId: "PLAN-CLOTH-006",
    planName: "Codex Designer Handoff",
    category: "Clothing Reports",
    workflowType: "codex_handoff",
    priority: "High",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / Codex Handoff",
    assignedBots: ["NotionBot", "DataCleanBot", "TaskBot", "CodexBot", "ReportBot", "MemoryBot"],
    nextAction: "Build the designer/Codex handoff packet with clear implementation tasks.",
    recommendation: "Capture the most actionable deliverables and package them for Codex review.",
    requiresApproval: true,
    risk: 0.26,
    probability: 81,
    timeCost: "60m"
  },
  {
    planId: "PLAN-CLOTH-007",
    planName: "Launch Readiness Market Review",
    category: "Clothing Reports",
    workflowType: "launch_readiness",
    priority: "High",
    owner: "AI Operations Desk",
    source: "Notion",
    notionSourcePage: "Clothing / Launch Readiness",
    assignedBots: ["NotionBot", "DataCleanBot", "StyleBot", "PriorityBot", "TaskBot", "ReportBot", "MemoryBot"],
    nextAction: "Evaluate launch timing, blocker concentration, and market opportunity before approving the next clothing drop.",
    recommendation: "Use market readiness language, isolate launch blockers, and finish with a go, hold, or revise recommendation.",
    requiresApproval: true,
    risk: 0.24,
    probability: 83,
    timeCost: "50m"
  }
];

function createPlannerRow(blueprint: typeof CLOTHING_PLAN_BLUEPRINTS[number], index: number): SmartRow {
  const now = new Date().toISOString();
  return {
    id: blueprint.planId.toLowerCase(),
    type: "Task",
    aiNote: blueprint.recommendation,
    probability: blueprint.probability,
    dependencies: [],
    data: {
      task: blueprint.planName,
      status: "Ready",
      priority: blueprint.priority,
      workflow_type: blueprint.workflowType,
      run_state: "Queued",
      approval_status: blueprint.requiresApproval ? "Pending" : "Not Required",
      assigned_bots: blueprint.assignedBots,
      source: blueprint.source,
      notion_source_page: blueprint.notionSourcePage,
      progress: 0,
      risk: blueprint.risk,
      output: "",
      error: "",
      ai_note: blueprint.recommendation,
      plan_id: blueprint.planId,
      plan_name: blueprint.planName,
      category: blueprint.category,
      owner: blueprint.owner,
      created_by: "Slate AI",
      next_action: blueprint.nextAction,
      ai_recommendation: blueprint.recommendation,
      bot_notes: "",
      locked: false,
      archive_requested: false,
      due_date: `Phase-${index + 1}`,
      progress_percent: 0,
      last_run: "",
      last_updated: now,
      output_summary: "",
      execution_log: [
        {
          at: now,
          actor: "Slate AI",
          status: "seeded",
          detail: `Seeded ${blueprint.planId} into the Smart Sheets Master Planner.`
        }
      ],
      change_history: [
        {
          at: now,
          actor: "Slate AI",
          field: "seed",
          value: blueprint.planName
        }
      ],
      requires_approval: blueprint.requiresApproval,
      run_order: index + 1,
      time_cost: blueprint.timeCost
    }
  };
}

function isPlannerRow(row?: SmartRow | null) {
  return !!row?.data?.plan_id;
}

// Structured inter-dependent initial dataset records
const INITIAL_SHEETS: SmartSheet[] = [
  {
    id: SheetType.MISSION,
    name: "Master Planner",
    columns: MASTER_PLANNER_COLUMNS,
    rows: CLOTHING_PLAN_BLUEPRINTS.map(createPlannerRow)
  },
  {
    id: SheetType.FINANCIAL,
    name: "Financial Tactical Command",
    columns: [
      { key: "asset", label: "ASSET", type: "text" },
      { key: "amount", label: "AMOUNT", type: "currency" },
      { key: "performance", label: "GAIN/LOSS", type: "progress" },
      { key: "edge_score", label: "EDGE SCORE", type: "probability" },
      { key: "risk_level", label: "RISK", type: "status" },
      { key: "ai_advice", label: "AI WARNING", type: "text" }
    ],
    rows: [
      { 
        id: "f1", 
        type: "Asset",
        data: { asset: "BTC/USDT Trading Liquidity", amount: 2.5, performance: 65, edge_score: 0.82, risk_level: "Low Risk" },
        aiNote: "Hold key spot - Bullish divergences.",
        probability: 85
      },
      { 
        id: "f2", 
        type: "Asset",
        data: { asset: "NVIDIA Strategic Option", amount: 1200, performance: 45, edge_score: 0.45, risk_level: "High Risk" },
        aiNote: "Hedge requirements active.",
        probability: 45
      }
    ]
  },
  {
    id: SheetType.PROJECT,
    name: "Slate Build Systems",
    columns: [
      { key: "system", label: "SYSTEM", type: "text" },
      { key: "version", label: "VERSION", type: "text" },
      { key: "stability", label: "STABILITY", type: "probability" },
      { key: "dependencies", label: "DEPS", type: "tags" },
      { key: "link", label: "LINK", type: "link" }
    ],
    rows: [
      { 
        id: "p1", 
        type: "System",
        data: { system: "Unreal Rendering Pipeline", version: "5.4.1", stability: 0.94, dependencies: ["RenderExt", "PhysicsPlus"], link: "Activate Constellation Deck" },
        probability: 94
      }
    ]
  }
];

interface NotificationMsg {
  id: string;
  title: string;
  desc: string;
  type: "error" | "success" | "warning" | "info";
  time: string;
}

interface AutomationRule {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export default function App() {
  const [activeSheetId, setActiveSheetId] = useState<SheetType>(SheetType.MISSION);
  
  // Custom Human Assist and Focus states
  const [isNormalMode, setIsNormalMode] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  
  // Undo/Redo State History Stack
  const [sheets, setSheets] = useState<SmartSheet[]>(INITIAL_SHEETS);
  const [undoStack, setUndoStack] = useState<SmartSheet[][]>([]);
  const [redoStack, setRedoStack] = useState<SmartSheet[][]>([]);

  // Telemetry & Event System state
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    "LATTICE NETWORK STATE SYNAPSES SECURE [PORT 3000]",
    "SYSTEM CONTROLLERS DEPLOYED ACCORDING TO SCHEMA"
  ]);

  // Alert Notifications
  const [notifications, setNotifications] = useState<NotificationMsg[]>([
    {
      id: "init",
      title: "System Booted",
      desc: "Event Redux Controller initialized.",
      type: "success",
      time: "00:01"
    },
    {
      id: "dep-warn",
      title: "Predecessor Blocked",
      desc: "Neural Network Training downstream is waiting for Implement OS Kernel.",
      type: "warning",
      time: "00:02"
    }
  ]);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  
  // ITTT Automation Rules Config Drawer
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([
    { id: "cascade", name: "Cascade Blockers", description: "Blocked predecessor nodes automatically flag downstream dependent successors.", active: true },
    { id: "unlock", name: "Auto-Unlock Successors", description: "When predecessor nodes reach 100%, unlocking successors opens active pathways.", active: true },
    { id: "confidence", name: "Low Confidence Alarm", description: "If High-Priority confidence falls below 40%, flag emergency alerts.", active: true }
  ]);

  const [mode, setMode] = useState<PlanningMode>("GRID");
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [activeExternalAsk, setActiveExternalAsk] = useState<string | null>(null);
  const [gridMeta, setGridMeta] = useState<{ selectedRowIds: string[]; gridFilter: string }>({
    selectedRowIds: [],
    gridFilter: "All",
  });
  const [aiNotes, setAiNotes] = useState<Record<string, string>>({});

  // System Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [fpsLimit, setFpsLimit] = useState(120);
  const [neuralEntropy, setNeuralEntropy] = useState(0.04);
  const [performanceMode, setPerformanceMode] = useState("Balanced");
  const [themeColor, setThemeColor] = useState("indigo");
  const [collaborativeSync, setCollaborativeSync] = useState(true);
  const [aiModel, setAiModel] = useState<string>(() => localStorage.getItem("LATTICE_AI_MODEL") || "gemini-3.5-flash");

  const AVAILABLE_MODELS = [
    { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash", speed: "Instant", tier: "Core Balanced" },
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", speed: "Ultra-fast", tier: "Speed Optimum" },
    { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", speed: "Medium", tier: "Hyper Cognitive" },
    { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", speed: "Fast", tier: "Efficient Legacy" },
    { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", speed: "Standard", tier: "Complex Analytics" }
  ];

  const handleSwapModel = (modelId: string) => {
    setAiModel(modelId);
    localStorage.setItem("LATTICE_AI_MODEL", modelId);
    pushTelemetry(`AI RECALIBRATOR: Swapped active core model state to "${modelId}".`);
    triggerAlert("AI Core Swapped", `Switched to ${modelId} active session successfully.`, "success");
  };

  const activeSheet = sheets.find(s => s.id === activeSheetId) || sheets[0];

  const handleGridMetaChange = React.useCallback((meta: { selectedRowIds: string[]; gridFilter: string }) => {
    setGridMeta(meta);
  }, []);

  const emitBridgeState = React.useCallback(() => {
    const state = {
      activeSheetId,
      mode,
      sheets,
      selectedRowIds: gridMeta.selectedRowIds,
      gridFilter: gridMeta.gridFilter,
      aiNotes,
      scrollPosition: {
        x: window.scrollX || 0,
        y: window.scrollY || 0,
      },
    };
    (window as any).__SMART_SHEETS_STATE__ = state;
  }, [activeSheetId, mode, sheets, gridMeta, aiNotes]);

  React.useEffect(() => {
    emitBridgeState();
  }, [emitBridgeState]);

  React.useEffect(() => {
    const api = {
      getCurrentSheet: () => sheets.find((s) => s.id === activeSheetId) || null,
      getSelectedRows: () => {
        const sheet = sheets.find((s) => s.id === activeSheetId);
        if (!sheet) return [];
        const selected = new Set(gridMeta.selectedRowIds);
        return sheet.rows.filter((row) => selected.has(row.id));
      },
      summarizeSheet: () => {
        const sheet = sheets.find((s) => s.id === activeSheetId);
        if (!sheet) return "No active sheet.";
        const total = sheet.rows.length;
        const complete = sheet.rows.filter((r) => Number(r.data.progress || 0) >= 100).length;
        const avg = total ? Math.round(sheet.rows.reduce((acc, row) => acc + Number(row.data.progress || 0), 0) / total) : 0;
        return `${sheet.name}: ${total} rows, ${complete} complete, ${avg}% average progress.`;
      },
      summarizeOperationalRisks: () => {
        const sheet = sheets.find((s) => s.id === activeSheetId);
        if (!sheet) return "No active sheet.";
        const risky = sheet.rows.filter((r) => Number(r.data.risk || 0) >= 0.7 || /High Risk|Warning|Blocked/i.test(String(r.data.status || "")));
        return `High-risk rows: ${risky.length}/${sheet.rows.length}.`;
      },
      createTask: (task: Record<string, any>) => {
        const sheet = sheets.find((s) => s.id === activeSheetId);
        if (!sheet) return null;
        const rowId = `${activeSheetId}-${Date.now()}`;
        const rowData = {
          ...Object.fromEntries(sheet.columns.map((col) => [col.key, ""])),
          ...task,
        };
        setSheets((prev) =>
          prev.map((entry) =>
            entry.id !== activeSheetId
              ? entry
              : {
                  ...entry,
                  rows: [...entry.rows, { id: rowId, data: rowData }],
                }
          )
        );
        return { ok: true, rowId };
      },
      updateTaskStatus: (rowId: string, status: string) => {
        const sheet = sheets.find((s) => s.id === activeSheetId);
        const row = sheet?.rows.find((r) => r.id === rowId);
        if (!row) return { ok: false, reason: "row_not_found" };
        handleUpdateRow(activeSheetId, rowId, { data: { ...row.data, status } });
        return { ok: true };
      },
      getProgressStats: () => {
        const sheet = sheets.find((s) => s.id === activeSheetId);
        if (!sheet) return { total: 0, complete: 0, averageProgress: 0 };
        const total = sheet.rows.length;
        const complete = sheet.rows.filter((r) => Number(r.data.progress || 0) >= 100).length;
        const averageProgress = total ? Math.round(sheet.rows.reduce((acc, row) => acc + Number(row.data.progress || 0), 0) / total) : 0;
        return { total, complete, averageProgress };
      },
      listPlanRows: () =>
        sheets.flatMap((sheet) =>
          sheet.rows
            .filter((row) => isPlannerRow(row))
            .map((row) => ({
              ...row,
              sheetId: sheet.id,
              sheetName: sheet.name,
            }))
        ),
      getPlanRow: (rowId: string) => {
        for (const sheet of sheets) {
          const row = sheet.rows.find((entry) => entry.id === rowId && isPlannerRow(entry));
          if (row) {
            return {
              ...row,
              sheetId: sheet.id,
              sheetName: sheet.name,
            };
          }
        }
        return null;
      },
      updateTaskRow: (rowId: string, patch: Record<string, any>) => {
        for (const sheet of sheets) {
          const row = sheet.rows.find((entry) => entry.id === rowId);
          if (!row) continue;
          if (row.data.locked) {
            return { ok: false, reason: "row_locked" };
          }
          const nextData = patch?.data && typeof patch.data === "object"
            ? { ...row.data, ...patch.data, last_updated: new Date().toISOString() }
            : { ...row.data, last_updated: new Date().toISOString() };
          const nextPatch = { ...patch, data: nextData };
          delete (nextPatch as any).allowLockedUpdate;
          handleUpdateRow(sheet.id, rowId, nextPatch);
          return { ok: true };
        }
        return { ok: false, reason: "row_not_found" };
      },
      appendExecutionLog: (rowId: string, entry: Record<string, any>) => {
        for (const sheet of sheets) {
          const row = sheet.rows.find((candidate) => candidate.id === rowId);
          if (!row) continue;
          if (row.data.locked) return { ok: false, reason: "row_locked" };
          const nextLog = Array.isArray(row.data.execution_log) ? [...row.data.execution_log] : [];
          nextLog.unshift({
            at: entry?.at || new Date().toISOString(),
            actor: entry?.actor || "Slate AI",
            status: entry?.status || "logged",
            detail: entry?.detail || entry?.message || "Planner execution event recorded.",
          });
          handleUpdateRow(sheet.id, rowId, {
            data: {
              ...row.data,
              execution_log: nextLog.slice(0, 40),
              last_updated: new Date().toISOString(),
            },
          });
          return { ok: true };
        }
        return { ok: false, reason: "row_not_found" };
      },
      appendChangeHistory: (rowId: string, entry: Record<string, any>) => {
        for (const sheet of sheets) {
          const row = sheet.rows.find((candidate) => candidate.id === rowId);
          if (!row) continue;
          const nextHistory = Array.isArray(row.data.change_history) ? [...row.data.change_history] : [];
          nextHistory.unshift({
            at: entry?.at || new Date().toISOString(),
            actor: entry?.actor || "Slate AI",
            field: entry?.field || "planner",
            value: entry?.value ?? entry?.detail ?? entry?.message ?? "change recorded",
          });
          handleUpdateRow(sheet.id, rowId, {
            data: {
              ...row.data,
              change_history: nextHistory.slice(0, 60),
              last_updated: new Date().toISOString(),
            },
          });
          return { ok: true };
        }
        return { ok: false, reason: "row_not_found" };
      },
      getStateSnapshot: () => (window as any).__SMART_SHEETS_STATE__,
      applyStateSnapshot: (snapshot: any) => {
        if (!snapshot || typeof snapshot !== "object") return { ok: false, reason: "invalid_snapshot" };
        if (snapshot.activeSheetId) setActiveSheetId(snapshot.activeSheetId);
        if (snapshot.mode) setMode(snapshot.mode);
        if (Array.isArray(snapshot.sheets)) setSheets(snapshot.sheets);
        if (snapshot.gridFilter || Array.isArray(snapshot.selectedRowIds)) {
          setGridMeta({
            selectedRowIds: Array.isArray(snapshot.selectedRowIds) ? snapshot.selectedRowIds : [],
            gridFilter: snapshot.gridFilter || "All",
          });
        }
        if (snapshot.aiNotes && typeof snapshot.aiNotes === "object") {
          setAiNotes(snapshot.aiNotes);
        }
        if (snapshot.scrollPosition && Number.isFinite(snapshot.scrollPosition.y)) {
          requestAnimationFrame(() => window.scrollTo(snapshot.scrollPosition.x || 0, snapshot.scrollPosition.y));
        }
        return { ok: true };
      },
      setAINote: (key: string, value: string) => {
        setAiNotes((prev) => ({ ...prev, [key]: value }));
        return { ok: true };
      },
    };
    (window as any).__SMART_SHEETS_BRIDGE__ = api;
    return () => {
      if ((window as any).__SMART_SHEETS_BRIDGE__ === api) {
        delete (window as any).__SMART_SHEETS_BRIDGE__;
      }
    };
  }, [activeSheetId, mode, sheets, gridMeta, aiNotes]);

  // Load snapshots from local storage on initial mount
  useEffect(() => {
    const saved = localStorage.getItem("cosmic_slate_sheets");
    if (saved) {
      try {
        setSheets(JSON.parse(saved));
        pushTelemetry("PERSISTENCE STATE: Saved state recovered from LocalStorage buffers.");
      } catch (e) {
        console.error("Local storage recovery failed:", e);
      }
    }
  }, []);

  // Keyboard controls for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undoStack, redoStack, sheets]);

  const pushTelemetry = (log: string) => {
    setTelemetryLogs(prev => [log, ...prev].slice(0, 50));
  };

  const triggerAlert = (title: string, desc: string, type: "error" | "success" | "warning" | "info") => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newAlert: NotificationMsg = {
      id: Math.random().toString(),
      title,
      desc,
      type,
      time: timeStr
    };
    setNotifications(prev => [newAlert, ...prev]);
  };

  // Centralized Automation Rule & Dependency Cascader Engine
  const executeAutomationsAndSave = (nextSheetsState: SmartSheet[]) => {
    // Save current active state in undo history before applying edits
    setUndoStack(prev => [...prev, sheets]);
    setRedoStack([]); // Clear Redo path

    const updated = nextSheetsState.map(s => {
      if (s.id !== activeSheetId) return s;

      let changed = true;
      let iterations = 0;
      let calculatedRows = JSON.parse(JSON.stringify(s.rows)) as SmartRow[];

      // Loop up to 5 times for deep cascades
      while (changed && iterations < 5) {
        changed = false;
        iterations++;

        for (let i = 0; i < calculatedRows.length; i++) {
          const row = calculatedRows[i];
          const depId = row.data.dependency;

          // Universal Object Sync
          if (depId) {
            row.dependencies = [depId];
          } else {
            row.dependencies = [];
          }

          if (depId) {
            const parentRow = calculatedRows.find(pr => pr.id === depId);
            if (parentRow) {
              const parentStatus = parentRow.data.status || "";
              const parentProgress = parentRow.data.progress !== undefined ? parseInt(parentRow.data.progress) : 50;

              // Rule A: Cascade Blockers
              const cascadeRule = automationRules.find(r => r.id === "cascade");
              if (cascadeRule?.active && (parentStatus === "Blocked" || parentStatus === "Warning" || parentStatus === "High Risk")) {
                if (row.data.status !== "Blocked") {
                  row.data.status = "Blocked";
                  row.data.risk = 0.85;
                  row.probability = 28;
                  changed = true;
                  pushTelemetry(`CASCADE RULE: Flagged "${row.data.task || row.id}" as Blocked due to predecessor issue.`);
                  triggerAlert("Dependency Blocked", `"${row.data.task || row.id}" blocked by predecessor.`, "warning");
                }
              }

              // Rule B: Auto-Unlock Successors
              const unlockRule = automationRules.find(r => r.id === "unlock");
              if (unlockRule?.active && (parentStatus === "Complete" || parentProgress === 100)) {
                if (row.data.status === "Blocked" || row.data.status === "Starting") {
                  row.data.status = "In Progress";
                  row.data.progress = 10;
                  row.probability = 75;
                  changed = true;
                  pushTelemetry(`UNLOCK RULE: Unlocked "${row.data.task || row.id}" as Predecessor completed.`);
                  triggerAlert("Task Unlocked", `"${row.data.task || row.id}" is now active in execution pipeline.`, "success");
                }
              }
            }
          }

          // Rule C: Low Confidence Monitoring Engine
          const confidenceRule = automationRules.find(r => r.id === "confidence");
          if (confidenceRule?.active && row.data.priority === "High" && row.probability !== undefined && row.probability < 40) {
            if (row.data.status !== "Blocked" && row.data.status !== "High Risk") {
              row.data.status = "High Risk";
              changed = true;
              pushTelemetry(`CONFIDENCE ALARM: Escalate Risk on High priority node "${row.data.task || row.id}".`);
              triggerAlert("Risk Escalated", `"${row.data.task || row.id}" confidence fell critically.`, "error");
            }
          }
        }
      }

      return {
        ...s,
        rows: calculatedRows
      };
    });

    setSheets(updated);

    // Save to sync buffers
    if (collaborativeSync) {
      localStorage.setItem("cosmic_slate_sheets", JSON.stringify(updated));
    }
  };

  const handleUpdateRow = (sheetId: SheetType, rowId: string, newData: any) => {
    const nextState = sheets.map(s => {
      if (s.id === sheetId) {
        return {
          ...s,
          rows: s.rows.map(r => {
            if (r.id === rowId) {
              const prevData = { ...r.data };
              const currentDataValue = newData.data ? { ...r.data, ...newData.data } : r.data;
              
              const updatedRow = { ...r, ...newData, data: currentDataValue };
              
              // Trigger explicit log depending on what column shifted
              if (prevData.run_state !== currentDataValue.run_state) {
                pushTelemetry(`EVENT [RUN_STATE_CHANGED]: Plan "${updatedRow.data.plan_name || updatedRow.data.task || rowId}" execution moved to [${currentDataValue.run_state}].`);
              } else if (prevData.approval_status !== currentDataValue.approval_status) {
                pushTelemetry(`EVENT [APPROVAL_UPDATED]: Plan "${updatedRow.data.plan_name || updatedRow.data.task || rowId}" approval shifted to [${currentDataValue.approval_status}].`);
              } else if (prevData.status !== currentDataValue.status) {
                pushTelemetry(`EVENT [STATUS_CHANGED]: Node "${updatedRow.data.task || rowId}" status shifted to [${currentDataValue.status}].`);
              } else if (prevData.progress !== currentDataValue.progress) {
                pushTelemetry(`EVENT [PROGRESS_UPDATED]: Node "${updatedRow.data.task || rowId}" values scaled to ${currentDataValue.progress}%.`);
              } else if (prevData.priority !== currentDataValue.priority) {
                pushTelemetry(`EVENT [PRIORITY_CHANGED]: Node "${updatedRow.data.task || rowId}" elevated to ${currentDataValue.priority}.`);
              } else {
                pushTelemetry(`EVENT [TASK_UPDATED]: Node "${updatedRow.data.task || rowId}" structural update recorded.`);
              }
              return updatedRow;
            }
            return r;
          })
        };
      }
      return s;
    });

    executeAutomationsAndSave(nextState);
  };

  const handleAddRow = (sheetId: SheetType) => {
    const idNum = Math.random().toString(36).substr(2, 9);
    const newRow: SmartRow = {
      id: idNum,
      type: "Task",
      data: { task: "Initiated Data Module", status: "Starting", priority: "Medium", progress: 0, time_cost: "10h", start_date: 4, end_date: 8 },
      probability: 70,
      dependencies: []
    };
    
    pushTelemetry(`EVENT [NODE_CREATED]: Dynamic structural row added [ID: ${idNum}].`);
    triggerAlert("Module Synthesized", "Created a generic workspace entity.", "info");

    const nextState = sheets.map(s => s.id === sheetId ? { ...s, rows: [...s.rows, newRow] } : s);
    executeAutomationsAndSave(nextState);
  };

  const handleDeleteRow = (sheetId: SheetType, rowId: string) => {
    const targetSheet = sheets.find((sheet) => sheet.id === sheetId);
    const targetRow = targetSheet?.rows.find((row) => row.id === rowId) || null;
    if (isPlannerRow(targetRow)) {
      handleUpdateRow(sheetId, rowId, {
        data: {
          ...targetRow!.data,
          approval_status: "Delete Requested",
          archive_requested: true,
          last_updated: new Date().toISOString(),
          change_history: [
            {
              at: new Date().toISOString(),
              actor: "Operator",
              field: "delete_request",
              value: "Delete request converted to approval flow."
            },
            ...(Array.isArray(targetRow!.data.change_history) ? targetRow!.data.change_history : [])
          ].slice(0, 60)
        }
      });
      pushTelemetry(`EVENT [DELETE_REQUEST]: Planner row "${targetRow?.data.plan_name || rowId}" moved to approval review instead of hard delete.`);
      triggerAlert("Delete Requires Approval", `Planner row ${targetRow?.data.plan_id || rowId} has been moved to approval review.`, "warning");
      return;
    }
    pushTelemetry(`EVENT [NODE_DELETED]: Erased dynamic raw id entry: ${rowId}`);
    triggerAlert("Module Dismissed", `Deleted node ${rowId} cleanly.`, "warning");

    const nextState = sheets.map(s => {
      if (s.id === sheetId) {
        return {
          ...s,
          rows: s.rows.filter(r => r.id !== rowId)
        };
      }
      return s;
    });
    executeAutomationsAndSave(nextState);
  };

  // Undo/Redo Engine action execution
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack(prev => [...prev, sheets]);
    setSheets(previous);
    setUndoStack(prev => prev.slice(0, prev.length - 1));
    pushTelemetry("EVENT ROLLBACK [UNDO]: Restored predecessor layout state.");
    triggerAlert("Undo Triggered", "Restored previous spreadsheet snapshot.", "info");
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const physicalNextState = redoStack[redoStack.length - 1];
    setUndoStack(prev => [...prev, sheets]);
    setSheets(physicalNextState);
    setRedoStack(prev => prev.slice(0, prev.length - 1));
    pushTelemetry("EVENT DISPATCH [REDO]: Rolled forward history path.");
    triggerAlert("Redo Triggered", "Re-applied undone change operations.", "info");
  };

  // Save/Load layout slots using local storage
  const handleSaveWorkspaceSlot = (slot: string) => {
    localStorage.setItem(`cosmic_slate_slot_${slot}`, JSON.stringify(sheets));
    pushTelemetry(`PERSISTENCE ENCRYPTED: Locked layout configuration inside Slot ${slot}.`);
    triggerAlert("Saved Slot", `Workspace successfully saved to Slot ${slot}.`, "success");
  };

  const handleLoadWorkspaceSlot = (slot: string) => {
    const data = localStorage.getItem(`cosmic_slate_slot_${slot}`);
    if (data) {
      const parsed = JSON.parse(data);
      setUndoStack(prev => [...prev, sheets]);
      setSheets(parsed);
      pushTelemetry(`PERSISTENCE RESTORED: Recovered workspace snapshot from Slot ${slot}.`);
      triggerAlert("Loaded Slot", `Restored snapshot configuration of Slot ${slot}.`, "info");
    } else {
      triggerAlert("Slot Empty", `No snapshot records detected in Slot ${slot}.`, "error");
    }
  };

  const handleLoadTemplate = (template: ProjectTemplate, isSimpleModeSelected: boolean) => {
    setUndoStack(prev => [...prev, sheets]);
    setRedoStack([]);
    setSheets(template.sheetsData);
    setActiveSheetId(template.sheetsData[0].id);
    setIsNormalMode(isSimpleModeSelected);
    pushTelemetry(`WIZARD LOADED: Loaded project framework "${template.name}" with languageMode=${isSimpleModeSelected ? 'Simple' : 'Expert'}`);
    triggerAlert("Template Loaded", `Initialized "${template.name}" dataset successfully.`, "success");
    setShowWizard(false);
  };

  return (
    <div className={`flex h-screen text-slate-200 font-sans overflow-hidden theme-${themeColor}`}>
      {/* Sidebar Navigation */}
      <Sidebar 
        activeId={activeSheetId} 
        onSelect={setActiveSheetId} 
        onOpenSettings={() => setIsSettingsOpen(true)} 
        onOpenWizard={() => setShowWizard(true)}
        onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
        isFocusMode={isFocusMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#070A12]/95">
        
        {/* Header / Global Tactical OS Space Bar */}
        <header className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-slate-950/45 backdrop-blur-md z-10 shrink-0 select-none">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_12px_rgba(129,140,248,0.7)] bg-indigo-400`} />
              <span className="font-mono text-xs tracking-[0.2em] font-bold text-white uppercase">
                {isNormalMode ? "COSMIC SLATE" : "LATTICE // GLASS OS"}
              </span>
            </div>
            <div className="h-4 w-[1px] bg-white/10 mx-1"></div>
            <h1 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
              {isNormalMode ? "Simplified Mindful Planner" : activeSheet.name}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Planning Mode Views Controls */}
            <div className="flex gap-3">
              {(["GRID", "TIMELINE", "NODE", "ORBIT", "COMMAND", "HELP", "UPGRADES"] as PlanningMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`text-[9px] font-mono uppercase tracking-[0.15em] transition-all cursor-pointer pb-1.5 -mb-[18px] font-semibold flex items-center gap-1 ${
                    mode === m 
                      ? 'text-white border-b-2 border-indigo-400' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={m === "UPGRADES" ? "AI Behavior Upgrades Report" : `${m} View`}
                >
                  {m === "UPGRADES" && <Sparkles className="w-2.5 h-2.5 text-indigo-400 animate-pulse" />}
                  <span>{m}</span>
                </button>
              ))}
            </div>

            <div className="h-4 w-[1px] bg-white/10 mx-1"></div>

            {/* Undo / Redo buttons */}
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-lg p-0.5">
              <button
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-all cursor-pointer"
                title="Undo Action (Ctrl+Z)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-all cursor-pointer"
                title="Redo Action (Ctrl+Y)"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* ITTT Automation Rules Drawer Trigger */}
            <button
              onClick={() => setIsRulesOpen(!isRulesOpen)}
              className={`p-1.5 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                isRulesOpen
                  ? "bg-amber-500/10 border-amber-500/50 text-amber-300"
                  : "bg-white/5 border-white/10 text-slate-300 hover:border-amber-400/50"
              }`}
              title="ITTT Automation Pipeline Rules"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="text-[8px] font-mono font-bold tracking-widest uppercase hidden lg:inline">ITTT Rules</span>
            </button>

            {/* Notification Bells */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsAlertsOpen(!isAlertsOpen);
                  setIsRulesOpen(false);
                }}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${
                  isAlertsOpen 
                    ? 'bg-indigo-500/15 border-indigo-400/50 text-white' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:border-indigo-400/35'
                }`}
                title="Active Alarms / Alerts System"
              >
                <Bell className="w-3.5 h-3.5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-mono font-black text-[7.5px] w-4 h-4 rounded-full flex items-center justify-center border border-slate-900 animate-pulse">
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* Real-time Alerts Dropdown Popover */}
              <AnimatePresence>
                {isAlertsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute right-0 mt-2 w-80 bg-slate-950/95 border border-white/10 rounded-xl shadow-2xl p-4 z-50 font-mono text-[10px]"
                  >
                    <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-2">
                      <span className="text-[9px] tracking-widest text-indigo-300 font-bold uppercase">ALARM NOTIFICATIONS</span>
                      <button 
                        onClick={() => setNotifications([])}
                        className="text-[8px] uppercase tracking-tighter text-slate-500 hover:text-rose-400"
                      >
                        Purge All
                      </button>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <div className="text-center py-6 italic text-slate-600">No pending neural system alarms.</div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className="p-2 border border-white/5 rounded-lg bg-white/[0.02] relative group">
                            <div className="flex items-center gap-1.5 font-bold">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                n.type === 'error' ? 'bg-rose-500 animate-pulse' :
                                n.type === 'warning' ? 'bg-amber-500' :
                                n.type === 'success' ? 'bg-emerald-500' : 'bg-indigo-500'
                              }`} />
                              <span className="text-white uppercase tracking-tight">{n.title}</span>
                              <span className="text-[8px] text-slate-500 ml-auto">{n.time}</span>
                            </div>
                            <p className="text-[9px] text-slate-400 leading-normal mt-0.5 mt-1 tracking-tight">{n.desc}</p>
                            <button
                              onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))}
                              className="absolute top-1.5 right-1.5 text-slate-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="h-4 w-[1px] bg-white/10 mx-1"></div>

            {/* Terminology Translation Mode Toggle */}
            <button
              onClick={() => {
                setIsNormalMode(!isNormalMode);
                pushTelemetry(`LANGUAGE ENG: Terminology shifted to ${!isNormalMode ? 'Simple Plain English' : 'Cyber Cybersecurity Expert'}`);
                triggerAlert("Terminology Updated", `Switched to ${!isNormalMode ? 'Plain English friendly mode' : 'Deep Cyber Expert mode'}.`, "info");
              }}
              className={`p-1.5 px-3 rounded-lg border text-[8.5px] font-mono font-bold uppercase cursor-pointer transition-all flex items-center gap-1.5 ${
                isNormalMode 
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15"
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-white"
              }`}
              title="Toggle Simplified Language (Plain English)"
            >
              <span>{isNormalMode ? "Plain English Mode" : "Cyber Terminology"}</span>
            </button>

            {/* Quick AI Core Model Swapper */}
            <div className="relative">
              <button
                onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                className={`p-1.5 px-3 rounded-lg border transition-all flex items-center gap-1.5 text-[8.5px] font-mono font-bold uppercase cursor-pointer ${
                  isModelDropdownOpen 
                    ? "bg-indigo-500/20 border-indigo-400 text-white shadow-[0_0_12px_rgba(99,102,241,0.25)]" 
                    : "border-indigo-500/20 bg-indigo-500/5 text-indigo-300 hover:text-white hover:border-indigo-400/50"
                }`}
                title="Current active AI Engine. Click to instantly swap!"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>AI: {AVAILABLE_MODELS.find(m => m.id === aiModel)?.name || aiModel}</span>
                <span className="text-[7px] text-indigo-400/70 border border-indigo-500/20 px-1 rounded bg-indigo-500/10 shrink-0 font-bold uppercase">
                  {AVAILABLE_MODELS.find(m => m.id === aiModel)?.speed || "Balanced"}
                </span>
              </button>
              
              <AnimatePresence>
                {isModelDropdownOpen && (
                  <>
                    {/* Invisible full screen click-dismiss backdrop to clean up UI behavior immediately when user clicks away */}
                    <div 
                      className="fixed inset-0 z-30 cursor-default" 
                      onClick={() => setIsModelDropdownOpen(false)} 
                    />
                    <motion.div 
                      initial={{ opacity: 0, y: 4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-full mt-1.5 w-52 rounded-xl bg-slate-950 border border-white/10 p-2 shadow-2xl z-40 font-mono text-[9px] select-none"
                    >
                      <div className="text-[7.5px] text-slate-500 uppercase tracking-wider px-2 py-1 border-b border-white/5 mb-1.5 font-bold">
                        SWAP ACTIVE AI CORE
                      </div>
                      <div className="space-y-1">
                        {AVAILABLE_MODELS.map((model) => (
                          <button
                            key={model.id}
                            onClick={() => {
                              handleSwapModel(model.id);
                              setIsModelDropdownOpen(false);
                            }}
                            className={`w-full text-left p-1.5 px-2.5 rounded-lg flex items-center justify-between transition-all cursor-pointer ${
                              aiModel === model.id
                                ? "bg-indigo-500/15 text-white border border-indigo-500/30"
                                : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="font-bold">{model.name}</span>
                              <span className="text-[7px] text-slate-500 font-sans tracking-tight mt-0.5">{model.tier}</span>
                            </div>
                            <span className={`text-[7px] font-bold px-1 rounded uppercase ${
                              model.speed === "Instant" || model.speed === "Ultra-fast"
                                ? "text-emerald-400 bg-emerald-500/10"
                                : "text-amber-400 bg-amber-500/10"
                            }`}>
                              {model.speed}
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={() => setIsAIPanelOpen(!isAIPanelOpen)}
              className={`flex items-center gap-3 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                isAIPanelOpen 
                  ? 'bg-indigo-600/20 text-indigo-200 border-indigo-500/50 shadow-[0_0_12px_rgba(129,140,248,0.3)] bg-white/5' 
                  : 'bg-white/5 text-indigo-300 border-white/10 hover:border-indigo-400/50'
              }`}
            >
              <span className="text-[10px] font-mono uppercase tracking-widest">COMMAND ENGINE</span>
              <div className={`w-1.5 h-1.5 rounded-full ${isAIPanelOpen ? 'bg-indigo-300' : 'bg-indigo-400 animate-pulse'}`}></div>
            </button>
          </div>
        </header>

        {/* Sliding ITTT Rules Configuration Sidebar Drawer */}
        <AnimatePresence>
          {isRulesOpen && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="absolute top-14 right-0 bottom-0 w-80 bg-slate-950/95 border-l border-white/10 backdrop-blur-3xl p-5 shadow-2xl z-30 flex flex-col font-mono text-[10px]"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span className="text-xs font-bold tracking-widest text-[#F59E0B] uppercase">ITTT AUTOMATION CORE</span>
                </div>
                <button onClick={() => setIsRulesOpen(false)} className="text-slate-400 hover:text-white p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[9px] leading-relaxed text-slate-400 mb-4 font-sans">
                These dynamic trigger calculations run completely locally inside memory streams to keep interdependencies, cascading delays, and status synchronization alive.
              </p>

              <div className="space-y-4 flex-1 overflow-y-auto">
                {automationRules.map(rule => (
                  <div key={rule.id} className="p-3 bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-xl transition-all space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-white font-bold uppercase tracking-tight">{rule.name}</span>
                      <button
                        onClick={() => {
                          setAutomationRules(prev => prev.map(r => r.id === rule.id ? { ...r, active: !r.active } : r));
                          pushTelemetry(`POLICY SYNC: Automation logic [${rule.name}] was toggled.`);
                        }}
                        className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest transition-colors ${
                          rule.active 
                            ? "bg-amber-500/10 border border-amber-500/30 text-amber-400" 
                            : "bg-white/5 border border-white/10 text-slate-500"
                        }`}
                      >
                        {rule.active ? "Enabled" : "Disabled"}
                      </button>
                    </div>
                    <p className="text-[9px] text-slate-400 leading-normal">{rule.description}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/15 pt-4 bg-transparent shrink-0 space-y-2">
                <span className="block text-[8px] text-slate-500 uppercase font-black">ACTIVE PIPELINE STATUS</span>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 flex justify-between items-center">
                  <span className="text-[9px] text-slate-300">Synchronizer Node</span>
                  <span className="text-emerald-400 font-bold uppercase">LIVE</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Viewport Containing Smart Grid & Interactive Modes */}
        <div className="flex-1 overflow-auto bg-transparent relative p-6 flex flex-col space-y-4">
          <AnimatePresence mode="wait">
            {isFocusMode ? (
              <motion.div
                key="focus-mode-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1"
              >
                <FocusModeLayout 
                  sheet={activeSheet} 
                  onUpdateRow={(rowId, newData) => handleUpdateRow(activeSheetId, rowId, newData)} 
                  isNormalMode={isNormalMode} 
                />
              </motion.div>
            ) : mode === "UPGRADES" ? (
              <motion.div
                key="upgrades-mode-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex-1"
              >
                <BehaviorUpgradesDoc 
                  telemetryLogs={telemetryLogs}
                  activeSheet={activeSheet}
                  isNormalMode={isNormalMode}
                  currentSettings={{
                    fpsLimit,
                    neuralEntropy,
                    performanceMode,
                    themeColor,
                    collaborativeSync
                  }}
                  onApplyFpsBoost={(limit) => setFpsLimit(limit)}
                  onApplyTheme={(theme) => setThemeColor(theme)}
                  pushTelemetry={pushTelemetry}
                  triggerAlert={triggerAlert}
                  aiModel={aiModel}
                />
              </motion.div>
            ) : (
              <motion.div
                key={`${activeSheetId}-${mode}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col space-y-4 h-full"
              >
                {/* Next Best Action Engine Banner */}
                <NextActionEngine 
                  sheet={activeSheet}
                  onUpdateRow={(rowId, newData) => handleUpdateRow(activeSheetId, rowId, newData)}
                  onAddRow={() => handleAddRow(activeSheetId)}
                  isNormalMode={isNormalMode}
                />

                <div className="flex-1 min-h-0 bg-slate-955 rounded-2xl border border-white/5 relative bg-white/[0.01]">
                  <SmartSheetGrid 
                    sheet={activeSheet} 
                    mode={mode} 
                    onUpdateRow={(rowId, newData) => handleUpdateRow(activeSheetId, rowId, newData)}
                    onAddRow={() => handleAddRow(activeSheetId)}
                    onDeleteRow={(rowId) => handleDeleteRow(activeSheetId, rowId)}
                    onSendToAICore={(row) => {
                      const taskName = row.data[activeSheet.columns[0]?.key || 'task'] || "Untitled Task";
                      setActiveExternalAsk(`Analyze strategic value, priorities and project bottlenecks for: "${taskName}" in sheet data context.`);
                      setIsAIPanelOpen(true);
                    }}
                    isNormalMode={isNormalMode}
                    aiModel={aiModel}
                    onGridMetaChange={handleGridMetaChange}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Split: Telemetry logs monitor & System configuration bar */}
        <div className="h-28 border-t border-white/10 bg-slate-950/65 flex leading-normal overflow-hidden select-none shrink-0 font-mono text-[9px]">
          {/* Scrollable live system events log */}
          <div className="flex-1 border-r border-white/10 p-3 h-full overflow-hidden flex flex-col justify-between">
            <span className="text-[8px] text-indigo-400 font-extrabold uppercase tracking-widest border-b border-white/5 pb-1 mb-1.5">LATTICE // OPERATIVE TELEMETRY ENGINE</span>
            <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin text-slate-400 pr-1">
              {telemetryLogs.map((log, index) => (
                <div key={index} className="truncate tracking-wide flex items-center gap-1 leading-normal">
                  <span className="text-slate-600 font-bold">[{index}]</span>
                  <span className={log.includes("CASCADE") || log.includes("ALARM") ? "text-rose-400 font-semibold" : log.includes("UNDO") || log.includes("PERSISTENCE") ? "text-sky-300 font-normal" : "text-slate-300"}>{log}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Setup / Controls */}
          <div className="w-80 p-3 h-full flex flex-col justify-between prose tracking-tight">
            <span className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-1">LOCAL DISPATCH SYNC PROFILE</span>
            <div className="grid grid-cols-2 gap-2 text-[10px] items-center">
              <div>
                <span className="text-slate-500 block text-[8px] uppercase">State Syncing</span>
                <button
                  onClick={() => {
                    setCollaborativeSync(!collaborativeSync);
                    pushTelemetry(`STATE ENGINES: Autowriter database synced changed to ${!collaborativeSync}`);
                  }}
                  className={`py-1 px-2 rounded-md font-mono font-bold text-[8.5px] uppercase transition-colors ${
                    collaborativeSync 
                      ? "bg-indigo-500/10 border border-indigo-400/40 text-indigo-300"
                      : "bg-white/5 border border-white/10 text-slate-500"
                  }`}
                >
                  {collaborativeSync ? "ON / STORAGE" : "OFF / VOLATILE"}
                </button>
              </div>

              <div>
                <span className="text-slate-500 block text-[8px] uppercase font-mono">Snapshot History</span>
                <span className="text-slate-300 font-bold">U: {undoStack.length} | R: {redoStack.length} entries</span>
              </div>
            </div>

            <div className="text-[8px] text-slate-500 text-right leading-none shrink-0">
              STATE INTERPRETER: 0.00ms NOMINAL
            </div>
          </div>
        </div>

        {/* Global OS Footer */}
        <footer className="h-6 bg-indigo-950/35 border-t border-white/10 flex items-center px-4 justify-between shrink-0 text-slate-400 z-10 select-none">
          <div className="flex items-center gap-4 text-[9px] font-bold tracking-tighter uppercase font-mono">
            <div className="flex items-center gap-1.5 text-white">
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></div>
              <span className="tracking-widest">SpeedEngine: LATTICE DRIVEN</span>
            </div>
            <span className="opacity-70 text-indigo-200">System Mode: {performanceMode}</span>
          </div>
          <div className="text-[9px] font-mono uppercase tracking-widest opacity-80 text-slate-400">
            Render Frame: {fpsLimit} FPS | Neural Entropy: {neuralEntropy}
          </div>
        </footer>

        {/* System Settings Modal overlay */}
        {isSettingsOpen && (
          <div 
            className="absolute inset-0 bg-black/55 backdrop-blur-2xl flex items-center justify-center z-50 p-4 cursor-pointer"
            onClick={() => setIsSettingsOpen(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md w-full glass-panel bg-slate-950 border border-white/15 rounded-2xl p-6 relative font-mono text-slate-200 shadow-2xl space-y-5 cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-indigo-400 animate-spin-slow" />
                  <span className="text-xs font-bold tracking-widest text-white uppercase">SYSTEM SETTINGS</span>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="text-slate-400 hover:text-white transition-all cursor-pointer p-1 rounded-md hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Snapshot Slot Controllers */}
              <div className="space-y-2 pb-2">
                <span className="block text-[8.5px] text-slate-500 uppercase font-black">WORKSPACE SNAPSHOT SLOTS</span>
                <div className="grid grid-cols-3 gap-2">
                  {["Alpha", "Beta", "Gamma"].map(slot => (
                    <div key={slot} className="p-2 rounded bg-white/5 border border-white/5 space-y-1.5 text-center">
                      <span className="text-[9px] text-white block uppercase font-bold">Slot {slot}</span>
                      <div className="flex gap-1 justify-center">
                        <button
                          onClick={() => handleSaveWorkspaceSlot(slot)}
                          className="p-1 rounded bg-indigo-500/10 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/20 text-[7.5px] uppercase font-bold w-12 cursor-pointer"
                          title="Save Snapshot to slot"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => handleLoadWorkspaceSlot(slot)}
                          className="p-1 rounded bg-emerald-500/10 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/20 text-[7.5px] uppercase font-bold w-12 cursor-pointer"
                          title="Load Snapshot of slot"
                        >
                          Load
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Theme Selection */}
              <div>
                <label className="block text-[8.5px] text-slate-500 uppercase tracking-wider font-extrabold mb-1.5 font-mono">Aesthetic Color Palette</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: "indigo", name: "COSMIC LATTICE", dot: "bg-indigo-400" },
                    { key: "emerald", name: "MATRIX SYNC", dot: "bg-emerald-400" },
                    { key: "rose", name: "RISK ALARM", dot: "bg-rose-400" },
                    { key: "amber", name: "ORBIT ENERGY", dot: "bg-amber-400" }
                  ].map((theme) => (
                    <button
                      key={theme.key}
                      onClick={() => {
                        setThemeColor(theme.key);
                        pushTelemetry(`THEME APPLIED: Visual mode selected ${theme.name}.`);
                      }}
                      className={`p-2 rounded-lg border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        themeColor === theme.key
                          ? "bg-indigo-500/10 border-indigo-400/55 text-white"
                          : "bg-white/5 border-white/5 text-slate-400 hover:border-white/10"
                      }`}
                    >
                      <div className={`w-2.5 h-2.5 rounded-full ${theme.dot}`} />
                      <span className="text-[7px] block truncate text-slate-300">{theme.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Core AI Engine Selector */}
              <div className="space-y-1.5">
                <label className="block text-[8.5px] text-slate-500 uppercase tracking-wider font-extrabold font-mono">Active AI Core Engine</label>
                <div className="relative">
                  <select
                    value={aiModel}
                    onChange={(e) => handleSwapModel(e.target.value)}
                    className="w-full bg-[#0A0D14] border border-white/10 rounded-xl px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {AVAILABLE_MODELS.map((model) => (
                      <option key={model.id} value={model.id} className="bg-slate-950 text-slate-300 font-bold uppercase">
                        {model.name} ({model.speed} / {model.tier})
                      </option>
                    ))}
                  </select>
                  <p className="text-[7.5px] text-slate-400 italic mt-1 leading-normal font-sans">
                    Changes focus and response speeds across all strategic advice matrices, timelines, and command logs.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Performance Mode Selector */}
                <div>
                  <label className="block text-[8.5px] text-slate-500 uppercase tracking-wider font-bold mb-1.5">Simulation Profile</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Balanced", "High Performance", "Eco Mode"].map((profile) => (
                      <button
                        key={profile}
                        onClick={() => {
                          setPerformanceMode(profile);
                          if (profile === "High Performance") {
                            setFpsLimit(240);
                            setNeuralEntropy(0.01);
                          } else if (profile === "Eco Mode") {
                            setFpsLimit(60);
                            setNeuralEntropy(0.09);
                          } else {
                            setFpsLimit(120);
                            setNeuralEntropy(0.04);
                          }
                        }}
                        className={`py-1.5 px-2 text-[9px] rounded-lg border text-center transition-all cursor-pointer ${
                          performanceMode === profile
                            ? "bg-indigo-500/10 border-indigo-400/55 text-white shadow-[0_0_8px_rgba(129,140,248,0.2)]"
                            : "bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                        }`}
                      >
                        {profile}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Range Sliders */}
                <div className="space-y-3 pt-1">
                  <div>
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-slate-400 uppercase tracking-wider font-bold">FPS Target Cap</span>
                      <span className="text-white font-bold">{fpsLimit} FPS</span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="240"
                      step="30"
                      value={fpsLimit}
                      onChange={(e) => setFpsLimit(parseInt(e.target.value))}
                      className="w-full h-1 accent-indigo-400 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-slate-400 uppercase tracking-wider font-bold">Neural Entropy Scale</span>
                      <span className="text-white font-bold">{neuralEntropy.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.01"
                      max="0.20"
                      step="0.01"
                      value={neuralEntropy}
                      onChange={(e) => setNeuralEntropy(parseFloat(e.target.value))}
                      className="w-full h-1 accent-indigo-400 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* Info Text */}
                <div className="border-t border-white/15 pt-3">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-[10px] text-slate-300 leading-relaxed font-sans">
                    💡 <span className="font-bold text-white font-mono uppercase tracking-wider">SpeedEngine Sync Status:</span> These variables run completely inside local host thread memory context. Real-time changes instantly cascade straight to calculations.
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* AI Sidebar Overlay */}
        <AIPanel 
          isOpen={isAIPanelOpen} 
          onClose={() => setIsAIPanelOpen(false)} 
          sheet={activeSheet}
          mode={mode}
          externalAsk={activeExternalAsk}
          onClearExternalAsk={() => setActiveExternalAsk(null)}
          aiModel={aiModel}
        />

        {/* Project Setup Wizard Overlay Modal */}
        {showWizard && (
          <ProjectWizard 
            isOpen={showWizard} 
            onClose={() => setShowWizard(false)} 
            onLoadTemplate={handleLoadTemplate}
            isNormalLanguageDefault={isNormalMode}
          />
        )}
      </main>
    </div>
  );
}
