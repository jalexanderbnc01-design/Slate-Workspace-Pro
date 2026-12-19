import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  User, 
  RotateCcw,
  Terminal,
  Copy,
  Check
} from 'lucide-react';
import { Employee, RequestTicket } from '../types';

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  employees: Employee[];
  tickets: RequestTicket[];
}

interface Message {
  id: string;
  sender: 'user' | 'core';
  text: string;
  timestamp: string;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  employees,
  tickets,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'core',
      text: "CORE HR Intelligence Node online. Telemetry synchronized with 128 personnel profiles. Ask me anything regarding talent capacity, skills, certification expirations, onboarding workflows, or compensation benchmarks.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSend(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSend = async (promptToSend?: string) => {
    const text = promptToSend || inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!promptToSend) setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text.trim(),
          context: {
            employeeCount: employees.length,
            ticketCount: tickets.length,
            sampleEmployees: employees.map(e => ({
              name: e.fullName,
              role: e.role,
              dept: e.department,
              skills: e.skills.map(s => `${s.name} ${s.proficiency}%`),
              certs: e.certifications.map(c => `${c.name} (Exp: ${c.expiryDate}, Status: ${c.status})`),
              status: e.status,
            })),
          },
        }),
      });

      const data = await response.json();
      const botMsg: Message = {
        id: `msg-bot-${Date.now()}`,
        sender: 'core',
        text: data.answer || "Processing complete.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: `msg-err-${Date.now()}`,
        sender: 'core',
        text: "Error executing command against neural HR model. Fallback synthesis activated.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const samplePrompts = [
    "Find employees whose certifications expire this month.",
    "Who would be best for a Revit-heavy healthcare project?",
    "Create an onboarding plan for a new Architectural Designer.",
    "Draft an offer letter for Lead Architectural Designer ($145,000).",
    "Summarize pending HR tickets requiring urgent signoff.",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 overflow-hidden">
      <div className="relative w-full max-w-3xl bg-[#0F1115] border border-zinc-800 rounded shadow-2xl flex flex-col h-[85vh] max-h-[750px]">
        
        {/* Top Header Bar */}
        <div className="p-4 bg-[#0A0B0E] border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Terminal className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  CORE HR INTELLIGENCE NODE
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono bg-zinc-900 text-emerald-400 border border-zinc-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  CONNECTED
                </span>
              </div>
              <div className="text-[10px] font-mono text-zinc-500">
                Natural Language Workforce Copilot & Autonomous Operations
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setMessages([{
                id: 'm-1',
                sender: 'core',
                text: "CORE HR Intelligence Node online. How can I assist your organizational operations today?",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              }])}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
              title="Reset Terminal"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 font-mono text-xs">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'core' && (
                <div className="w-6 h-6 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[80%] rounded p-3.5 space-y-2 relative group ${
                  m.sender === 'user'
                    ? 'bg-zinc-900 text-zinc-200 border border-zinc-700'
                    : 'bg-[#0A0B0E] text-zinc-300 border border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-zinc-500 border-b border-zinc-800/80 pb-1 mb-1 font-mono">
                  <span>{m.sender === 'user' ? 'OPERATOR' : 'CORE // SYNTHESIS'}</span>
                  <span>{m.timestamp}</span>
                </div>

                <div className="whitespace-pre-wrap leading-relaxed font-sans text-xs">
                  {m.text}
                </div>

                {m.sender === 'core' && (
                  <button
                    onClick={() => copyToClipboard(m.text, m.id)}
                    className="absolute right-2 bottom-2 p-1 text-zinc-500 hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-900 rounded"
                    title="Copy Answer"
                  >
                    {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>

              {m.sender === 'user' && (
                <div className="w-6 h-6 rounded bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3 h-3 text-zinc-400" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-2.5">
              <div className="w-6 h-6 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                <Sparkles className="w-3 h-3 text-emerald-400 animate-spin" />
              </div>
              <div className="bg-[#0A0B0E] border border-zinc-800 rounded p-3 text-zinc-500 flex items-center gap-2 font-mono text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>Synthesizing HR telemetry and generating response...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Suggestions Bar */}
        <div className="p-3 bg-[#0A0B0E] border-t border-zinc-800 space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10px] font-mono">
            <span className="text-zinc-500 font-bold uppercase tracking-widest whitespace-nowrap">PRESETS:</span>
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 whitespace-nowrap transition-colors"
              >
                `{p}`
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask CORE (e.g. Find certifications expiring soon, create onboarding checklist)..."
              className="flex-1 bg-[#0F1115] border border-zinc-800 rounded px-3.5 py-2 text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 font-mono focus:outline-none focus:border-zinc-700"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-black font-mono font-bold text-xs rounded flex items-center gap-1.5 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
