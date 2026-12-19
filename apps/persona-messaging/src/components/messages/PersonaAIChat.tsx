import React from 'react';
import { Sparkles, Terminal, Code2, FileText, Cpu } from 'lucide-react';

interface PersonaAIChatProps {
  onSelectPrompt: (promptText: string) => void;
}

export const PersonaAIChat: React.FC<PersonaAIChatProps> = ({ onSelectPrompt }) => {
  const quickPrompts = [
    { label: 'Summarize Thread', icon: FileText, prompt: 'Summarize the recent conversations and key action items from my messages.' },
    { label: 'Analyze Signal Data', icon: Cpu, prompt: 'Analyze top community signals and generate an executive summary.' },
    { label: 'Draft Code Snippet', icon: Code2, prompt: 'Write a React TypeScript hook for real-time WebSocket state synchronization.' },
    { label: 'Synthesize Research', icon: Terminal, prompt: 'Synthesize recent market signals and highlight technical risks.' }
  ];

  return (
    <div className="p-4 bg-[#091118] border-b border-[#1f2c38] space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#a8f22a]" />
        <span className="font-extrabold text-xs text-[#f5f7fb] tracking-wider uppercase">
          PERSONA AI Copilot Assistance
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {quickPrompts.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectPrompt(item.prompt)}
              className="p-2.5 rounded-xl bg-[#101a24] border border-[#1e2d3c] hover:border-[#a8f22a]/50 hover:bg-[#152330] text-left transition group flex items-start gap-2"
            >
              <Icon className="w-4 h-4 text-[#a8f22a] shrink-0 mt-0.5 group-hover:scale-110 transition" />
              <div>
                <span className="block font-bold text-xs text-[#f5f7fb] group-hover:text-[#a8f22a] transition">
                  {item.label}
                </span>
                <span className="text-[10px] text-[#687b8c] line-clamp-1">{item.prompt}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
