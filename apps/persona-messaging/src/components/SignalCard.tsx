import React, { useState, useEffect } from 'react';
import { Signal } from '../types';
import { ThreeCadViewer } from './ThreeCadViewer';
import { AdClaimModal } from './AdClaimModal';
import {
  Heart,
  Repeat,
  MessageSquare,
  Bookmark,
  Share2,
  MoreVertical,
  ExternalLink,
  Code,
  Layers,
  Sparkles,
  MapPin,
  Clock,
  TrendingUp,
  Cpu,
  CheckCircle2,
  Box,
  Copy,
  Check,
  Send,
  HelpCircle,
  FileText,
  Zap
} from 'lucide-react';

interface SignalCardProps {
  signal: Signal;
  onLike: (id: string) => void;
  onSaveToVault: (signal: Signal) => void;
  onReSignal: (id: string) => void;
  onInspect: (signal: Signal) => void;
  onAskAiAboutSignal: (signal: Signal) => void;
  onFilterTopic: (topic: string) => void;
  className?: string;
}

export const SignalCard: React.FC<SignalCardProps> = ({
  signal,
  onLike,
  onSaveToVault,
  onReSignal,
  onInspect,
  onAskAiAboutSignal,
  onFilterTopic,
  className = '',
}) => {
  const [show3dViewport, setShow3dViewport] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showAiAnalysis, setShowAiAnalysis] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [showAuthorCard, setShowAuthorCard] = useState(false);
  const [pollData, setPollData] = useState(signal.poll);
  const [votedOption, setVotedOption] = useState<string | null>(signal.poll?.userVotedOptionId || null);
  const [joinedProject, setJoinedProject] = useState(false);

  // Sync pollData if signal prop changes
  useEffect(() => {
    setPollData(signal.poll);
    setVotedOption(signal.poll?.userVotedOptionId || null);
  }, [signal.poll]);

  const handleVote = (optionId: string) => {
    if (!pollData) return;
    const previousVotedId = votedOption;
    if (previousVotedId === optionId) return;

    const updatedOptions = pollData.options.map((opt) => {
      if (opt.id === optionId) {
        return { ...opt, votes: opt.votes + 1 };
      }
      if (opt.id === previousVotedId) {
        return { ...opt, votes: Math.max(0, opt.votes - 1) };
      }
      return opt;
    });

    const newTotal = updatedOptions.reduce((sum, o) => sum + o.votes, 0);

    setVotedOption(optionId);
    setPollData({
      ...pollData,
      options: updatedOptions,
      totalVotes: newTotal,
      userVotedOptionId: optionId
    });
  };
  const [showAdClaimModal, setShowAdClaimModal] = useState(false);

  // Inline comments state
  const defaultComments = [
    {
      id: 'c1',
      author: '@CIVIL_MARCUS',
      authorName: 'Marcus Chen',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      text: 'Have you tested this with triangular nodes?',
      time: '10m ago'
    },
    {
      id: 'c2',
      author: signal.metadata.author,
      authorName: signal.metadata.authorName,
      authorAvatar: signal.metadata.authorAvatar,
      text: "Not yet. Testing that version next. Want access to the model?",
      time: '6m ago'
    }
  ];

  const [commentsList, setCommentsList] = useState(signal.inlineComments || defaultComments);
  const [replyText, setReplyText] = useState('');

  const handleAddReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setCommentsList((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: '@ALEX_DEV',
        authorName: 'Alex Morgan',
        authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
        text: replyText,
        time: 'Just now'
      }
    ]);
    setReplyText('');
  };

  const defaultPeoplePresent = [
    { name: 'Elena', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80', role: 'Architect' },
    { name: 'Marcus', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80', role: 'Civil Eng' },
    { name: 'Alex', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80', role: '3D Artist' },
    { name: 'Nia', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80', role: 'Optics Lead' },
  ];

  const peoplePresent = signal.peoplePresent || defaultPeoplePresent;

  const { metadata } = signal;

  const handleCopyCode = () => {
    if (signal.codeSnippet) {
      navigator.clipboard.writeText(signal.codeSnippet.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
  };

  const closeContextMenu = () => {
    setContextMenuPos(null);
  };

  return (
    <div
      onContextMenu={handleContextMenu}
      onClick={closeContextMenu}
      className={`relative glass-panel ${
        metadata.isSponsored ? 'border-white/60 shadow-[0_0_25px_rgba(255,255,255,0.2)]' : 'hover:border-white/40'
      } p-4 sm:p-5 transition-all duration-200 text-[#D1D1D1] font-mono group ${className}`}
    >
      {/* SPONSORED AD HERO BANNER */}
      {metadata.isSponsored && metadata.sponsorData && (
        <div className="bg-black/40 backdrop-blur-md border border-white/60 p-3 mb-3 rounded-[12px] flex flex-wrap items-center justify-between gap-3 shadow-[0_0_15px_rgba(255,255,255,0.15)]">
          <div className="flex items-center space-x-2.5">
            {metadata.sponsorData.sponsorLogo && (
              <img
                src={metadata.sponsorData.sponsorLogo}
                alt={metadata.sponsorData.sponsorName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-[6px] border border-white shrink-0"
              />
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-3 h-3 text-white animate-pulse" />
                  {metadata.sponsorData.badgeText || 'PROMOTED // SPONSOR'}
                </span>
                {metadata.sponsorData.discountPercentage && (
                  <span className="px-1.5 py-0.2 bg-white/20 text-white text-[9px] font-bold rounded">
                    {metadata.sponsorData.discountPercentage}
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-white mt-0.5">
                {metadata.sponsorData.sponsorName}
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowAdClaimModal(true)}
            className="px-3 py-1.5 bg-white text-black font-bold text-xs hover:bg-zinc-200 transition flex items-center gap-1.5 rounded-[8px] shadow-[0_0_12px_rgba(255,255,255,0.4)]"
          >
            <span>{metadata.sponsorData.callToAction}</span>
          </button>
        </div>
      )}

      {/* EXTERNAL NEWS SIGNAL BANNER */}
      {(metadata.isNewsSignal || metadata.type === 'NEWS_SIGNAL') && metadata.newsData && (
        <div className="bg-black/40 backdrop-blur-md border border-white/60 p-3 mb-3 rounded-[12px] flex flex-wrap items-center justify-between gap-3 shadow-[0_0_15px_rgba(255,255,255,0.12)]">
          <div className="flex items-center space-x-2.5">
            {metadata.newsData.sourceLogo && (
              <img
                src={metadata.newsData.sourceLogo}
                alt={metadata.newsData.source}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-[6px] border border-white shrink-0 object-cover"
              />
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                  ◈ EXTERNAL NEWS SIGNAL
                </span>
                <span className="px-1.5 py-0.2 bg-white/5 text-[#D1D1D1] text-[9px] font-bold rounded border border-white/10">
                  {metadata.newsData.sourceDomain}
                </span>
              </div>
              <div className="text-xs font-bold text-white mt-0.5">
                {metadata.newsData.source} {metadata.newsData.author ? `// ${metadata.newsData.author}` : ''}
              </div>
            </div>
          </div>

          <a
            href={metadata.newsData.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-white text-black font-bold text-xs hover:bg-zinc-200 transition flex items-center gap-1.5 rounded-[8px] shadow-[0_0_12px_rgba(255,255,255,0.4)]"
          >
            <span>READ SOURCE</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* AD CLAIM MODAL */}
      <AdClaimModal
        isOpen={showAdClaimModal}
        onClose={() => setShowAdClaimModal(false)}
        signal={signal}
        onSaveToVault={onSaveToVault}
      />
      {/* 1. STRUCTURED METADATA BLOCK HEADER (SLATE OS SIGNATURE) */}
      <div className="bg-black/30 backdrop-blur-md border border-white/10 p-2.5 mb-3 text-[10px] font-mono leading-relaxed text-zinc-400 rounded-[12px]">
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 pb-1.5 mb-1.5">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-white tracking-wide">{metadata.id}</span>
            <span className="text-white/20">|</span>
            <button
              onClick={() => onFilterTopic(metadata.topic)}
              className="hover:text-white transition text-[#D1D1D1] font-bold"
            >
              {metadata.topic}
            </button>
            {metadata.subtopic && (
              <>
                <span className="text-white/20">&gt;</span>
                <span className="text-zinc-300">{metadata.subtopic}</span>
              </>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-1.5 py-0.2 bg-white/5 text-white border border-white/10 rounded-[6px]">
              {metadata.status}
            </span>
            <span className="px-1.5 py-0.2 bg-white/5 text-amber-400 border border-white/10 flex items-center gap-1 font-bold rounded-[6px]">
              <TrendingUp className="w-2.5 h-2.5" />
              {metadata.trendingStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-zinc-400">
          <div>
            <span className="text-white/30">AUTHOR:</span>{' '}
            <span className="text-white font-bold">{metadata.author}</span>
          </div>
          <div>
            <span className="text-white/30">LOCATION:</span>{' '}
            <span className="text-[#D1D1D1]">{metadata.location}</span>
          </div>
          <div>
            <span className="text-white/30">PROJECT:</span>{' '}
            <span className="text-white font-mono">{metadata.project}</span>
          </div>
          <div>
            <span className="text-white/30">MEDIA:</span>{' '}
            <span className="text-[#D1D1D1]">{metadata.mediaInfo}</span>
          </div>
        </div>
      </div>

      {/* AUTHOR ROW */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center space-x-3 relative">
          <div
            className="relative cursor-pointer"
            onMouseEnter={() => setShowAuthorCard(true)}
            onMouseLeave={() => setShowAuthorCard(false)}
          >
            <img
              src={metadata.authorAvatar}
              alt={metadata.authorName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-cover border border-[#2A2A2E] hover:border-[#00F0FF] transition rounded-full"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#00F0FF] border border-[#0A0A0B] rounded-full" />

            {/* Author Relationship Card (Hover Zone) */}
            {showAuthorCard && (
              <div className="absolute top-12 left-0 w-64 bg-[#0A0A0B] border border-[#2A2A2E] p-3 z-30 font-mono text-xs shadow-2xl pointer-events-none rounded-[8px]">
                <div className="flex items-center space-x-2 border-b border-[#2A2A2E] pb-2 mb-2">
                  <img
                    src={metadata.authorAvatar}
                    alt={metadata.authorName}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 object-cover border border-[#2A2A2E] rounded-full"
                  />
                  <div>
                    <p className="font-bold text-white">{metadata.authorName}</p>
                    <p className="text-[10px] text-[#00F0FF]">{metadata.authorRole}</p>
                  </div>
                </div>
                <div className="text-[10px] text-[#6A6A72] space-y-1">
                  <p><span className="text-[#4A4A4F]">Node Location:</span> {metadata.location}</p>
                  <p><span className="text-[#4A4A4F]">Active Project:</span> {metadata.project}</p>
                  <p><span className="text-[#4A4A4F]">Network Status:</span> VERIFIED_OPERATOR ◉</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h4 className="font-bold text-sm text-white hover:text-[#00F0FF] transition cursor-pointer">
                {metadata.authorName}
              </h4>
              <span className="text-xs font-mono text-[#6A6A72]">{metadata.author}</span>
            </div>
            <p className="text-[11px] text-[#6A6A72] font-mono flex items-center gap-1.5">
              <span>{metadata.authorRole}</span>
              <span className="text-[#2A2A2E]">•</span>
              <span className="flex items-center gap-0.5 text-[#6A6A72]">
                <Clock className="w-3 h-3" />
                {metadata.createdAt}
              </span>
            </p>
          </div>
        </div>

        {/* Action Menu */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setContextMenuPos({ x: e.clientX, y: e.clientY });
          }}
          className="p-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#00F0FF] transition rounded-[6px]"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* SIGNAL TITLE & CONTENT */}
      <h3 className="text-base font-bold text-white mb-2 leading-snug hover:text-[#00F0FF] transition">
        {signal.title}
      </h3>
      <p className="text-sm text-[#D1D1D1] leading-relaxed mb-3 whitespace-pre-line font-mono">
        {signal.content}
      </p>

      {/* PEOPLE HERE ROW (HUMAN LAYER) */}
      <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-2.5 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px]">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-bold text-[#6A6A72] uppercase">PEOPLE HERE:</span>
          <div className="flex items-center -space-x-1.5">
            {peoplePresent.map((p, idx) => (
              <img
                key={idx}
                src={p.avatar}
                alt={p.name}
                title={`${p.name} (${p.role || 'Member'})`}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-cover rounded-full border border-[#00F0FF]"
              />
            ))}
          </div>
          <span className="text-[10px] font-bold text-[#00F0FF] bg-[#1A1A1E] px-1.5 py-0.5 border border-[#2A2A2E] rounded-[4px]">
            +34 COLLABORATING
          </span>
        </div>

        <button
          onClick={() => setJoinedProject(!joinedProject)}
          className={`px-3 py-1 text-xs font-bold transition rounded-[6px] ${
            joinedProject
              ? 'bg-[#00F0FF] text-[#0A0A0B]'
              : 'bg-[#1A1A1E] text-[#00F0FF] border border-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B]'
          }`}
        >
          {joinedProject ? '✓ JOINED PROJECT' : 'JOIN PROJECT'}
        </button>
      </div>

      {/* INLINE HUMAN CONVERSATION STREAM */}
      <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 mb-3 space-y-2 rounded-[6px]">
        <div className="text-[10px] font-bold text-[#00F0FF] uppercase border-b border-[#2A2A2E] pb-1 flex items-center justify-between">
          <span>DISCUSSION ({commentsList.length} REPLIES)</span>
          <span className="text-[#6A6A72]">LIVE THREAD</span>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {commentsList.map((c) => (
            <div key={c.id} className="text-xs bg-[#0F0F12] border border-[#2A2A2E] p-2 space-y-1 rounded-[6px]">
              <div className="flex items-center justify-between text-[10px]">
                <div className="flex items-center space-x-1.5">
                  <img
                    src={c.authorAvatar}
                    alt={c.authorName}
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded-full border border-[#2A2A2E]"
                  />
                  <span className="font-bold text-white">{c.authorName}</span>
                  <span className="text-[#6A6A72]">{c.author}</span>
                </div>
                <span className="text-[#4A4A4F]">{c.time}</span>
              </div>
              <p className="text-[#D1D1D1] text-[11px] leading-relaxed pl-5">{c.text}</p>
            </div>
          ))}
        </div>

        {/* Quick Inline Reply Input */}
        <form onSubmit={handleAddReply} className="flex items-center space-x-2 pt-2 border-t border-[#2A2A2E]">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Reply to discussion..."
            className="flex-1 bg-[#1A1A1E] border border-[#2A2A2E] px-2.5 py-1 text-xs text-white placeholder-[#6A6A72] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
          />
          <button
            type="submit"
            className="px-3 py-1 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] hover:border-[#00F0FF] font-bold text-xs rounded-[6px]"
          >
            REPLY
          </button>
        </form>
      </div>

      {/* COLLAPSIBLE MACHINE DETAILS BAR (3D MODEL, CODE, AI ANALYSIS) */}
      <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-2 mb-3 flex flex-wrap items-center justify-between gap-2 text-xs rounded-[6px]">
        <span className="text-[10px] font-bold text-[#6A6A72] uppercase">
          TECHNICAL ASSETS & CAD DATA:
        </span>

        <div className="flex items-center space-x-2">
          {signal.modelPreset && (
            <button
              onClick={() => setShow3dViewport(!show3dViewport)}
              className={`px-2.5 py-1 text-[10px] font-bold border transition flex items-center gap-1 rounded-[6px] ${
                show3dViewport
                  ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF]'
                  : 'bg-[#1A1A1E] text-[#00F0FF] border-[#2A2A2E] hover:border-[#00F0FF]'
              }`}
            >
              <Box className="w-3 h-3" />
              <span>{show3dViewport ? 'HIDE 3D MODEL' : 'VIEW 3D MODEL'}</span>
            </button>
          )}

          {signal.codeSnippet && (
            <button
              onClick={() => setShowCode(!showCode)}
              className={`px-2.5 py-1 text-[10px] font-bold border transition flex items-center gap-1 rounded-[6px] ${
                showCode
                  ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF]'
                  : 'bg-[#1A1A1E] text-[#00F0FF] border-[#2A2A2E] hover:border-[#00F0FF]'
              }`}
            >
              <Code className="w-3 h-3" />
              <span>{showCode ? 'HIDE CODE' : 'VIEW CODE'}</span>
            </button>
          )}

          {signal.aiSummary && (
            <button
              onClick={() => setShowAiAnalysis(!showAiAnalysis)}
              className={`px-2.5 py-1 text-[10px] font-bold border transition flex items-center gap-1 rounded-[6px] ${
                showAiAnalysis
                  ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF]'
                  : 'bg-[#1A1A1E] text-[#00F0FF] border-[#2A2A2E] hover:border-[#00F0FF]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>{showAiAnalysis ? 'HIDE AI ANALYSIS' : 'VIEW AI ANALYSIS'}</span>
            </button>
          )}
        </div>
      </div>

      {/* AI SUMMARY BOX (COLLAPSIBLE) */}
      {showAiAnalysis && signal.aiSummary && (
        <div className="bg-[#0A0A0B] border border-[#00F0FF] p-3 mb-3 text-xs font-mono text-[#00F0FF] flex items-start gap-2 rounded-[6px]">
          <Sparkles className="w-4 h-4 text-[#00F0FF] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#00F0FF] uppercase text-[10px] block mb-0.5">
              SLATE AI ANALYSIS:
            </span>
            <span className="text-[#D1D1D1]">{signal.aiSummary}</span>
          </div>
        </div>
      )}

      {/* THREE.JS 3D CAD MODEL EMBED (COLLAPSIBLE) */}
      {show3dViewport && signal.modelPreset && (
        <div className="mb-3 border border-[#00F0FF] rounded-[6px] overflow-hidden">
          <div className="flex items-center justify-between bg-[#0A0A0B] px-3 py-1.5 text-xs font-mono text-[#6A6A72]">
            <span className="flex items-center gap-1.5 text-[#00F0FF] font-bold">
              <Box className="w-3.5 h-3.5" />
              3D CAD VIEWPORT // PRESET: {signal.modelPreset}
            </span>
            <button
              onClick={() => setShow3dViewport(false)}
              className="text-[11px] text-[#6A6A72] hover:text-[#00F0FF] transition"
            >
              [ CLOSE ]
            </button>
          </div>

          <ThreeCadViewer
            modelPreset={signal.modelPreset}
            height="280px"
            interactive={true}
          />
        </div>
      )}

      {/* MEDIA GALLERY */}
      {signal.mediaUrls && signal.mediaUrls.length > 0 && !signal.modelPreset && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 overflow-hidden border border-[#2A2A2E] rounded-[6px]">
          {signal.mediaUrls.map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`Signal attachment ${i}`}
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover hover:scale-105 transition duration-300 cursor-pointer border border-[#2A2A2E] rounded-[6px]"
              onClick={() => onInspect(signal)}
            />
          ))}
        </div>
      )}

      {/* CODE SNIPPET (COLLAPSIBLE) */}
      {showCode && signal.codeSnippet && (
        <div className="bg-[#0A0A0B] border border-[#00F0FF] p-3 mb-3 font-mono text-xs text-[#D1D1D1] rounded-[6px]">
          <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-1.5 mb-2 text-[10px] text-[#6A6A72]">
            <span className="flex items-center gap-1 text-[#00F0FF] font-bold uppercase">
              <Code className="w-3 h-3" />
              {signal.codeSnippet.language} SCRIPT
            </span>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1 text-[#00F0FF] hover:underline transition"
            >
              {copiedCode ? <Check className="w-3 h-3 text-[#00F0FF]" /> : <Copy className="w-3 h-3" />}
              {copiedCode ? 'COPIED' : 'COPY_SCRIPT'}
            </button>
          </div>
          <pre className="overflow-x-auto text-[11px] text-[#D1D1D1] leading-relaxed font-mono">
            {signal.codeSnippet.code}
          </pre>
        </div>
      )}

      {/* INTERACTIVE POLL */}
      {pollData && (
        <div className="bg-[#0A0A0B] border border-white/20 p-3.5 mb-3 font-mono text-xs rounded-[8px] shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5">
            <p className="font-bold text-white flex items-center gap-1.5 text-xs">
              <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <span>{pollData.question}</span>
            </p>
            <span className="text-[10px] px-2 py-0.5 bg-amber-400/10 text-amber-300 border border-amber-400/30 rounded font-bold">
              INTERACTIVE POLL
            </span>
          </div>

          <div className="space-y-2">
            {pollData.options.map((opt, idx) => {
              const total = pollData.totalVotes > 0 ? pollData.totalVotes : 1;
              const pct = Math.round((opt.votes / total) * 100);
              const isSelected = votedOption === opt.id;
              const optionLetter = String.fromCharCode(65 + idx);

              return (
                <button
                  key={opt.id}
                  onClick={() => handleVote(opt.id)}
                  className={`w-full text-left p-2.5 border transition-all duration-300 relative overflow-hidden flex items-center justify-between rounded-[6px] group ${
                    isSelected
                      ? 'bg-black/80 border-white text-white font-bold ring-1 ring-white/50 shadow-[0_0_12px_rgba(255,255,255,0.2)]'
                      : 'bg-[#121215] border-white/10 text-[#D1D1D1] hover:border-white/40 hover:bg-[#18181C]'
                  }`}
                >
                  {/* Real-time Percentage Bar */}
                  <div
                    className={`absolute left-0 top-0 bottom-0 transition-all duration-500 ease-out pointer-events-none ${
                      isSelected ? 'bg-white/25 border-r border-white' : 'bg-white/10'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative z-10 flex items-center gap-2">
                    <span className={`text-[11px] font-bold ${isSelected ? 'text-white' : 'text-zinc-400'}`}>
                      {optionLetter} //
                    </span>
                    <span className="text-xs">{opt.text}</span>
                  </div>
                  <div className="relative z-10 flex items-center gap-2">
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-white' : 'text-zinc-400'}`}>
                      {pct}% ({opt.votes} votes)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-white/10 text-[10px] text-zinc-400 font-mono">
            <span>{votedOption ? '✓ VOTE RECORDED // LIVE NETWORK SYNC' : 'CLICK OPTION TO VOTE'}</span>
            <span>TOTAL VOTES: {pollData.totalVotes}</span>
          </div>
        </div>
      )}

      {/* PROJECT MILESTONE PROGRESS */}
      {signal.projectProgress && (
        <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-2.5 mb-3 font-mono text-xs rounded-[6px]">
          <div className="flex items-center justify-between text-[10px] text-[#6A6A72] mb-1">
            <span className="flex items-center gap-1 text-[#00F0FF]">
              <CheckCircle2 className="w-3 h-3" />
              STAGE: {signal.projectProgress.stage}
            </span>
            <span className="font-bold text-white">{signal.projectProgress.percent}% COMPLETE</span>
          </div>
          <div className="w-full bg-[#1A1A1E] h-2 border border-[#2A2A2E] overflow-hidden rounded-full">
            <div
              className="bg-[#00F0FF] h-full transition-all duration-500 rounded-full"
              style={{ width: `${signal.projectProgress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* TAGS ROW */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        {signal.tags.map((t) => (
          <button
            key={t}
            onClick={() => onFilterTopic(t)}
            className="text-[10px] font-mono px-2 py-0.5 bg-[#0A0A0B] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#00F0FF] hover:border-[#00F0FF] transition rounded-[4px]"
          >
            #{t}
          </button>
        ))}
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#2A2A2E] text-xs font-mono text-[#6A6A72]">
        <div className="flex items-center space-x-4">
          {/* Signal Boost / Like */}
          <button
            onClick={() => onLike(signal.id)}
            className={`flex items-center space-x-1.5 transition ${
              signal.isLiked ? 'text-pink-400 font-bold' : 'hover:text-[#00F0FF]'
            }`}
          >
            <Heart className={`w-4 h-4 ${signal.isLiked ? 'fill-pink-400 text-pink-400' : ''}`} />
            <span>{signal.likes}</span>
          </button>

          {/* Re-signal / Fork */}
          <button
            onClick={() => onReSignal(signal.id)}
            className={`flex items-center space-x-1.5 transition ${
              signal.isReSignaled ? 'text-[#00F0FF] font-bold' : 'hover:text-[#00F0FF]'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>{signal.reSignals}</span>
          </button>

          {/* Discussion */}
          <button
            onClick={() => onInspect(signal)}
            className="flex items-center space-x-1.5 hover:text-[#00F0FF] transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{commentsList.length}</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          {/* Ask AI Button */}
          <button
            onClick={() => onAskAiAboutSignal(signal)}
            className="flex items-center space-x-1 px-2.5 py-1 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] hover:border-[#00F0FF] transition text-[10px] font-bold rounded-[6px]"
            title="Ask Slate AI about this signal"
          >
            <Sparkles className="w-3 h-3 text-[#00F0FF]" />
            <span>ASK_AI</span>
          </button>

          {/* Save to Vault */}
          <button
            onClick={() => onSaveToVault(signal)}
            className={`flex items-center space-x-1 px-2.5 py-1 border transition text-[10px] font-bold rounded-[6px] ${
              signal.isSaved
                ? 'bg-[#1A1A1E] text-[#00F0FF] border-[#00F0FF]'
                : 'bg-[#1A1A1E] text-[#D1D1D1] border-[#2A2A2E] hover:border-[#00F0FF]'
            }`}
            title="Save to Signal Vault"
          >
            <Bookmark className={`w-3 h-3 ${signal.isSaved ? 'fill-[#00F0FF] text-[#00F0FF]' : ''}`} />
            <span>{signal.isSaved ? 'SAVED' : 'SAVE_VAULT'}</span>
          </button>

          {/* Inspect Button */}
          <button
            onClick={() => onInspect(signal)}
            className="p-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#00F0FF] transition rounded-[6px]"
            title="Inspect Signal Object"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* CONTEXTUAL RIGHT-CLICK SLATE MENU */}
      {contextMenuPos && (
        <div
          style={{ top: contextMenuPos.y, left: contextMenuPos.x }}
          className="fixed bg-[#0A0A0B] border border-[#00F0FF] p-1.5 z-50 w-52 font-mono text-xs text-[#D1D1D1] shadow-2xl rounded-[8px]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2 py-1 text-[10px] font-bold text-[#00F0FF] border-b border-[#2A2A2E] mb-1">
            ACTION: {signal.metadata.id}
          </div>
          <button
            onClick={() => {
              onSaveToVault(signal);
              closeContextMenu();
            }}
            className="w-full text-left px-2 py-1.5 hover:bg-[#1A1A1E] flex items-center gap-2 text-[#D1D1D1] rounded-[4px]"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#00F0FF]" />
            Save to Signal Vault
          </button>
          <button
            onClick={() => {
              onInspect(signal);
              closeContextMenu();
            }}
            className="w-full text-left px-2 py-1.5 hover:bg-[#1A1A1E] flex items-center gap-2 text-[#D1D1D1] rounded-[4px]"
          >
            <FileText className="w-3.5 h-3.5 text-[#00F0FF]" />
            Inspect Signal Object
          </button>
          <button
            onClick={() => {
              onAskAiAboutSignal(signal);
              closeContextMenu();
            }}
            className="w-full text-left px-2 py-1.5 hover:bg-[#1A1A1E] flex items-center gap-2 text-[#D1D1D1] rounded-[4px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" />
            Ask Slate AI
          </button>
          <button
            onClick={() => {
              onFilterTopic(signal.metadata.topic);
              closeContextMenu();
            }}
            className="w-full text-left px-2 py-1.5 hover:bg-[#1A1A1E] flex items-center gap-2 text-[#D1D1D1] rounded-[4px]"
          >
            <Layers className="w-3.5 h-3.5 text-[#00F0FF]" />
            Map Network Around Signal
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              closeContextMenu();
            }}
            className="w-full text-left px-2 py-1.5 hover:bg-[#1A1A1E] flex items-center gap-2 text-[#D1D1D1] rounded-[4px]"
          >
            <Share2 className="w-3.5 h-3.5 text-[#00F0FF]" />
            Share Signal Link
          </button>
        </div>
      )}
    </div>
  );
};
