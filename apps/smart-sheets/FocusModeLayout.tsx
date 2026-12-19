import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, CheckCircle2, Circle, AlertTriangle, Disc, Sparkles, Heart } from 'lucide-react';
import { SmartSheet, SmartRow } from './types';

interface FocusModeLayoutProps {
  sheet: SmartSheet;
  onUpdateRow: (rowId: string, newData: any) => void;
  isNormalMode: boolean;
}

export default function FocusModeLayout({ sheet, onUpdateRow, isNormalMode }: FocusModeLayoutProps) {
  const activeTasks = sheet.rows.filter(r => r.data.status !== "Complete" && r.data.progress !== 100);
  const completedTasks = sheet.rows.filter(r => r.data.status === "Complete" || r.data.progress === 100);
  
  // Select first non-completed task as focused, or default to first task
  const [focusedTaskId, setFocusedTaskId] = useState<string>(activeTasks[0]?.id || sheet.rows[0]?.id || "");

  // Pomodoro states
  const [secondsLeft, setSecondsLeft] = useState(1500); // 25 mins
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  // Guided diaphragmatic breathing animation state: 'inhale' | 'hold' | 'exhale' | 'holdEmpty'
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Hold'>('Inhale');
  const [breathSecs, setBreathSecs] = useState(4);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const focusedTask = sheet.rows.find(r => r.id === focusedTaskId) || sheet.rows[0];

  // Sync focused task if selection list updates
  useEffect(() => {
    if (!focusedTaskId && activeTasks.length > 0) {
      setFocusedTaskId(activeTasks[0].id);
    }
  }, [focusedTasksCount()]);

  function focusedTasksCount() {
    return activeTasks.length;
  }

  // Handle countdown
  useEffect(() => {
    if (isActive && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      // Toggle break/focus
      if (isBreak) {
        setSecondsLeft(1500); // Next Focus
        setIsBreak(false);
      } else {
        setSecondsLeft(300); // Short break (5 mins)
        setIsBreak(true);
      }
      setIsActive(false);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, secondsLeft, isBreak]);

  // Handle Guided Breath pacing (4s Inhale, 4s Hold, 4s Exhale, 4s Hold)
  useEffect(() => {
    const breathTimer = setInterval(() => {
      setBreathSecs(prev => {
        if (prev <= 1) {
          // Progress phase
          setBreathPhase(curr => {
            if (curr === 'Inhale') return 'Hold';
            if (curr === 'Hold') return 'Exhale';
            if (curr === 'Exhale') return 'Hold';
            return 'Inhale';
          });
          return 4; // Reset phase clock
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(breathTimer);
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  const handleToggleActive = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSecondsLeft(isBreak ? 300 : 1500);
  };

  const handleToggleMode = (type: "focus" | "break") => {
    setIsActive(false);
    if (type === "focus") {
      setSecondsLeft(1500);
      setIsBreak(false);
    } else {
      setSecondsLeft(300);
      setIsBreak(true);
    }
  };

  const handleFinishTask = () => {
    if (focusedTask) {
      onUpdateRow(focusedTask.id, {
        data: { ...focusedTask.data, status: "Complete", progress: 100 },
        probability: 100
      });
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 flex flex-col items-center bg-transparent text-slate-200">
      
      {/* Title block */}
      <div className="w-full max-w-3xl text-center mb-6 pt-2 shrink-0">
        <div className="flex items-center justify-center gap-1.5 mb-1.5">
          <Heart className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-emerald-300">
            {isNormalMode ? "Mindful Focus Workspace" : "ADHD STRESS LIMIT CONTROLLER"}
          </span>
        </div>
        <h2 className="text-xl font-bold uppercase tracking-tight text-white">
          {isNormalMode ? "One Task Focus" : "SINGULAR PIPELINE TUNNEL"}
        </h2>
        <p className="text-[10.5px] max-w-xl mx-auto text-slate-400 font-sans leading-normal mt-1">
          {isNormalMode
            ? "Calm your mind. Minimize workspace distractions by selector focus. Complete tasks one-by-one with guided diaphragmatic breathing."
            : "Telemetry loops isolated. Visual latency throttled to single active variable thread to support high efficiency focus execution."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl flex-1">
        
        {/* Left Side: Focused Task Detail Card */}
        <div className="p-5 rounded-2xl border border-white/10 bg-slate-950/70 shadow-2xl flex flex-col justify-between">
          <div className="space-y-4">
            
            {/* Left Top: Selector */}
            <div className="space-y-1">
              <label className="block text-[8px] font-mono text-slate-500 uppercase font-black">
                {isNormalMode ? "Select Current Goal" : "ACTIVE TARGET THREAD"}
              </label>
              <select
                value={focusedTaskId}
                onChange={(e) => setFocusedTaskId(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg p-2 text-[11px] text-white font-bold uppercase cursor-pointer py-1.5 outline-none focus:border-indigo-400"
              >
                {activeTasks.length === 0 ? (
                  <option value="" className="text-slate-500">No active tasks remaining</option>
                ) : (
                  activeTasks.map(task => (
                    <option key={task.id} value={task.id} className="bg-black text-slate-200 font-bold uppercase">
                      {task.data[sheet.columns[0]?.key || 'task'] || "Untitled Step"}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Middle: Active Task Detail Display */}
            <AnimatePresence mode="wait">
              {focusedTask ? (
                <motion.div 
                  key={focusedTask.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-3 pt-2"
                >
                  <div className="flex gap-1.5 items-center">
                    <span className={`px-2 py-0.5 rounded text-[7.5px] font-bold uppercase font-mono tracking-tight ${
                      focusedTask.data.priority === 'High' ? 'bg-rose-500/10 text-rose-400' :
                      focusedTask.data.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {focusedTask.data.priority || "Medium"} Importance
                    </span>
                    <span className="text-[7.5px] bg-[#0E1015] text-slate-500 font-mono px-1 rounded">
                      ID: {focusedTask.id.slice(0, 5)}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white uppercase tracking-tight leading-snug">
                    {focusedTask.data[sheet.columns[0]?.key || 'task']}
                  </h3>

                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                    <span className="text-[8px] font-mono text-indigo-400 uppercase font-bold tracking-widest block">
                      {isNormalMode ? "Friendly AI Advice:" : "LATTICE STRATEGIC ANALYSIS:"}
                    </span>
                    <p className="text-[10.5px] leading-relaxed text-indigo-100 font-sans italic">
                      {focusedTask.aiNote || (isNormalMode 
                        ? "Take dynamic tasks slowly. Map small checkpoints and check off sub-parts to secure continuous momentum."
                        : "Focus energy on critical path checkpoints. Eliminate parent dependency blocks first.")}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div className="py-8 border-2 border-dashed border-white/5 rounded-xl text-center text-slate-500 text-[10.5px] font-sans">
                  ðŸŒŸ All work variables accomplished! Have a refreshing short break.
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Button to complete the active task */}
          {focusedTask && (
            <button
              onClick={handleFinishTask}
              className="mt-6 w-full py-3 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center gap-2 font-mono text-[9.5px] font-bold uppercase cursor-pointer tracking-wider transition-all shadow-[0_0_15px_rgba(129,140,248,0.35)]"
            >
              <CheckCircle2 className="w-4 h-4 animate-bounce" />
              <span>{isNormalMode ? "Finish Focus Task" : "RESOLVE VARIABLE TASK"}</span>
            </button>
          )}
        </div>

        {/* Right Side: Pomodoro Timer & Breathing Synthesizer */}
        <div className="p-5 rounded-2xl border border-white/10 bg-slate-950/70 shadow-2xl flex flex-col justify-between items-center text-center">
          
          {/* Pomodoro Top controls */}
          <div className="w-full flex justify-center gap-2 mb-2 font-mono text-[8.5px]">
            <button
              onClick={() => handleToggleMode("focus")}
              className={`px-2.5 py-1 rounded-md uppercase font-bold tracking-wider transition-colors ${
                !isBreak 
                  ? "bg-indigo-500/15 border border-indigo-400/40 text-indigo-300"
                  : "bg-white/5 border border-white/5 text-slate-500 hover:text-white"
              }`}
            >
              Work Focus (25m)
            </button>
            <button
              onClick={() => handleToggleMode("break")}
              className={`px-2.5 py-1 rounded-md uppercase font-bold tracking-wider transition-colors ${
                isBreak 
                  ? "bg-emerald-500/15 border border-emerald-400/40 text-emerald-300"
                  : "bg-white/5 border border-white/5 text-slate-500 hover:text-white"
              }`}
            >
              Breath Break (5m)
            </button>
          </div>

          {/* Pomodoro display clock */}
          <div className="my-3 relative flex flex-col items-center justify-center">
            
            {/* Ambient slow rotating pulse border */}
            <div className={`absolute w-36 h-36 rounded-full border border-dashed animate-spin-slow ${isBreak ? 'border-emerald-500/40' : 'border-indigo-500/40'}`} style={{ animationDuration: '40s' }} />
            
            <div className={`w-32 h-32 rounded-full border border-white/10 bg-slate-900/40 flex flex-col items-center justify-center shadow-inner z-10 ${isActive ? 'ring-2 ring-indigo-500/20' : ''}`}>
              <span className={`text-2xl font-bold font-mono tracking-tight ${isBreak ? 'text-emerald-300' : 'text-indigo-300'}`}>
                {formatTime(secondsLeft)}
              </span>
              <span className="text-[7.5px] scale-90 text-slate-500 uppercase font-mono font-bold tracking-widest mt-1">
                {isBreak ? "Break state" : "Focus state"}
              </span>
            </div>
          </div>

          {/* Clock controls buttons */}
          <div className="flex gap-2.5 mb-5 font-mono">
            <button
              onClick={handleToggleActive}
              className={`py-1.5 px-4 rounded-lg flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider cursor-pointer border transition-all ${
                isActive 
                  ? "bg-rose-500/10 hover:bg-rose-600 border-rose-500/30 text-rose-300 hover:text-white" 
                  : isBreak 
                    ? "bg-emerald-500/10 hover:bg-emerald-500 border-emerald-500/30 text-emerald-300 hover:text-black"
                    : "bg-indigo-500/10 hover:bg-indigo-500 border-indigo-500/30 text-indigo-300 hover:text-white"
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Working</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Start focused clock</span>
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 cursor-pointer"
              title="Reset Pomodoro Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Ambient Metronome Guidance loops */}
          <div className="w-full bg-white/[0.01] border border-white/5 rounded-xl p-3 flex flex-col items-center gap-2">
            <span className="text-[7.5px] font-mono text-slate-500 uppercase font-black tracking-widest">
              Guided Stress-Reducing Breath Ring
            </span>

            {/* Breathing dynamic animation circle */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              
              {/* Dynamic expanding breathing halo */}
              <motion.div 
                className={`absolute rounded-full pointer-events-none ${isBreak ? 'bg-emerald-500/10' : 'bg-indigo-400/10'}`}
                animate={{ 
                  scale: breathPhase === 'Inhale' ? 1.4 : breathPhase === 'Hold' ? 1.4 : 0.8 
                }}
                transition={{ duration: 4, ease: "easeInOut" }}
                style={{ width: '48px', height: '48px' }}
              />

              <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-slate-900 border border-white/10 font-bold font-mono text-[10px] ${
                breathPhase === 'Inhale' ? 'text-indigo-400 border-indigo-500/40' :
                breathPhase === 'Hold' ? 'text-amber-400 border-amber-500/40' :
                'text-emerald-400 border-emerald-500/40'
              }`}>
                {breathSecs}s
              </div>
            </div>

            <span className="text-[10px] font-bold text-slate-300 uppercase leading-none font-mono">
              {breathPhase === 'Inhale' && "Inhale deeply..."}
              {breathPhase === 'Hold' && "Hold breath comfortably..."}
              {breathPhase === 'Exhale' && "Exhale slowly..."}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}

