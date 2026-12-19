import React, { useState } from 'react';
import { Signal } from '../types';
import { ThreeCadViewer } from './ThreeCadViewer';
import {
  X,
  Sparkles,
  Box,
  Code,
  Share2,
  Bookmark,
  ExternalLink,
  Cpu,
  Layers,
  MapPin,
  Clock,
  TrendingUp,
  Copy,
  Check,
  Send,
  User,
  MessageSquare
} from 'lucide-react';

interface SignalInspectorModalProps {
  signal: Signal | null;
  onClose: () => void;
  onSaveToVault: (signal: Signal) => void;
  onAskAiAboutSignal: (signal: Signal) => void;
}

export const SignalInspectorModal: React.FC<SignalInspectorModalProps> = ({
  signal,
  onClose,
  onSaveToVault,
  onAskAiAboutSignal,
}) => {
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([
    { author: '@CYBER_URBAN', text: 'Inspected the structural tensor data. Excellent shear strength numbers.', time: '18m ago' },
    { author: '@NEURAL_CAD', text: 'Can we load this STEP mesh into the Slate AI kernel for auto-louver testing?', time: '5m ago' }
  ]);

  if (!signal) return null;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setComments((prev) => [
      ...prev,
      { author: '@ALEX_DEV', text: commentText, time: 'Just now' }
    ]);
    setCommentText('');
  };

  const { metadata } = signal;

  return (
    <div className="fixed inset-0 bg-[#0A0A0B]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-50 overflow-y-auto font-mono">
      <div className="bg-[#0F0F12] border border-[#00F0FF] max-w-4xl w-full p-4 sm:p-6 shadow-2xl relative my-auto animate-fadeIn max-h-[90vh] flex flex-col rounded-[10px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-3 mb-4 font-mono">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[6px]">
              <Cpu className="w-5 h-5 text-[#00F0FF]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                SIGNAL OBJECT INSPECTOR // {metadata.id}
                <span className="text-[10px] px-2 py-0.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[4px]">
                  {metadata.trendingStatus}
                </span>
              </h2>
              <p className="text-xs text-[#6A6A72]">Deep inspection of structured metadata & CAD 3D topology</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#00F0FF] transition rounded-[6px]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 font-mono text-xs">
          {/* Metadata Block Grid */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-[#D1D1D1] rounded-[8px]">
            <div>
              <span className="text-[#6A6A72] block">AUTHOR</span>
              <span className="font-bold text-white">{metadata.authorName} ({metadata.author})</span>
            </div>
            <div>
              <span className="text-[#6A6A72] block">TOPIC TAXONOMY</span>
              <span className="font-bold text-[#00F0FF]">{metadata.topic}</span>
            </div>
            <div>
              <span className="text-[#6A6A72] block">LOCATION NODE</span>
              <span className="text-[#D1D1D1]">{metadata.location}</span>
            </div>
            <div>
              <span className="text-[#6A6A72] block">PROJECT</span>
              <span className="font-bold text-white">{metadata.project}</span>
            </div>
          </div>

          {/* Title & Description */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 font-mono rounded-[8px]">
            <h3 className="text-lg font-bold text-white mb-2">{signal.title}</h3>
            <p className="text-sm text-[#D1D1D1] leading-relaxed whitespace-pre-line">{signal.content}</p>
          </div>

          {/* 3D CAD Viewport */}
          {signal.modelPreset && (
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-2 rounded-[8px]">
              <h4 className="text-xs font-mono font-bold text-[#00F0FF] mb-2 flex items-center gap-2">
                <Box className="w-4 h-4" />
                INTERACTIVE 3D CAD MODEL VIEWPORT
              </h4>
              <ThreeCadViewer modelPreset={signal.modelPreset} height="360px" interactive={true} />
            </div>
          )}

          {/* Discussion Thread */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 font-mono rounded-[8px]">
            <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-[#00F0FF]" />
              SLATE DISCUSSION THREAD ({comments.length})
            </h4>

            <div className="space-y-2 mb-3">
              {comments.map((c, i) => (
                <div key={i} className="bg-[#1A1A1E] border border-[#2A2A2E] p-2.5 text-xs rounded-[6px]">
                  <div className="flex items-center justify-between text-[10px] text-[#6A6A72] mb-1">
                    <span className="font-bold text-[#00F0FF]">{c.author}</span>
                    <span>{c.time}</span>
                  </div>
                  <p className="text-[#D1D1D1] font-mono">{c.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add comment to signal thread..."
                className="flex-1 bg-[#0F0F12] border border-[#2A2A2E] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#00F0FF] hover:bg-cyan-300 text-[#0A0A0B] font-bold text-xs rounded-[6px]"
              >
                POST
              </button>
            </form>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-[#2A2A2E] mt-3 flex items-center justify-between font-mono text-xs">
          <button
            onClick={() => onAskAiAboutSignal(signal)}
            className="px-3 py-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] font-bold flex items-center gap-1.5 hover:border-[#00F0FF] transition rounded-[6px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" />
            ASK SLATE AI
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onSaveToVault(signal)}
              className="px-4 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold hover:bg-cyan-300 transition rounded-[6px]"
            >
              SAVE TO VAULT
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#D1D1D1] transition rounded-[6px]"
            >
              CLOSE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
