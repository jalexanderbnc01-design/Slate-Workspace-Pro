import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  Brain, 
  Zap, 
  Cpu, 
  Settings, 
  FileText, 
  RefreshCw, 
  Award,
  BookOpen,
  Eye,
  CheckCircle2,
  Sliders,
  Play,
  Pencil
} from 'lucide-react';
import { SmartSheet } from './types';

interface BehaviorUpgradesDocProps {
  telemetryLogs: string[];
  activeSheet: SmartSheet;
  isNormalMode: boolean;
  currentSettings: {
    fpsLimit: number;
    neuralEntropy: number;
    performanceMode: string;
    themeColor: string;
    collaborativeSync: boolean;
  };
  onApplyFpsBoost: (limit: number) => void;
  onApplyTheme: (theme: string) => void;
  pushTelemetry: (log: string) => void;
  triggerAlert: (title: string, desc: string, type: "error" | "success" | "warning" | "info") => void;
  aiModel?: string;
}

export default function BehaviorUpgradesDoc({
  telemetryLogs,
  activeSheet,
  isNormalMode,
  currentSettings,
  onApplyFpsBoost,
  onApplyTheme,
  pushTelemetry,
  triggerAlert,
  aiModel = "gemini-3.5-flash"
}: BehaviorUpgradesDocProps) {
  const [loading, setLoading] = useState(false);
  const [dossier, setDossier] = useState<string | null>(null);
  const [focusedPreset, setFocusedPreset] = useState<string>("balanced");
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDossier, setEditedDossier] = useState<string>("");

  React.useEffect(() => {
    if (dossier !== null) {
      setEditedDossier(dossier);
    }
  }, [dossier]);

  // Parse raw telemetry logs into summary statistics to show the user before generating
  const totalEvents = telemetryLogs.length;
  const undoCount = telemetryLogs.filter(l => l.includes("UNDO") || l.includes("ROLLBACK")).length;
  const layoutSaves = telemetryLogs.filter(l => l.includes("PERSISTENCE") || l.includes("Saved")).length;
  const rulesChanged = telemetryLogs.filter(l => l.includes("POLICY") || l.includes("RULE")).length;
  const nodesCreated = telemetryLogs.filter(l => l.includes("NODE_CREATED") || l.includes("row added")).length;

  const presets = [
    { id: "balanced", name: "General Calibration Plan", desc: "Balanced summary of UI upgrades, workflow automation, and custom layouts." },
    { id: "mindful", name: "ADHD & Mindfulness", desc: "Focuses on hyper-distraction shields, stress limits, and breathing intervals." },
    { id: "power", name: "Keyboard Hack Mode", desc: "Prioritizes speed hacks, automated rules, and macro automation." }
  ];

  const handleGenerate = async () => {
    setLoading(true);
    pushTelemetry(`COGNITIVE SINK: Initiated dossier synthesis using prompt preset [${focusedPreset}].`);
    
    // Inject custom prompt overrides based on preset
    let customPresetContext = "";
    if (focusedPreset === "mindful") {
      customPresetContext = "Emphasize ADHD accommodations, cognitive load mitigations, visual quietness, and guided micro-break regimes to relieve stress.";
    } else if (focusedPreset === "power") {
      customPresetContext = "Emphasize developer speed, ultra-fast custom automation triggers, instant keyboard operations, and complex multi-layered workflows.";
    }

    try {
      const response = await fetch("/api/gemini/behavior-upgrades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telemetryLogs: telemetryLogs.slice(-20), // Send recent 20 events
          currentSheetData: activeSheet.rows.slice(0, 5).map(r => r.data),
          languageMode: isNormalMode,
          currentSettings,
          presetGuidance: customPresetContext,
          model: aiModel
        })
      });

      if (!response.ok) {
        throw new Error("Dossier compilation refused at API level.");
      }

      const data = await response.json();
      setDossier(data.document);
      setIsEditing(false); // Reset edit state to display the pristine output first
      pushTelemetry(`DOSSIER COMPILED: Synthesized text recommendations successfully. Size: ${data.document?.length || 0} characters.`);
      triggerAlert("Upgrades Compiled", "Your custom behavior upgrades dossier is ready.", "success");
    } catch (err: any) {
      console.error(err);
      triggerAlert("Synthesis Fault", "Failed to compile upgrades from server-side matrix.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const textToCopy = editedDossier || dossier;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    triggerAlert("Copied to Clipboard", "Dossier text successfully loaded into clipboard buffers.", "info");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const textToDownload = editedDossier || dossier;
    if (!textToDownload) return;
    const blob = new Blob([textToDownload], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Lattice_Recommended_Upgrades_${focusedPreset}_${new Date().toISOString().slice(0, 10)}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    pushTelemetry("FILE DISPATCH: Downloaded recommended upgrades dossier text file.");
    triggerAlert("Document Saved", "A Markdown text file (.md) has been compiled and downloaded.", "success");
  };

  // Quick Action simulates applying a dynamic upgrade instantly to satisfy interactivity
  const handleApplyPresetAction = (actionType: "fps" | "theme") => {
    if (actionType === "fps") {
      onApplyFpsBoost(240);
      pushTelemetry("COGNITIVE BOOST: Accelerated display matrix frequency limits to 240Hz.");
      triggerAlert("FPS Boost Active", "Display limits forced to 240Hz for extreme operational fluidity.", "success");
    } else if (actionType === "theme") {
      onApplyTheme("emerald");
      pushTelemetry("THEME CALMED: Realigned optic colors to peaceful forest emerald.");
      triggerAlert("Calming Theme Applied", "Optic interface color shifted to calming, low-contrast emerald.", "success");
    }
  };

  return (
    <div className="bg-slate-950/70 border border-white/10 rounded-2xl p-6 shadow-2xl overflow-hidden relative">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="flex items-start justify-between mb-6 pb-4 border-b border-white/5">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-lg bg-indigo-500/15 border border-indigo-400/40 flex items-center justify-center animate-pulse">
              <Brain className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <span className="text-[9px] font-mono font-bold tracking-[0.25em] text-indigo-300 uppercase">
              {isNormalMode ? "AI HABIT ANALYSIS PORTAL" : "BEHAVIORAL CALIBRATION TERMINAL"}
            </span>
          </div>
          <h2 className="text-md font-extrabold text-white uppercase tracking-tight">
            {isNormalMode ? "Custom Recommendations Dossier Generator" : "COGNITIVE UPGRADE DOCUMENT CALCULATOR"}
          </h2>
          <p className="text-[10.5px] text-slate-400 max-w-2xl font-sans leading-relaxed">
            {isNormalMode
              ? "Synthesize a highly individual markdown text file summarizing visual shifts, tactical software tips, and ADHD comfort upgrades specifically tailored to how you have used this planning board."
              : "Lattice strategic AI records dynamic telemetry in real-time. Execute dossier compilation to synthesize high-fidelity structural UI revisions, habit calibration limits, and system custom tuning guidelines."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Telemetry Overview & Preset Toggles */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Active telemetry logs data snapshot */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-3">
            <span className="text-[8.5px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
              1. Captured Human Behavior Streams
            </span>

            <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-mono">
              <div className="p-2 rounded bg-black/40 border border-white/5">
                <span className="block text-slate-500 text-[8px] uppercase tracking-wider">Total Actions</span>
                <span className="text-white font-bold text-xs">{totalEvents} logs</span>
              </div>
              <div className="p-2 rounded bg-black/40 border border-white/5">
                <span className="block text-slate-500 text-[8px] uppercase tracking-wider">Undos/Rollbacks</span>
                <span className="text-amber-400 font-bold text-xs">{undoCount} runs</span>
              </div>
              <div className="p-2 rounded bg-black/40 border border-white/5">
                <span className="block text-slate-500 text-[8px] uppercase tracking-wider">Persistence Saves</span>
                <span className="text-indigo-300 font-bold text-xs">{layoutSaves} times</span>
              </div>
              <div className="p-2 rounded bg-black/40 border border-white/5">
                <span className="block text-slate-500 text-[8px] uppercase tracking-wider">Modules Added</span>
                <span className="text-emerald-400 font-bold text-xs">{nodesCreated} nodes</span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-black/60 border border-white/5 max-h-32 overflow-y-auto space-y-1 font-mono text-[8px] text-slate-400 scrollbar-thin">
              <div className="text-slate-500 font-black tracking-tight border-b border-white/5 mb-1 text-[7.5px] uppercase">
                INTEGRITY INSPECTOR FEEDBACK:
              </div>
              {telemetryLogs.slice(-4).map((log, index) => (
                <div key={index} className="truncate flex items-center gap-1.5 text-slate-350">
                  <span className="text-indigo-400 shrink-0">â– </span>
                  <span>{log}</span>
                </div>
              ))}
              {telemetryLogs.length === 0 && (
                <div className="text-slate-600 italic">No behavioral traces recorded yet. Complete some actions to populate logs.</div>
              )}
            </div>
          </div>

          {/* Guide Preset selection */}
          <div className="space-y-2">
            <span className="text-[8.5px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
              2. select Focus Objective
            </span>

            <div className="space-y-1.5 font-mono">
              {presets.map(item => (
                <div
                  key={item.id}
                  onClick={() => setFocusedPreset(item.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all text-left flex flex-col justify-between ${
                    focusedPreset === item.id
                      ? "bg-indigo-500/10 border-indigo-400 text-white shadow-[0_0_12px_rgba(129,140,248,0.15)]"
                      : "bg-[#0A0D14] border-white/5 text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <span className="text-[10px] uppercase font-extrabold tracking-wider">{item.name}</span>
                  <p className="text-[9px] text-slate-400 font-sans tracking-tight leading-normal mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action trigger to start synthesis */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-900 disabled:text-slate-600 border border-indigo-400/40 text-white flex items-center justify-center gap-2 font-mono text-[10px] font-bold uppercase cursor-pointer tracking-widest transition-all shadow-[0_4px_20px_rgba(99,102,241,0.2)] disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-300" />
                <span>SYNTHESIZING SYSTEM DOSSIER...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white animate-pulse" />
                <span>COMPILE ANALYSIS TEXT DOC</span>
              </>
            )}
          </button>

          {/* Micro upgrade instant triggers */}
          <div className="p-3 border border-white/5 rounded-xl bg-[#090D15] space-y-2">
            <div className="flex items-center gap-1.5 text-indigo-300 font-bold uppercase text-[8px] font-mono tracking-wider">
              <Zap className="w-3 h-3 text-indigo-400" />
              <span>Instantly Simulate Observed Recommendations</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <button
                onClick={() => handleApplyPresetAction("fps")}
                className="py-1 px-2 text-[8px] font-mono font-bold text-slate-300 rounded hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer uppercase truncate"
              >
                Simulate 240Hz Speed Up
              </button>
              <button
                onClick={() => handleApplyPresetAction("theme")}
                className="py-1 px-2 text-[8px] font-mono font-bold text-slate-300 rounded hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer uppercase truncate"
              >
                Apply Quiet Emerald Calm
              </button>
            </div>
          </div>

        </div>

        {/* Right column: Formatted Markdown text doc view */}
        <div className="lg:col-span-7 flex flex-col min-h-[400px]">
          
          <div className="flex-1 rounded-2xl border border-white/10 bg-slate-950 flex flex-col h-full overflow-hidden">
            
            {/* Dossier top control utility rail */}
            <div className="bg-[#090D15] p-3 border-b border-white/15 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span className="text-[9px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                  {dossier ? "DOSSIER RENDER BUFFER" : "WAITING FOR BEHAVIOR ANALYZER"}
                </span>
              </div>

              {dossier && (
                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => {
                      setIsEditing(!isEditing);
                      pushTelemetry(`DOSSIER EDIT: ${!isEditing ? "Entered inline custom recommendation text editor." : "Exited inline text editor."}`);
                    }}
                    className={`p-1 px-2.5 text-[8px] font-mono rounded font-bold uppercase transition-colors flex items-center gap-1 cursor-pointer border ${
                      isEditing 
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30" 
                        : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white"
                    }`}
                    title="Toggle direct text editing on generated upgrades"
                  >
                    <Pencil className="w-2.5 h-2.5" />
                    <span>{isEditing ? "View Doc" : "Edit Doc"}</span>
                  </button>

                  <button
                    onClick={handleCopy}
                    className="p-1 px-2 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 text-[8px] font-mono rounded font-bold uppercase transition-colors flex items-center gap-1 cursor-pointer border border-white/10"
                    title="Copy Text to Clipboard"
                  >
                    {copied ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>

                  <button
                    onClick={handleDownload}
                    className="p-1 px-2.5 bg-indigo-500/10 text-indigo-300 hover:text-white hover:bg-indigo-500 text-[8px] font-mono rounded font-medium uppercase transition-colors flex items-center gap-1 cursor-pointer border border-indigo-500/30"
                    title="Download Dossier as Markdown Text Document"
                  >
                    <Download className="w-2.5 h-2.5" />
                    <span>Download TEXT DOC (.MD)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Dossier Body render state */}
            <div className="flex-1 p-5 overflow-y-auto max-h-[380px] bg-slate-900/10 font-sans text-slate-300 text-xs tracking-tight select-text scrollbar-thin">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="generation-loading-stage"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col justify-center items-center text-center space-y-4 py-12"
                  >
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full border border-dashed border-indigo-400 animate-spin" style={{ animationDuration: '3s' }} />
                      <Brain className="w-5 h-5 text-indigo-400 absolute top-2.5 left-2.5 animate-pulse" />
                    </div>

                    <div className="space-y-1 max-w-sm">
                      <span className="text-[10px] font-mono font-bold uppercase text-indigo-400 tracking-wider">Compiling behavior analytics</span>
                      <p className="text-[9.5px] text-slate-500">
                        Querying neural networks with telemetry buffers... Generatively styling custom layout, workspace tactics, and optic color blueprints...
                      </p>
                    </div>
                  </motion.div>
                ) : dossier ? (
                  <motion.div
                    key="generation-ready-stage"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 leading-relaxed font-sans text-slate-200"
                  >
                    {/* Rendered Markdown visualizer cards */}
                    <div className="p-4 bg-indigo-950/10 border border-indigo-500/20 rounded-xl space-y-2">
                      <div className="flex items-center gap-1.5 text-indigo-300 font-mono text-[10px] font-black uppercase">
                        <Award className="w-3.5 h-3.5" />
                        <span>Behavioral Dossier Generated</span>
                      </div>
                      <p className="text-[10.5px] italic text-slate-400">
                        This text dossier highlights unique adjustments discovered in your interaction metrics. Click "Download TEXT DOC (.MD)" to export it as a file.
                      </p>
                    </div>

                    {/* Pre-formatted code look or interactive markdown text editor */}
                    {isEditing ? (
                      <div className="space-y-1.5 font-mono">
                        <div className="flex items-center justify-between text-[7px] text-amber-500 font-bold uppercase tracking-wider px-1">
                          <span>Inline Markdown Editor Workspace</span>
                          <span>Changes auto-committed instantly</span>
                        </div>
                        <textarea
                          value={editedDossier}
                          onChange={(e) => {
                            setEditedDossier(e.target.value);
                          }}
                          className="w-full h-80 text-[10.5px] font-mono leading-relaxed bg-[#06080E] p-4 rounded-xl border border-amber-500/40 text-slate-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/20 overflow-y-auto resize-none select-text"
                          placeholder="Type adjustments directly to customize your text recommendations dossier..."
                        />
                      </div>
                    ) : (
                      <pre className="text-[10.5px] font-mono leading-relaxed bg-[#06080E] p-4 rounded-xl border border-white/5 overflow-x-auto whitespace-pre-wrap text-slate-300 select-text">
                        {editedDossier || dossier}
                      </pre>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="generation-stale-stage"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col justify-center items-center text-center space-y-3 py-16 text-slate-500"
                  >
                    <BookOpen className="w-8 h-8 text-slate-600 animate-bounce" />
                    <div className="space-y-1 max-w-xs">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">No upgrades generated yet</span>
                      <p className="text-[9.5px] text-slate-500 leading-normal">
                        Select a prompt preset on the left and click "COMPILE ANALYSIS TEXT DOC" to build upgrades.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

