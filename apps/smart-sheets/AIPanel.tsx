import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Send, 
  Bot, 
  Zap, 
  Sparkles, 
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Brain,
  MessageSquare
} from 'lucide-react';
import { SmartSheet, PlanningMode } from './types';

interface AIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  sheet: SmartSheet;
  mode: PlanningMode;
  externalAsk?: string | null;
  onClearExternalAsk?: () => void;
  aiModel?: string;
}

export default function AIPanel({ 
  isOpen, 
  onClose, 
  sheet, 
  mode, 
  externalAsk, 
  onClearExternalAsk,
  aiModel = "gemini-3.5-flash"
}: AIPanelProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: `Lattice link established for ${sheet.name}. Analysis ready.` }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (externalAsk) {
      const sendExternal = async () => {
        const userMsg = { role: 'user', content: externalAsk };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
          const response = await fetch("/api/gemini/command", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              command: externalAsk, 
              context: { data: sheet.rows, mode },
              model: aiModel
            })
          });
          const data = await response.json();
          
          const assistantMsg = { 
            role: 'assistant', 
            content: data.suggestions?.join("\n") || "Lattice analysis complete. Identified optimization variables.",
            actions: data.newActions || []
          };
          setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
          setMessages(prev => [...prev, { role: 'assistant', content: "FATAL: Connection to Neural Sink lost." }]);
        } finally {
          setIsLoading(false);
          onClearExternalAsk?.();
        }
      };
      sendExternal();
    }
  }, [externalAsk, aiModel]);

  const handleCommand = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          command: input, 
          context: { data: sheet.rows.slice(0, 5), mode },
          model: aiModel
        })
      });
      const data = await response.json();
      
      const assistantMsg = { 
        role: 'assistant', 
        content: data.suggestions?.join("\n") || "Sync complete. Parameters adjusted to optimal levels.",
        actions: data.newActions || []
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "FATAL: Connection to Neural Sink lost." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="absolute bottom-10 right-10 w-[320px] bg-black/75 backdrop-blur-2xl border border-white/10 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.8)] rounded-xl overflow-hidden flex flex-col z-50 glass-panel"
        >
          {/* Header */}
          <div className="p-3 bg-white/5 border-b border-white/10 flex justify-between items-center px-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white">AI STRATEGIC CORE</span>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[300px] min-h-[150px] font-mono">
            {messages.map((ms, i) => (
              <div key={i} className={`flex flex-col ${ms.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-3 rounded-lg text-[11px] leading-relaxed tracking-tight ${
                  ms.role === 'user' 
                    ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 max-w-[85%]' 
                    : 'bg-white/5 text-slate-200 border border-white/5 max-w-[95%] italic'
                }`}>
                  {ms.role === 'assistant' && <span className="text-indigo-300 font-bold mr-1">ANALYSIS:</span>}
                  {ms.content}
                </div>
                {ms.actions && ms.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ms.actions.map((act: string, j: number) => (
                      <button key={j} className="text-[8px] font-bold uppercase tracking-widest px-2 py-1 bg-white/5 border border-white/10 text-indigo-300 hover:bg-white/10 rounded transition-colors">
                        {act}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3 opacity-50 px-2 py-1 font-sans">
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                </div>
                <span className="text-[8px] font-mono tracking-[0.2em] uppercase text-indigo-400">Syncing...</span>
              </div>
            )}
          </div>

          {/* Quick Stats Overlay */}
          <div className="px-4 py-2 border-t border-white/5 bg-white/[0.02] flex justify-between items-center shrink-0">
            <div className="flex flex-col">
              <span className="text-[8px] uppercase text-slate-400 tracking-wider font-bold">Lattice Entropy</span>
              <span className="text-[10px] text-emerald-400 font-mono">0.04 - Nominal</span>
            </div>
            <div className="text-right">
              <span className="text-[8px] uppercase text-slate-400 tracking-wider font-bold">Risk Profile</span>
              <span className="text-[10px] text-indigo-300 font-mono">STABLE</span>
            </div>
          </div>

          {/* Input area */}
          <div className="p-4 border-t border-white/10 bg-black/30">
            <div className="relative flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-sm shrink-0">{'>'}</span>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCommand()}
                placeholder="COMMAND OS..."
                className="w-full bg-transparent border-none py-1 text-xs font-mono focus:outline-none text-slate-100 placeholder:text-slate-600 uppercase tracking-tighter"
              />
              <button 
                onClick={handleCommand}
                disabled={!input.trim() || isLoading}
                className="p-1 hover:text-indigo-300 transition-colors disabled:opacity-0 text-indigo-400"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
