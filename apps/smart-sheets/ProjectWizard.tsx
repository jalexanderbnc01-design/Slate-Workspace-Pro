import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, ChevronRight, CheckCircle2, LayoutDashboard, Compass, Star, Settings } from 'lucide-react';
import { TEMPLATES, ProjectTemplate } from './templates';
import { SheetType } from './types';

interface ProjectWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadTemplate: (template: ProjectTemplate, isSimpleModeSelected: boolean) => void;
  isNormalLanguageDefault: boolean;
}

export default function ProjectWizard({ isOpen, onClose, onLoadTemplate, isNormalLanguageDefault }: ProjectWizardProps) {
  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("startup-roadmap");
  const [isSimpleMode, setIsSimpleMode] = useState(isNormalLanguageDefault);

  const categories = ["All", "Business", "Academic", "Finance", "Engineering", "Personal"];

  const filteredTemplates = selectedCategory === "All"
    ? TEMPLATES
    : TEMPLATES.filter(t => t.category === selectedCategory);

  const activeTemplate = TEMPLATES.find(t => t.id === selectedTemplateId) || TEMPLATES[0];

  const handleFinish = () => {
    onLoadTemplate(activeTemplate, isSimpleMode);
    onClose();
    setStep(1); // Reset
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-2xl flex items-center justify-center z-50 p-4 select-none">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="max-w-2xl w-full bg-[#090D15] border border-white/15 rounded-2xl overflow-hidden shadow-[0_35px_60px_-15px_rgba(0,0,0,0.85)] flex flex-col h-[540px] font-mono text-slate-200"
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center animate-pulse">
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-white">COSMIC SETUP ASSISTANT</span>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1 rounded hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Steps Indicators */}
        <div className="flex border-b border-white/5 bg-slate-950/40 text-[9px] uppercase font-bold text-center">
          <div className={`flex-1 py-1.5 border-r border-white/5 transition-colors ${step === 1 ? 'text-indigo-400 bg-white/[0.02]' : 'text-slate-500'}`}>
            1. Select Template Plan
          </div>
          <div className={`flex-1 py-1.5 border-r border-white/5 transition-colors ${step === 2 ? 'text-indigo-400 bg-white/[0.02]' : 'text-slate-500'}`}>
            2. Language & Terminology
          </div>
          <div className={`flex-1 py-1.5 transition-colors ${step === 3 ? 'text-indigo-400 bg-white/[0.02]' : 'text-slate-500'}`}>
            3. Finalize Framework
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
          
          {step === 1 && (
            <div className="space-y-4 flex-1 flex flex-col">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Pick your launch project blueprint</h3>
                <p className="text-[10px] text-slate-400 font-sans">
                  Each template initializes pre-configured rows, custom dependency loops, and AI strategic context metrics.
                </p>
              </div>

              {/* Categories */}
              <div className="flex flex-wrap gap-1.5 border-b border-white/5 pb-2.5">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[8.5px] uppercase font-bold transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-indigo-500 text-white shadow-[0_0_8px_rgba(129,140,248,0.45)]"
                        : "bg-white/5 border border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Grid lists */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 overflow-y-auto max-h-[220px] pr-1 scrollbar-thin">
                {filteredTemplates.map(template => {
                  const isSelected = selectedTemplateId === template.id;
                  return (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplateId(template.id)}
                      className={`p-3 rounded-xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "bg-indigo-500/10 border-indigo-400 text-white shadow-[0_0_12px_rgba(129,140,248,0.15)]"
                          : "bg-white/[0.01] border-white/5 text-slate-350 hover:bg-white/5"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold uppercase truncate">{template.name}</span>
                          <span className="text-[7.5px] bg-white/5 border border-white/10 px-1 rounded text-slate-400 font-bold uppercase tracking-tight">
                            {template.category}
                          </span>
                        </div>
                        <p className="text-[9.5px] leading-normal text-slate-400 font-sans tracking-tight">
                          {template.description}
                        </p>
                      </div>

                      <div className="text-[7.5px] text-indigo-300 font-bold uppercase mt-2.5 flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 animate-pulse text-indigo-400" />
                        <span>{template.sheetsData[0].rows.length} pre-mapped nodes</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 flex-1">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Configure Language & Vibe translation</h3>
                <p className="text-[10px] text-slate-400 font-sans">
                  Choose if you want deep, aggressive cybersecurity terminology, or simple plain English terminology. You can toggle this anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                
                {/* Simplified Mode */}
                <div 
                  onClick={() => setIsSimpleMode(true)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all text-left flex flex-col justify-between h-40 ${
                    isSimpleMode 
                      ? "bg-emerald-500/15 border-emerald-400 text-white" 
                      : "bg-white/[0.01] border-white/5 text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Plain English Mode</span>
                    </span>
                    <p className="text-[10px] leading-relaxed font-sans text-slate-300">
                      Normal friendly language. Displays cards with headings like "Finished, Needs Attention, Prerequisites" and easy instructions.
                    </p>
                  </div>
                  <span className="text-[8px] font-mono text-slate-500 uppercase font-bold">Ideal for: Quick Planning</span>
                </div>

                {/* Expert Mode */}
                <div 
                  onClick={() => setIsSimpleMode(false)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all text-left flex flex-col justify-between h-40 ${
                    !isSimpleMode 
                      ? "bg-indigo-500/15 border-indigo-400 text-white" 
                      : "bg-white/[0.01] border-white/5 text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1 animate-pulse">
                      <Settings className="w-3.5 h-3.5 animate-spin-slow" />
                      <span>Deep Cybersecurity Mode</span>
                    </span>
                    <p className="text-[10px] leading-relaxed font-sans text-slate-300">
                      Full intensity sci-fi terminals. Blinks with commands, deep matrix entropy logs, "Stasis levels", and high cyberpunk diagnostics.
                    </p>
                  </div>
                  <span className="text-[8px] font-mono text-slate-500 uppercase font-bold">Ideal for: Command Users</span>
                </div>

              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 flex-1 flex flex-col justify-center items-center text-center py-6">
              <div className="w-12 h-12 bg-indigo-500/15 border border-indigo-400 rounded-full flex items-center justify-center animate-bounce mb-3">
                <Sparkles className="w-6 h-6 text-indigo-400" />
              </div>
              
              <div className="max-w-md space-y-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Lattice structures validation success!</h3>
                <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                  Initializing project framework <strong className="text-white">"{activeTemplate.name}"</strong> with <strong className="text-white">{isSimpleMode ? "Plain English" : "Cyber Terminology"}</strong> enabled.
                </p>
                <div className="p-3.5 rounded-xl bg-black/50 border border-white/5 text-left text-[9px] text-slate-400 leading-relaxed">
                  ðŸš€ <strong className="text-indigo-300 font-bold uppercase tracking-wider">Dynamic systems:</strong> All automation models, confidence triggers, and interactive solar diagrams will auto-populate and adapt to your goal.
                </div>
              </div>
            </div>
          )}

          {/* Footer buttons */}
          <div className="border-t border-white/10 pt-4 mt-6 flex justify-between shrink-0">
            {step > 1 ? (
              <button
                onClick={() => setStep(prev => prev - 1)}
                className="py-1.5 px-4 rounded bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 text-[9px] font-bold uppercase cursor-pointer"
              >
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                onClick={() => setStep(prev => prev + 1)}
                className="py-1.5 px-4 rounded bg-indigo-500 hover:bg-indigo-600 text-white text-[9px] font-bold uppercase flex items-center gap-1 cursor-pointer shadow-[0_0_10px_rgba(129,140,248,0.35)]"
              >
                <span>Continue</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="py-1.5 px-5 rounded bg-emerald-500 hover:bg-emerald-600 text-[#090D15] text-[9px] font-black uppercase shadow-[0_0_12px_rgba(16,185,129,0.35)] cursor-pointer"
              >
                Launch Framework
              </button>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
}

