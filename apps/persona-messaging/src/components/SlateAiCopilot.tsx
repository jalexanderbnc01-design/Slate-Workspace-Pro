import React, { useState } from 'react';
import { Signal, VaultItem } from '../types';
import {
  Sparkles,
  Send,
  Bot,
  User,
  RefreshCw,
  Terminal,
  Cpu,
  Layers,
  CheckCircle2,
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';

interface SlateAiCopilotProps {
  signals: Signal[];
  vaultItems: VaultItem[];
  initialPrompt?: string;
  className?: string;
}

interface ChatMessage {
  id: string;
  sender: 'USER' | 'SLATE_AI';
  text: string;
  timestamp: string;
}

export const SlateAiCopilot: React.FC<SlateAiCopilotProps> = ({
  signals = [],
  vaultItems = [],
  initialPrompt = '',
  className = '',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'SLATE_AI',
      text: 'SLATE AI SESSION INITIALIZED [Gemini 3.6 Flash Kernel]. Ask me to query network signals, synthesize saved vault items, compare CAD workflows, or identify co-creators.',
      timestamp: 'Now',
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const quickPrompts = [
    'What are architects discussing today?',
    'Find every post saved about procedural CAD & terrain.',
    'Compare Civil 3D vs Revit parametric workflows.',
    'Turn my saved architecture posts into research notes.',
    'Show people in my network working with Unreal + BIM.',
  ];

  const handleSend = async (promptToSend?: string) => {
    const queryText = promptToSend || inputPrompt;
    if (!queryText.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'USER',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setLoading(true);

    try {
      const response = await fetch('/api/slate-ai/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: queryText,
          contextSignals: signals.map((s) => ({
            id: s.id,
            title: s.title,
            author: s.metadata.author,
            topic: s.metadata.topic,
            content: s.content,
            tags: s.tags,
            aiSummary: s.aiSummary,
          })),
          vaultItems: vaultItems.map((v) => ({
            title: v.signalTitle,
            folder: v.folder,
            notes: v.notes,
            classification: v.aiClassification,
          })),
        }),
      });

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'SLATE_AI',
        text: data.text || 'No response generated.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'SLATE_AI',
          text: `[ERROR]: Failed to reach Slate AI Kernel server. ${err.message || ''}`,
          timestamp: 'Now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className={`bg-[#0F0F12] border border-[#2A2A2E] p-4 sm:p-6 font-mono flex flex-col h-[650px] rounded-[10px] ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-3 mb-4 font-mono">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[6px]">
            <Sparkles className="w-5 h-5 text-[#00F0FF]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              SLATE AI // NETWORK INTELLIGENCE ASSISTANT
              <span className="text-[10px] px-1.5 py-0.2 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] font-normal rounded-[4px]">
                GEMINI 3.6 FLASH
              </span>
            </h2>
            <p className="text-xs text-[#6A6A72]">Contextual query engine across Signals, Nodes & Vault</p>
          </div>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                id: 'welcome',
                sender: 'SLATE_AI',
                text: 'SLATE AI SESSION RESET. Ready for next query.',
                timestamp: 'Now',
              },
            ])
          }
          className="p-1.5 bg-[#0A0A0B] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#00F0FF] transition rounded-[6px]"
          title="Reset Chat Session"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Query Chips */}
      <div className="mb-4 flex flex-wrap gap-1.5 font-mono text-[11px]">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            className="px-2.5 py-1 bg-[#0A0A0B] border border-[#2A2A2E] text-[#D1D1D1] hover:text-[#00F0FF] hover:border-[#00F0FF] transition text-left rounded-[6px]"
          >
            &gt; {qp}
          </button>
        ))}
      </div>

      {/* Chat Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 font-mono text-xs">
        {messages.map((msg, idx) => {
          const isUser = msg.sender === 'USER';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                isUser ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 flex items-center justify-center shrink-0 border rounded-[6px] ${
                  isUser
                    ? 'bg-[#1A1A1E] border-[#2A2A2E] text-[#D1D1D1]'
                    : 'bg-[#1A1A1E] border-[#2A2A2E] text-[#00F0FF]'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[85%] ${isUser ? 'text-right' : 'text-left'}`}>
                <div className="flex items-center space-x-2 mb-1 text-[10px] text-[#6A6A72] justify-start">
                  <span className="font-bold text-[#D1D1D1]">
                    {isUser ? '@ALEX_DEV' : 'SLATE_AI_KERNEL'}
                  </span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                  {!isUser && (
                    <button
                      onClick={() => handleCopyText(msg.text, idx)}
                      className="ml-2 hover:text-[#00F0FF] transition"
                      title="Copy Response"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3 h-3 text-[#00F0FF] inline" />
                      ) : (
                        <Copy className="w-3 h-3 inline" />
                      )}
                    </button>
                  )}
                </div>

                <div
                  className={`p-3 border leading-relaxed whitespace-pre-line font-mono text-xs rounded-[8px] ${
                    isUser
                      ? 'bg-[#1A1A1E] border-[#2A2A2E] text-[#00F0FF]'
                      : 'bg-[#0A0A0B] border-[#2A2A2E] text-[#D1D1D1]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-2 text-xs font-mono text-[#00F0FF] bg-[#0A0A0B] border border-[#2A2A2E] p-3 w-fit rounded-[6px]">
            <Cpu className="w-4 h-4 animate-spin" />
            <span>SLATE AI KERNEL PROCESSING NETWORK QUERY...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="pt-3 border-t border-[#2A2A2E] mt-3 font-mono">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask Slate AI about posts, CAD models, network nodes..."
            className="flex-1 bg-[#0A0A0B] border border-[#2A2A2E] px-3 py-2 text-xs text-white placeholder-[#6A6A72] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
          />
          <button
            type="submit"
            disabled={loading || !inputPrompt.trim()}
            className="px-4 py-2 bg-[#00F0FF] hover:bg-cyan-300 text-[#0A0A0B] font-bold text-xs flex items-center space-x-1.5 transition disabled:opacity-50 rounded-[6px]"
          >
            <Send className="w-4 h-4" />
            <span>QUERY</span>
          </button>
        </form>
      </div>
    </div>
  );
};
